require 'rails_helper'

RSpec.describe GradeLimit, type: :model do
  describe 'validations' do
    subject { build(:grade_limit) }
    
    it { should validate_presence_of(:grade) }
    it { should validate_presence_of(:request_type) }
    it { should validate_presence_of(:annual_limit) }
    it { should validate_inclusion_of(:grade).in_array([1, 2, 3]) }
    it { should validate_numericality_of(:annual_limit).is_greater_than(0) }
    
    describe 'uniqueness validation' do
      it 'validates uniqueness of grade scoped to request_type' do
        create(:grade_limit, grade: 1, request_type: :leave)
        duplicate = build(:grade_limit, grade: 1, request_type: :leave)
        
        expect(duplicate).not_to be_valid
        expect(duplicate.errors[:grade]).to be_present
      end
      
      it 'allows same grade for different request types' do
        create(:grade_limit, grade: 1, request_type: :leave)
        different_type = build(:grade_limit, grade: 1, request_type: :expense)
        
        expect(different_type).to be_valid
      end
    end
  end
  
  describe 'enums' do
    it { should define_enum_for(:request_type).with_values(leave: 0, expense: 1, discount: 2) }
  end
  
  describe '.limit_for' do
    it 'returns annual limit for given grade and request type' do
      create(:grade_limit, grade: 1, request_type: :leave, annual_limit: 30)
      
      limit = GradeLimit.limit_for(1, :leave)
      expect(limit).to eq(30)
    end
    
    it 'returns 0 when no limit is found' do
      limit = GradeLimit.limit_for(1, :leave)
      expect(limit).to eq(0)
    end
    
    it 'works with different grades' do
      create(:grade_limit, grade: 2, request_type: :expense, annual_limit: 25000)
      
      limit = GradeLimit.limit_for(2, :expense)
      expect(limit).to eq(25000)
    end
  end
  
  describe '.monthly_limit_for' do
    it 'returns 25% of annual limit' do
      create(:grade_limit, grade: 1, request_type: :leave, annual_limit: 30)
      
      monthly_limit = GradeLimit.monthly_limit_for(1, :leave)
      expect(monthly_limit).to eq(7.5)
    end
    
    it 'returns 0 when no annual limit is found' do
      monthly_limit = GradeLimit.monthly_limit_for(1, :leave)
      expect(monthly_limit).to eq(0)
    end
    
    it 'rounds to 2 decimal places' do
      create(:grade_limit, grade: 1, request_type: :expense, annual_limit: 10000)
      
      monthly_limit = GradeLimit.monthly_limit_for(1, :expense)
      expect(monthly_limit).to eq(2500.0)
    end
    
    it 'calculates correctly for different grades' do
      create(:grade_limit, grade: 3, request_type: :discount, annual_limit: 40)
      
      monthly_limit = GradeLimit.monthly_limit_for(3, :discount)
      expect(monthly_limit).to eq(10.0)
    end
  end
end
