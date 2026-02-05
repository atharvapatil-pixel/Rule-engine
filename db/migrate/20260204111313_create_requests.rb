class CreateRequests < ActiveRecord::Migration[8.1]
  def change
    create_table :requests do |t|
      t.references :user, null: false, foreign_key: true
      t.integer :request_type, null: false  # 0: leave, 1: expense, 2: discount
      t.decimal :value, precision: 10, scale: 2, null: false
      t.text :reason
      t.boolean :urgent, default: false, null: false
      t.integer :status, null: false, default: 2  # 0: approved, 1: rejected, 2: assigned
      t.text :decision_reason
      t.integer :assigned_to

      t.timestamps
    end
    add_index :requests, :assigned_to
    add_index :requests, :status
    add_index :requests, :request_type
  end
end
