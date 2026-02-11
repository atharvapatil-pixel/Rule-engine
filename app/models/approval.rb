class Approval < ApplicationRecord
  # Enums - using column name 'action' with Rails 8 syntax
  enum :action, { approved: 0, rejected: 1 }

  # Associations
  belongs_to :request
  belongs_to :approver, class_name: 'User'

  # Validations
  validates :action, presence: { message: "must be specified" },
                     inclusion: { in: actions.keys, message: "must be approved or rejected" }
  
  validates :request_id, presence: { message: "is required" },
                         uniqueness: { message: "already has an approval decision" }
  
  validates :approver_id, presence: { message: "is required" }
  
  validates :reason, length: { maximum: 500, message: "cannot exceed 500 characters" }, allow_blank: true
  
  validate :approver_must_be_manager_or_admin  # One approval per request

  private

  def approver_must_be_manager_or_admin
    return unless approver_id.present?
    
    approver = User.find_by(id: approver_id)
    if approver.nil?
      errors.add(:approver_id, "must reference an existing user")
    elsif approver.employee?
      errors.add(:approver_id, "must be a manager or admin, not an employee")
    end
  end
end
