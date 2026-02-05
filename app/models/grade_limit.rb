class GradeLimit < ApplicationRecord
  # Enums
  enum :request_type, { leave: 0, expense: 1, discount: 2 }

  # Validations
  validates :grade, presence: true, inclusion: { in: [1, 2, 3] }
  validates :request_type, presence: true
  validates :annual_limit, presence: true, numericality: { greater_than: 0 }
  validates :grade, uniqueness: { scope: :request_type }

  # Class methods
  def self.limit_for(grade, request_type)
    find_by(grade: grade, request_type: request_type)&.annual_limit || 0
  end

  def self.monthly_limit_for(grade, request_type)
    annual = limit_for(grade, request_type)
    (annual * 0.25).round(2)  # 25% of annual limit
  end
end
