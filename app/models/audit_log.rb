class AuditLog < ApplicationRecord
  # Associations
  belongs_to :performer, class_name: 'User', foreign_key: :performed_by

  # Validations
  validates :entity_type, presence: { message: "is required" },
                          length: { maximum: 100, message: "cannot exceed 100 characters" }
  
  validates :entity_id, presence: { message: "is required" },
                        numericality: { only_integer: true, greater_than: 0, message: "must be a positive integer" }
  
  validates :action, presence: { message: "is required" },
                     length: { maximum: 100, message: "cannot exceed 100 characters" }
  
  validates :performed_by, presence: { message: "is required" },
                           numericality: { only_integer: true, greater_than: 0, message: "must be a positive integer" }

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
