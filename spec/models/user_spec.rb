require 'rails_helper'

RSpec.describe User, type: :model do
  describe 'validations' do
    subject { build(:user) }
    
    it { should validate_presence_of(:name) }
    it { should validate_presence_of(:username) }
    it { should validate_uniqueness_of(:username) }
    
    context 'when role is employee' do
      subject { build(:user, :employee_grade_1) }
      
      it { should validate_presence_of(:grade) }
      it { should validate_inclusion_of(:grade).in_array([1, 2, 3]) }
      
      it 'is valid with grade 1, 2, or 3' do
        expect(build(:user, :employee_grade_1)).to be_valid
        expect(build(:user, :employee_grade_2)).to be_valid
        expect(build(:user, :employee_grade_3)).to be_valid
      end
      
      it 'is invalid without grade' do
        user = build(:user, role: :employee, grade: nil)
        expect(user).not_to be_valid
        expect(user.errors[:grade]).to include("can't be blank")
      end
    end
    
    context 'when role is admin or manager' do
      it 'is invalid with grade for admin' do
        user = build(:user, role: :admin, grade: 1)
        expect(user).not_to be_valid
        expect(user.errors[:grade]).to include('must be blank')
      end
      
      it 'is invalid with grade for manager' do
        user = build(:user, role: :manager, grade: 2)
        expect(user).not_to be_valid
        expect(user.errors[:grade]).to include('must be blank')
      end
      
      it 'is valid without grade for admin' do
        expect(build(:user, :admin)).to be_valid
      end
      
      it 'is valid without grade for manager' do
        expect(build(:user, :manager)).to be_valid
      end
    end
  end
  
  describe 'associations' do
    it { should have_many(:requests).dependent(:destroy) }
    it { should have_many(:approvals).with_foreign_key(:approver_id).dependent(:destroy) }
    it { should have_many(:usages).dependent(:destroy) }
    it { should belong_to(:manager).class_name('User').optional }
    it { should have_many(:subordinates).class_name('User').with_foreign_key(:manager_id).dependent(:nullify) }
  end
  
  describe 'enums' do
    it { should define_enum_for(:role).with_values(admin: 0, manager: 1, employee: 2) }
  end
  
  describe 'password encryption' do
    it 'encrypts password with has_secure_password' do
      user = create(:user, password: 'password123')
      expect(user.password_digest).to be_present
      expect(user.password_digest).not_to eq('password123')
    end
    
    it 'authenticates with correct password' do
      user = create(:user, password: 'password123')
      expect(user.authenticate('password123')).to eq(user)
    end
    
    it 'does not authenticate with incorrect password' do
      user = create(:user, password: 'password123')
      expect(user.authenticate('wrongpassword')).to be_falsey
    end
  end
  
  describe 'callbacks' do
    it 'sets default role to employee on create' do
      user = User.new(name: 'Test', username: 'test', password: 'password123')
      user.save
      expect(user.role).to eq('employee')
    end
    
    it 'does not override explicitly set role' do
      user = User.new(name: 'Test', username: 'test', password: 'password123', role: :admin)
      user.save
      expect(user.role).to eq('admin')
    end
  end
  
  describe 'role methods' do
    it 'returns true for admin?' do
      user = create(:user, :admin)
      expect(user.admin?).to be true
      expect(user.manager?).to be false
      expect(user.employee?).to be false
    end
    
    it 'returns true for manager?' do
      user = create(:user, :manager)
      expect(user.admin?).to be false
      expect(user.manager?).to be true
      expect(user.employee?).to be false
    end
    
    it 'returns true for employee?' do
      user = create(:user, :employee_grade_1)
      expect(user.admin?).to be false
      expect(user.manager?).to be false
      expect(user.employee?).to be true
    end
  end
end
