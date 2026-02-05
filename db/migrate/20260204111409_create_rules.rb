class CreateRules < ActiveRecord::Migration[8.1]
  def change
    create_table :rules do |t|
      t.string :rule_name, null: false
      t.integer :request_type  # nullable - some rules apply to all types
      t.decimal :threshold_value, precision: 10, scale: 2
      t.text :description
      t.boolean :is_active, default: true, null: false

      t.timestamps
    end
    add_index :rules, :is_active
  end
end
