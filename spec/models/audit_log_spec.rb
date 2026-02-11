require 'rails_helper'

RSpec.describe AuditLog, type: :model do
  describe 'validations' do
    it { should validate_presence_of(:entity_type) }
    it { should validate_presence_of(:entity_id) }
    it { should validate_presence_of(:action) }
    it { should validate_presence_of(:performed_by) }
  end
  
  describe 'associations' do
    it { should belong_to(:performer).class_name('User').with_foreign_key(:performed_by) }
  end
  
  describe '.log' do
    let(:user) { create(:user, :employee_grade_1) }
    let(:request) { create(:request, user: user) }
    
    it 'creates an audit log entry' do
      expect {
        AuditLog.log(request, 'auto_approved', nil, request.attributes, user)
      }.to change { AuditLog.count }.by(1)
      
      log = AuditLog.last
      expect(log.entity_type).to eq('Request')
      expect(log.entity_id).to eq(request.id)
      expect(log.action).to eq('auto_approved')
      expect(log.performed_by).to eq(user.id)
    end
    
    it 'stores old and new values as JSON' do
      old_value = { status: 'assigned' }
      new_value = { status: 'approved' }
      
      AuditLog.log(request, 'approved', old_value, new_value, user)
      
      log = AuditLog.last
      expect(log.old_value).to be_present
      expect(log.new_value).to be_present
    end
  end
end
