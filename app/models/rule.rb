class Rule < ApplicationRecord
  # Enums
  enum :request_type, { leave: 0, expense: 1, discount: 2 }

  # Validations
  validates :rule_name, presence: true
  validates :is_active, inclusion: { in: [true, false] }

  # Scopes
  scope :active, -> { where(is_active: true) }
  scope :for_request_type, ->(type) { where(request_type: [type, nil]) }
end
