class Usage < ApplicationRecord
  # Enums
  enum :request_type, { leave: 0, expense: 1, discount: 2 }

  # Associations
  belongs_to :user

  # Validations
  validates :request_type, presence: { message: "must be specified" },
                           inclusion: { in: request_types.keys, message: "must be leave, expense, or discount" }
  
  validates :year, presence: { message: "is required" },
                   numericality: { only_integer: true, greater_than_or_equal_to: 2000, less_than_or_equal_to: 2100, message: "must be between 2000 and 2100" }
  
  validates :month, presence: { message: "is required" },
                    inclusion: { in: 1..12, message: "must be between 1 and 12" }
  
  validates :used_value, presence: { message: "is required" },
                         numericality: { greater_than_or_equal_to: 0, less_than_or_equal_to: 1_000_000, message: "must be between 0 and 1,000,000" }
  
  validates :user_id, uniqueness: { scope: [:request_type, :year, :month], message: "already has usage tracked for this type/year/month" }

  # Class methods
  def self.track(user, request_type, value, year = Time.current.year, month = Time.current.month)
    usage = find_or_initialize_by(
      user: user,
      request_type: request_type,
      year: year,
      month: month
    )
    usage.used_value += value
    usage.save!
    usage
  end

  def self.annual_usage(user, request_type, year = Time.current.year)
    where(user: user, request_type: request_type, year: year).sum(:used_value)
  end

  def self.monthly_usage(user, request_type, year = Time.current.year, month = Time.current.month)
    find_by(user: user, request_type: request_type, year: year, month: month)&.used_value || 0
  end
end
