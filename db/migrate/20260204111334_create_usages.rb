class CreateUsages < ActiveRecord::Migration[8.1]
  def change
    create_table :usages do |t|
      t.references :user, null: false, foreign_key: true
      t.integer :request_type, null: false
      t.integer :year, null: false
      t.integer :month, null: false
      t.decimal :used_value, precision: 10, scale: 2, null: false, default: 0

      t.timestamps
    end
    add_index :usages, [:user_id, :request_type, :year, :month], unique: true, name: 'index_usages_on_user_type_year_month'
  end
end
