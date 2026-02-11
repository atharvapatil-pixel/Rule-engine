FactoryBot.define do
  factory :usage do
    association :user, factory: [:user, :employee_grade_1]
    request_type { :leave }
    year { Time.current.year }
    month { Time.current.month }
    used_value { 0.0 }
    
    trait :leave do
      request_type { :leave }
      used_value { 5.0 }
    end
    
    trait :expense do
      request_type { :expense }
      used_value { 3000.0 }
    end
    
    trait :discount do
      request_type { :discount }
      used_value { 5.0 }
    end
  end
end
