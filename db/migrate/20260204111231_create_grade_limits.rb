class CreateGradeLimits < ActiveRecord::Migration[8.1]
  def change
    create_table :grade_limits do |t|
      t.integer :grade, null: false
      t.integer :request_type, null: false  # 0: leave, 1: expense, 2: discount
      t.decimal :annual_limit, precision: 10, scale: 2, null: false

      t.timestamps
    end
    add_index :grade_limits, [:grade, :request_type], unique: true
  end
end
