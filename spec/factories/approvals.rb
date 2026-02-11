FactoryBot.define do
  factory :approval do
    association :request, factory: [:request, :assigned]
    association :approver, factory: [:user, :manager]
    action { :approved }
    reason { Faker::Lorem.sentence }
  end
end
