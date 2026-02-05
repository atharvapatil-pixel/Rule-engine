class AuditLog < ApplicationRecord
  # Associations
  belongs_to :performer, class_name: 'User', foreign_key: :performed_by

  # Validations
  validates :entity_type, presence: true
  validates :entity_id, presence: true
  validates :action, presence: true
  validates :performed_by, presence: true

  # Class method to create audit logs
  def self.log(entity, action, old_value, new_value, user)
    create!(
      entity_type: entity.class.name,
      entity_id: entity.id,
      action: action,
      old_value: old_value,
      new_value: new_value,
      performed_by: user.id
    )
  end
end
