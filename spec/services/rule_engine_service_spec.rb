require 'rails_helper'

RSpec.describe RuleEngineService, type: :service do
  let(:employee) { create(:user, :employee_grade_1) }
  let!(:grade_limit) { create(:grade_limit, :grade_1_leave) }
  
  describe '#evaluate' do
    context 'auto-approve scenarios' do
      it 'auto-approves request within annual and monthly limits' do
        request = build(:request, :leave, user: employee, value: 2)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:auto_approved)
      end
      
      it 'auto-approves non-urgent leave under threshold' do
        request = build(:request, :leave, user: employee, value: 2, urgent: false)
        create(:rule, :consecutive_leave, threshold_value: 3)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:auto_approved)
      end
      
      it 'auto-approves expense with proof attached' do
        grade_limit_expense = create(:grade_limit, :grade_1_expense)
        # Create minimal usage to stay under monthly limit (2500)
        create(:usage, user: employee, request_type: :expense,
               year: Time.current.year, month: Time.current.month, used_value: 1000)
        
        # Don't create the expense_without_proof rule, so it auto-approves
        request = build(:request, :expense, user: employee, value: 1000)
        request.proof.attach(
          io: StringIO.new('fake proof'),
          filename: 'receipt.pdf',
          content_type: 'application/pdf'
        )
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:auto_approved)
      end
    end
    
    context 'auto-reject scenarios' do
      it 'auto-rejects when annual limit is exceeded' do
        # Create usage that puts user at limit
        create(:usage, user: employee, request_type: :leave, 
               year: Time.current.year, month: 1, used_value: 28)
        
        # Request that would exceed annual limit (30 days)
        request = build(:request, :leave, user: employee, value: 5)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:auto_rejected)
      end
      
      it 'auto-rejects when total usage plus request exceeds annual limit' do
        create(:usage, user: employee, request_type: :leave,
               year: Time.current.year, month: 1, used_value: 25)
        
        request = build(:request, :leave, user: employee, value: 10)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:auto_rejected)
      end
    end
    
    context 'assign to approver scenarios' do
      it 'assigns to approver when monthly limit is exceeded' do
        # Monthly limit is 25% of annual (30 * 0.25 = 7.5)
        create(:usage, user: employee, request_type: :leave,
               year: Time.current.year, month: Time.current.month, used_value: 6)
        
        # This request would exceed monthly limit
        request = build(:request, :leave, user: employee, value: 3)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:assign_to_approver)
      end
      
      it 'assigns to approver for urgent leave request' do
        create(:rule, :urgent_leave)
        request = build(:request, :leave, user: employee, value: 2, urgent: true)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:assign_to_approver)
      end
      
      it 'assigns to approver when consecutive leave exceeds threshold' do
        create(:rule, :consecutive_leave, threshold_value: 2)
        request = build(:request, :leave, user: employee, value: 5)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:assign_to_approver)
      end
      
      it 'assigns to approver for expense without proof' do
        create(:grade_limit, :grade_1_expense)
        create(:rule, :expense_without_proof)
        request = build(:request, :expense, user: employee, value: 5000)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:assign_to_approver)
      end
    end
    
    context 'edge cases' do
      it 'bypasses limit checks for admin users' do
        admin = create(:user, :admin)
        request = build(:request, :leave, user: admin, value: 100)
        service = RuleEngineService.new(request)
        
        # Admin doesn't have employee checks, so should auto-approve
        expect(service.evaluate).to eq(:auto_approved)
      end
      
      it 'bypasses limit checks for manager users' do
        manager = create(:user, :manager)
        request = build(:request, :leave, user: manager, value: 100)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:auto_approved)
      end
      
      it 'does not evaluate inactive rules' do
        create(:rule, :urgent_leave, is_active: false)
        request = build(:request, :leave, user: employee, value: 2, urgent: true)
        service = RuleEngineService.new(request)
        
        # Should auto-approve since the urgent rule is inactive
        expect(service.evaluate).to eq(:auto_approved)
      end
      
      it 'handles multiple rule triggers correctly' do
        create(:rule, :urgent_leave)
        create(:rule, :consecutive_leave, threshold_value: 2)
        
        # Both urgent and consecutive leave rules should trigger
        request = build(:request, :leave, user: employee, value: 5, urgent: true)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:assign_to_approver)
      end
    end
    
    context 'with different request types' do
      it 'evaluates expense requests correctly' do
        create(:grade_limit, :grade_1_expense)
        create(:usage, user: employee, request_type: :expense,
               year: Time.current.year, month: Time.current.month, used_value: 8000)
        
        # Request that would exceed annual limit (10000)
        request = build(:request, :expense, user: employee, value: 5000)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:auto_rejected)
      end
      
      it 'evaluates discount requests correctly' do
        create(:grade_limit, :grade_1_discount)
        create(:usage, user: employee, request_type: :discount,
               year: Time.current.year, month: Time.current.month, used_value: 4)
        
        # Monthly limit is 25% of 20 = 5
        # This request would exceed monthly limit
        request = build(:request, :discount, user: employee, value: 3)
        service = RuleEngineService.new(request)
        
        expect(service.evaluate).to eq(:assign_to_approver)
      end
    end
  end
end
