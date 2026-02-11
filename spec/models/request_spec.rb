require 'rails_helper'

RSpec.describe Request, type: :model do
  describe 'validations' do
    it { should validate_presence_of(:request_type) }
    it { should validate_presence_of(:value) }
    it { should validate_presence_of(:status) }
    it { should validate_numericality_of(:value).is_greater_than(0) }
  end
  
  describe 'associations' do
    it { should belong_to(:user) }
    it { should belong_to(:assigned_to_user).class_name('User').with_foreign_key(:assigned_to).optional }
    it { should have_one(:approval).dependent(:destroy) }
  end
  
  describe 'enums' do
    it { should define_enum_for(:request_type).with_values(leave: 0, expense: 1, discount: 2) }
    it { should define_enum_for(:status).with_values(approved: 0, rejected: 1, assigned: 2) }
  end
  
  describe 'scopes' do
    let!(:approved_request) { create(:request, :approved) }
    let!(:rejected_request) { create(:request, :rejected) }
    let!(:assigned_request) { create(:request, :assigned) }
    let!(:manager) { assigned_request.assigned_to_user }
    
    describe '.pending_approval' do
      it 'returns only assigned requests' do
        pending = Request.pending_approval
        expect(pending).to include(assigned_request)
        expect(pending).not_to include(approved_request, rejected_request)
      end
    end
    
    describe '.for_approver' do
      it 'returns requests assigned to specific approver' do
        requests = Request.for_approver(manager.id)
        expect(requests).to include(assigned_request)
        expect(requests).not_to include(approved_request, rejected_request)
      end
    end
  end
  
  describe 'custom validations' do
    context 'proof_required_for_expense' do
      let(:employee) { create(:user, :employee_grade_1) }
      
      it 'is invalid for expense request without proof when not assigned' do
        request = build(:request, :expense, user: employee, status: :approved)
        expect(request).not_to be_valid
        expect(request.errors[:proof]).to include('must be attached for expense requests')
      end
      
      it 'is valid for expense request without proof when assigned' do
        request = build(:request, :expense, user: employee, status: :assigned)
        expect(request).to be_valid
      end
      
      it 'is valid for expense request with proof' do
        request = build(:request, :expense, :with_proof, user: employee, status: :approved)
        expect(request).to be_valid
      end
      
      it 'does not require proof for leave requests' do
        request = build(:request, :leave, user: employee, status: :approved)
        expect(request).to be_valid
      end
      
      it 'does not require proof for discount requests' do
        request = build(:request, :discount, user: employee, status: :approved)
        expect(request).to be_valid
      end
    end
  end
  
  describe 'enum methods' do
    it 'responds to request_type enum methods' do
      leave_request = create(:request, :leave)
      expect(leave_request.leave?).to be true
      expect(leave_request.expense?).to be false
      expect(leave_request.discount?).to be false
    end
    
    it 'responds to status enum methods' do
      approved_request = create(:request, :approved)
      expect(approved_request.approved?).to be true
      expect(approved_request.rejected?).to be false
      expect(approved_request.assigned?).to be false
    end
  end
end
