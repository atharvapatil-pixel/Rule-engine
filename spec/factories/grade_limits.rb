FactoryBot.define do
  factory :grade_limit do
    grade { 1 }
    request_type { :leave }
    annual_limit { 30 }
    
    trait :grade_1_leave do
      grade { 1 }
      request_type { :leave }
      annual_limit { 30 }
    end
    
    trait :grade_1_expense do
      grade { 1 }
      request_type { :expense }
      annual_limit { 10000 }
    end
    
    trait :grade_1_discount do
      grade { 1 }
      request_type { :discount }
      annual_limit { 20 }
    end
    
    trait :grade_2_leave do
      grade { 2 }
      request_type { :leave }
      annual_limit { 36 }
    end
    
    trait :grade_2_expense do
      grade { 2 }
      request_type { :expense }
      annual_limit { 25000 }
    end
    
    trait :grade_2_discount do
      grade { 2 }
      request_type { :discount }
      annual_limit { 30 }
    end
    
    trait :grade_3_leave do
      grade { 3 }
      request_type { :leave }
      annual_limit { 45 }
    end
    
    trait :grade_3_expense do
      grade { 3 }
      request_type { :expense }
      annual_limit { 50000 }
    end
    
    trait :grade_3_discount do
      grade { 3 }
      request_type { :discount }
      annual_limit { 40 }
    end
  end
end
