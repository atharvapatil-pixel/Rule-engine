class Rule < ApplicationRecord
  # Enums
  enum :request_type, { leave: 0, expense: 1, discount: 2 }

  # Validations
  validates :rule_name, presence: { message: "is required" },
                        uniqueness: { case_sensitive: false, message: "has already been taken" },
                        length: { minimum: 3, maximum: 100, message: "must be between 3 and 100 characters" },
                        format: { with: /\A[a-z_]+\z/, message: "must be lowercase letters and underscores only" }
  
  validates :is_active, inclusion: { in: [true, false], message: "must be true or false" }
  
  validates :request_type, inclusion: { in: request_types.keys, message: "must be leave, expense, or discount" }, allow_nil: true
  
  validates :threshold_value, numericality: { greater_than_or_equal_to: 0, message: "must be 0 or greater" }, allow_nil: true
  
  validates :description, length: { maximum: 500, message: "cannot exceed 500 characters" }, allow_blank: true

  # Scopes
  scope :active, -> { where(is_active: true) }
  scope :for_request_type, ->(type) { where(request_type: [type, nil]) }
end
