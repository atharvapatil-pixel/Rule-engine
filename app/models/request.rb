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
  validates :request_type, presence: true
  validates :value, presence: true, numericality: { greater_than: 0 }
  validates :status, presence: true
  validate :proof_required_for_expense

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
end
