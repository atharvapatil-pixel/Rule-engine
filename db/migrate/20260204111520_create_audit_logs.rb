class CreateAuditLogs < ActiveRecord::Migration[8.1]
  def change
    create_table :audit_logs do |t|
      t.string :entity_type, null: false
      t.integer :entity_id, null: false
      t.string :action, null: false
      t.jsonb :old_value
      t.jsonb :new_value
      t.integer :performed_by, null: false

      t.timestamps
    end
    add_index :audit_logs, [:entity_type, :entity_id]
    add_index :audit_logs, :performed_by
  end
end
