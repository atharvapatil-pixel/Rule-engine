require 'rails_helper'

RSpec.describe RequestProcessorService, type: :service do
  let(:employee) { create(:user, :employee_grade_1, :with_manager) }
  let!(:grade_limit) { create(:grade_limit, :grade_1_leave) }
  
  describe '#process' do
    context 'auto-approved request' do
      it 'creates request with approved status' do
        params = ActionController::Parameters.new(
          request_type: 'leave',
          value: 2,
          reason: 'Vacation',
          urgent: false
        )
        
        service = RequestProcessorService.new(employee, params)
        request = service.process
        
        expect(request).to be_persisted
        expect(request.status).to eq('approved')
        expect(request.decision_reason).to include('Auto-approved')
      end
      
      it 'tracks usage for approved request' do
        params = ActionController::Parameters.new(
          request_type: 'leave',
          value: 2,
          reason: 'Vacation',
          urgent: false
        )
        
        service = RequestProcessorService.new(employee, params)
        
        expect {
          service.process
        }.to change { Usage.count }.by(1)
        
        usage = Usage.last
        expect(usage.user).to eq(employee)
        expect(usage.request_type).to eq('leave')
        expect(usage.used_value).to eq(2.0)
      end
      
      it 'creates audit log for approved request' do
        params = ActionController::Parameters.new(
          request_type: 'leave',
          value: 2,
          reason: 'Vacation',
          urgent: false
        )
        
        service = RequestProcessorService.new(employee, params)
        
        expect {
          service.process
        }.to change { AuditLog.count }.by(1)
        
        audit = AuditLog.last
        expect(audit.action).to eq('auto_approved')
      end
    end
    
    context 'auto-rejected request' do
      it 'creates request with rejected status' do
        # Create usage that exceeds annual limit
        create(:usage, user: employee, request_type: :leave,
               year: Time.current.year, month: 1, used_value: 28)
        
        params = ActionController::Parameters.new(
          request_type: 'leave',
          value: 10,
          reason: 'Vacation',
          urgent: false
        )
        
        service = RequestProcessorService.new(employee, params)
        request = service.process
        
        expect(request).to be_persisted
        expect(request.status).to eq('rejected')
        expect(request.decision_reason).to include('Annual limit exceeded')
      end
      
      it 'creates audit log for rejected request' do
        create(:usage, user: employee, request_type: :leave,
               year: Time.current.year, month: 1, used_value: 28)
        
        params = ActionController::Parameters.new(
          request_type: 'leave',
          value: 10,
          reason: 'Vacation'
        )
        
        service = RequestProcessorService.new(employee, params)
        
        expect {
          service.process
        }.to change { AuditLog.count }.by(1)
        
        audit = AuditLog.last
        expect(audit.action).to eq('auto_rejected')
      end
    end
    
    context 'assigned to approver request' do
      it 'creates request with assigned status' do
        create(:rule, :urgent_leave)
        
        params = ActionController::Parameters.new(
          request_type: 'leave',
          value: 2,
          reason: 'Emergency',
          urgent: true
        )
        
        service = RequestProcessorService.new(employee, params)
        request = service.process
        
        expect(request).to be_persisted
        expect(request.status).to eq('assigned')
        expect(request.assigned_to).to eq(employee.manager.id)
        expect(request.decision_reason).to include('manager')
      end
      
      it 'assigns to manager when manager is active' do
        create(:rule, :urgent_leave)
        
        params = ActionController::Parameters.new(
          request_type: 'leave',
          value: 2,
          reason: 'Emergency',
          urgent: true
        )
        
        service = RequestProcessorService.new(employee, params)
        request = service.process
        
        expect(request.assigned_to).to eq(employee.manager.id)
        expect(request.decision_reason).to eq('Assigned to manager for approval')
      end
      
      it 'escalates to admin when manager is unavailable' do
        employee.manager.update(is_active: false)
        admin = create(:user, :admin)
        create(:rule, :urgent_leave)
        
        params = ActionController::Parameters.new(
          request_type: 'leave',
          value: 2,
          reason: 'Emergency',
          urgent: true
        )
        
        service = RequestProcessorService.new(employee, params)
        request = service.process
        
        expect(request.assigned_to).to eq(admin.id)
        expect(request.decision_reason).to eq('Escalated to admin (manager unavailable)')
      end
      
      it 'creates audit log for assigned request' do
        create(:rule, :urgent_leave)
        
        params = ActionController::Parameters.new(
          request_type: 'leave',
          value: 2,
          reason: 'Emergency',
          urgent: true
        )
        
        service = RequestProcessorService.new(employee, params)
        
        expect {
          service.process
        }.to change { AuditLog.count }.by(1)
        
        audit = AuditLog.last
        expect(audit.action).to eq('assigned_for_approval')
      end
    end
  end
end
