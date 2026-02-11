FactoryBot.define do
  factory :rule do
    rule_name { 'consecutive_leave' }
    request_type { :leave }
    threshold_value { 2 }
    description { 'Consecutive leave days threshold' }
    is_active { true }
    
    trait :urgent_leave do
      rule_name { 'urgent_leave' }
      request_type { :leave }
      threshold_value { nil }
      description { 'Urgent leave requests require approval' }
    end
    
    trait :consecutive_leave do
      rule_name { 'consecutive_leave' }
      request_type { :leave }
      threshold_value { 2 }
      description { 'Consecutive leave days threshold' }
    end
    
    trait :expense_without_proof do
      rule_name { 'expense_without_proof' }
      request_type { :expense }
      threshold_value { nil }
      description { 'Expense without proof requires approval' }
    end
    
    trait :inactive do
      is_active { false }
    end
  end
end
