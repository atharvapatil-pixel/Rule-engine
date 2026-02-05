class Approval < ApplicationRecord
  # Enums - using column name 'action' with Rails 8 syntax
  enum :action, { approved: 0, rejected: 1 }

  # Associations
  belongs_to :request
  belongs_to :approver, class_name: 'User'

  # Validations
  validates :action, presence: true
  validates :request_id, uniqueness: true  # One approval per request
end
