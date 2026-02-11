class GradeLimit < ApplicationRecord
  # Enums
  enum :request_type, { leave: 0, expense: 1, discount: 2 }

  # Validations
  validates :grade, presence: { message: "is required" },
                    inclusion: { in: [1, 2, 3], message: "must be 1, 2, or 3" },
                    uniqueness: { scope: :request_type, message: "already has a limit set for this request type" }
  
  validates :request_type, presence: { message: "must be specified" },
                           inclusion: { in: request_types.keys, message: "must be leave, expense, or discount" }
  
  validates :annual_limit, presence: { message: "is required" },
                           numericality: { 
                             greater_than: 0, 
                             less_than_or_equal_to: 1_000_000,
                             message: "must be between 0 and 1,000,000" 
                           }

  # Class methods
  def self.limit_for(grade, request_type)
    find_by(grade: grade, request_type: request_type)&.annual_limit || 0
  end

  def self.monthly_limit_for(grade, request_type)
    annual = limit_for(grade, request_type)
    (annual * 0.25).round(2)  # 25% of annual limit
  end
end
