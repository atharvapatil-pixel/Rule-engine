class Request < ApplicationRecord
  # Enums
  enum :request_type, { leave: 0, expense: 1, discount: 2 }
  enum :status, { approved: 0, rejected: 1, assigned: 2 }

  # Associations
  belongs_to :user
  belongs_to :assigned_to_user, class_name: 'User', foreign_key: :assigned_to, optional: true
  has_one :approval, dependent: :destroy
  has_one_attached :proof

  # Validations
  validates :request_type, presence: { message: "must be specified" },
                           inclusion: { in: request_types.keys, message: "must be leave, expense, or discount" }
  
  validates :value, presence: { message: "is required" },
                    numericality: { greater_than: 0, message: "must be greater than 0" }
  
  validates :status, presence: { message: "must be specified" },
                     inclusion: { in: statuses.keys, message: "must be approved, rejected, or assigned" }
  
  validates :reason, length: { maximum: 500, message: "cannot exceed 500 characters" }, allow_blank: true
  
  validates :decision_reason, length: { maximum: 500, message: "cannot exceed 500 characters" }, allow_blank: true
  
  validates :urgent, inclusion: { in: [true, false], message: "must be true or false" }
  
  validate :value_within_reasonable_range
  validate :proof_required_for_expense
  validate :assigned_to_must_be_manager, if: :assigned?

  # Scopes
  scope :pending_approval, -> { where(status: :assigned) }
  scope :for_approver, ->(approver_id) { where(assigned_to: approver_id, status: :assigned) }

  private

  def proof_required_for_expense
    # Proof is required for expense requests unless they're being assigned for review
    if expense? && !proof.attached? && !assigned?
      errors.add(:proof, "must be attached for expense requests")
    end
  end

  def value_within_reasonable_range
    return unless value.present?
    
    case request_type
    when 'leave'
      if value > 365
        errors.add(:value, "cannot exceed 365 days for leave requests")
      elsif value < 0.5
        errors.add(:value, "must be at least 0.5 days for leave requests")
      end
    when 'expense'
      if value > 10_000_000
        errors.add(:value, "cannot exceed 10,000,000 for expense requests")
      end
    when 'discount'
      if value > 100
        errors.add(:value, "cannot exceed 100% for discount requests")
      end
    end
  end

  def assigned_to_must_be_manager
    return unless assigned_to.present?
    
    assigned_user = User.find_by(id: assigned_to)
    if assigned_user.nil?
      errors.add(:assigned_to, "must reference an existing user")
    elsif assigned_user.employee?
      errors.add(:assigned_to, "must be a manager or admin, not an employee")
    end
  end
end
