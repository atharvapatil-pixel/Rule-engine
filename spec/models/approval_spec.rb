require 'rails_helper'

RSpec.describe Approval, type: :model do
  describe 'validations' do
    it { should validate_presence_of(:action) }
    
    it 'validates uniqueness of request_id' do
      approval = create(:approval)
      duplicate = build(:approval, request: approval.request)
      
      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:request_id]).to be_present
    end
  end
  
  describe 'associations' do
    it { should belong_to(:request) }
    it { should belong_to(:approver).class_name('User') }
  end
  
  describe 'enums' do
    it { should define_enum_for(:action).with_values(approved: 0, rejected: 1) }
  end
end
