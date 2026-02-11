require 'rails_helper'

RSpec.describe Usage, type: :model do
  describe 'validations' do
    it { should validate_presence_of(:request_type) }
    it { should validate_presence_of(:year) }
    it { should validate_presence_of(:month) }
    it { should validate_numericality_of(:used_value).is_greater_than_or_equal_to(0) }
  end
  
  describe 'associations' do
    it { should belong_to(:user) }
  end
  
  describe 'enums' do
    it { should define_enum_for(:request_type).with_values(leave: 0, expense: 1, discount: 2) }
  end
  
  describe '.track' do
    let(:user) { create(:user, :employee_grade_1) }
    
    context 'when usage record exists for current month' do
      let!(:existing_usage) { create(:usage, user: user, request_type: :leave, 
                                            year: Time.current.year, month: Time.current.month, used_value: 5) }
      
      it 'updates existing usage record' do
        expect {
          Usage.track(user, :leave, 3)
        }.not_to change { Usage.count }
        
        existing_usage.reload
        expect(existing_usage.used_value).to eq(8.0)
      end
    end
    
    context 'when usage record does not exist' do
      it 'creates new usage record' do
        expect {
          Usage.track(user, :leave, 2)
        }.to change { Usage.count }.by(1)
        
        usage = Usage.last
        expect(usage.user).to eq(user)
        expect(usage.request_type).to eq('leave')
        expect(usage.used_value).to eq(2.0)
        expect(usage.year).to eq(Time.current.year)
        expect(usage.month).to eq(Time.current.month)
      end
    end
  end
  
  describe '.annual_usage' do
    let(:user) { create(:user, :employee_grade_1) }
    
    it 'returns sum of usage for current year' do
      create(:usage, user: user, request_type: :leave, year: Time.current.year, month: 1, used_value: 5)
      create(:usage, user: user, request_type: :leave, year: Time.current.year, month: 2, used_value: 3)
      create(:usage, user: user, request_type: :leave, year: Time.current.year - 1, month: 1, used_value: 10)
      
      annual = Usage.annual_usage(user, :leave)
      expect(annual).to eq(8.0)
    end
    
    it 'returns 0 when no usage exists' do
      annual = Usage.annual_usage(user, :leave)
      expect(annual).to eq(0)
    end
  end
  
  describe '.monthly_usage' do
    let(:user) { create(:user, :employee_grade_1) }
    
    it 'returns usage for current month' do
      create(:usage, user: user, request_type: :leave, 
             year: Time.current.year, month: Time.current.month, used_value: 5)
      create(:usage, user: user, request_type: :leave,
             year: Time.current.year, month: Time.current.month - 1, used_value: 3)
      
      monthly = Usage.monthly_usage(user, :leave)
      expect(monthly).to eq(5.0)
    end
    
    it 'returns 0 when no usage exists for current month' do
      monthly = Usage.monthly_usage(user, :leave)
      expect(monthly).to eq(0)
    end
  end
end
