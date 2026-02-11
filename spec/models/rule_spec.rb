require 'rails_helper'

RSpec.describe Rule, type: :model do
  describe 'validations' do
    it { should validate_presence_of(:rule_name) }
    it { should validate_inclusion_of(:is_active).in_array([true, false]) }
  end
  
  describe 'enums' do
    it { should define_enum_for(:request_type).with_values(leave: 0, expense: 1, discount: 2) }
  end
  
  describe 'scopes' do
    let!(:active_rule) { create(:rule, is_active: true) }
    let!(:inactive_rule) { create(:rule, is_active: false) }
    
    describe '.active' do
      it 'returns only active rules' do
        active_rules = Rule.active
        expect(active_rules).to include(active_rule)
        expect(active_rules).not_to include(inactive_rule)
      end
    end
    
    describe '.for_request_type' do
      let!(:leave_rule) { create(:rule, request_type: :leave) }
      let!(:expense_rule) { create(:rule, request_type: :expense) }
      let!(:global_rule) { create(:rule, request_type: nil) }
      
      it 'returns rules for specific request type' do
        rules = Rule.for_request_type(:leave)
        expect(rules).to include(leave_rule, global_rule)
        expect(rules).not_to include(expense_rule)
      end
      
      it 'includes rules with nil request_type (global rules)' do
        rules = Rule.for_request_type(:expense)
        expect(rules).to include(expense_rule, global_rule)
      end
    end
  end
end
