FactoryBot.define do
  factory :user do
    name { Faker::Name.name }
    username { Faker::Internet.unique.username(specifier: 5..10) }
    password { 'password123' }
    password_confirmation { 'password123' }
    is_active { true }
    
    # Default to employee
    role { :employee }
    grade { 1 }
    
    trait :admin do
      role { :admin }
      grade { nil }
    end
    
    trait :manager do
      role { :manager }
      grade { nil }
    end
    
    trait :employee_grade_1 do
      role { :employee }
      grade { 1 }
    end
    
    trait :employee_grade_2 do
      role { :employee }
      grade { 2 }
    end
    
    trait :employee_grade_3 do
      role { :employee }
      grade { 3 }
    end
    
    trait :inactive do
      is_active { false }
    end
    
    trait :with_manager do
      association :manager, factory: :user, role: :manager, grade: nil
    end
  end
end
