class User < ApplicationRecord
  has_secure_password

  # Enums
  enum :role, { admin: 0, manager: 1, employee: 2 }

  # Associations
  has_many :requests, dependent: :destroy
  has_many :approvals, foreign_key: :approver_id, dependent: :destroy
  has_many :usages, dependent: :destroy
  belongs_to :manager, class_name: 'User', optional: true
  has_many :subordinates, class_name: 'User', foreign_key: :manager_id, dependent: :nullify

  # Validations
  validates :name, presence: true, 
                   length: { minimum: 2, maximum: 100, message: "must be between 2 and 100 characters" }
  
  validates :username, presence: true, 
                       uniqueness: { case_sensitive: false, message: "has already been taken" },
                       length: { minimum: 3, maximum: 50, message: "must be between 3 and 50 characters" },
                       format: { with: /\A[a-zA-Z0-9_]+\z/, message: "can only contain letters, numbers, and underscores" }
  
  validates :password, length: { minimum: 6, message: "must be at least 6 characters" }, if: :password_digest_changed?
  
  validates :role, presence: true, inclusion: { in: roles.keys, message: "must be admin, manager, or employee" }
  
  validates :grade, presence: { message: "is required for employees" }, if: :employee?
  validates :grade, absence: { message: "should not be set for admin or manager" }, unless: :employee?
  validates :grade, inclusion: { in: [1, 2, 3], message: "must be 1, 2, or 3" }, allow_nil: true
  
  validates :manager_id, absence: { message: "should not be set for admin or manager" }, unless: :employee?
  validate :manager_must_be_valid, if: :manager_id?
  
  validates :is_active, inclusion: { in: [true, false], message: "must be true or false" }

  # Callbacks
  before_validation :set_default_role, on: :create

  private

  def set_default_role
    self.role ||= :employee
  end

  def manager_must_be_valid
    return unless manager_id.present?
    
    manager = User.find_by(id: manager_id)
    if manager.nil?
      errors.add(:manager_id, "must reference an existing user")
    elsif manager.employee?
      errors.add(:manager_id, "must be a manager or admin, not an employee")
    end
  end
end
