FactoryBot.define do
  factory :request do
    association :user, factory: [:user, :employee_grade_1]
    request_type { :leave }
    value { 2.0 }
    reason { Faker::Lorem.sentence }
    urgent { false }
    status { :approved }
    decision_reason { 'Auto-approved: Within limits and meets all criteria' }
    
    trait :leave do
      request_type { :leave }
      value { 2.0 }
    end
    
    trait :expense do
      request_type { :expense }
      value { 5000.0 }
      status { :assigned }  # Assigned status bypasses proof requirement
    end
    
    trait :discount do
      request_type { :discount }
      value { 10.0 }
    end
    
    trait :urgent do
      urgent { true }
    end
    
    trait :approved do
      status { :approved }
      decision_reason { 'Auto-approved: Within limits and meets all criteria' }
    end
    
    trait :rejected do
      status { :rejected }
      decision_reason { 'Auto-rejected: Annual limit exceeded' }
    end
    
    trait :assigned do
      status { :assigned }
      decision_reason { 'Assigned to manager for approval' }
      association :assigned_to_user, factory: [:user, :manager]
    end
    
    trait :with_proof do
      after(:build) do |request|
        request.proof.attach(
          io: StringIO.new('fake proof content'),
          filename: 'proof.pdf',
          content_type: 'application/pdf'
        )
      end
    end
  end
end
