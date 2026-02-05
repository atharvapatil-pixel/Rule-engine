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
  validates :name, presence: true
  validates :username, presence: true, uniqueness: true
  validates :role, presence: true
  validates :grade, presence: true, if: :employee?
  validates :grade, absence: true, unless: :employee?
  validates :grade, inclusion: { in: [1, 2, 3] }, allow_nil: true

  # Callbacks
  before_validation :set_default_role, on: :create

  private

  def set_default_role
    self.role ||= :employee
  end
end
