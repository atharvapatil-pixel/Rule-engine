require 'rails_helper'

RSpec.describe ApprovalService, type: :service do
  let(:employee) { create(:user, :employee_grade_1) }
  let(:manager) { create(:user, :manager) }
  let(:admin) { create(:user, :admin) }
  let!(:grade_limit) { create(:grade_limit, :grade_1_leave) }
  
  describe '#process' do
    context 'when approving a request' do
      let(:request) { create(:request, :assigned, user: employee, assigned_to_user: manager) }
      
      it 'updates request status to approved' do
        service = ApprovalService.new(request, manager, 'approved', 'Looks good')
        result = service.process
        
        expect(result[:success]).to be true
        expect(request.reload.status).to eq('approved')
        expect(request.decision_reason).to eq('Looks good')
      end
      
      it 'creates an approval record' do
        service = ApprovalService.new(request, manager, 'approved', 'Approved')
        
        expect {
          service.process
        }.to change { Approval.count }.by(1)
        
        approval = Approval.last
        expect(approval.request).to eq(request)
        expect(approval.approver).to eq(manager)
        expect(approval.action).to eq('approved')
        expect(approval.reason).to eq('Approved')
      end
      
      it 'tracks usage when approved' do
        service = ApprovalService.new(request, manager, 'approved', 'Approved')
        
        expect {
          service.process
        }.to change { Usage.count }.by(1)
        
        usage = Usage.last
        expect(usage.user).to eq(employee)
        expect(usage.request_type).to eq(request.request_type)
        expect(usage.used_value).to eq(request.value)
      end
      
      it 'creates audit log' do
        service = ApprovalService.new(request, manager, 'approved', 'Approved')
        
        expect {
          service.process
        }.to change { AuditLog.count }.by(1)
        
        audit = AuditLog.last
        expect(audit.action).to include('approved_by_manager')
      end
    end
    
    context 'when rejecting a request' do
      let(:request) { create(:request, :assigned, user: employee, assigned_to_user: manager) }
      
      it 'updates request status to rejected' do
        service = ApprovalService.new(request, manager, 'rejected', 'Not justified')
        result = service.process
        
        expect(result[:success]).to be true
        expect(request.reload.status).to eq('rejected')
        expect(request.decision_reason).to eq('Not justified')
      end
      
      it 'does not track usage when rejected' do
        service = ApprovalService.new(request, manager, 'rejected', 'Rejected')
        
        expect {
          service.process
        }.not_to change { Usage.count }
      end
      
      it 'creates audit log' do
        service = ApprovalService.new(request, manager, 'rejected', 'Rejected')
        
        expect {
          service.process
        }.to change { AuditLog.count }.by(1)
        
        audit = AuditLog.last
        expect(audit.action).to include('rejected_by_manager')
      end
    end
    
    context 'when request is not assigned' do
      let(:request) { create(:request, :approved, user: employee) }
      
      it 'returns error' do
        service = ApprovalService.new(request, manager, 'approved', 'Test')
        result = service.process
        
        expect(result[:success]).to be false
        expect(result[:error]).to include('not assigned')
      end
    end
    
    context 'admin approval' do
      let(:request) { create(:request, :assigned, user: employee, assigned_to_user: admin) }
      
      it 'records admin as approver' do
        service = ApprovalService.new(request, admin, 'approved', 'Admin approved')
        service.process
        
        audit = AuditLog.last
        expect(audit.action).to include('approved_by_admin')
      end
    end
  end
end
