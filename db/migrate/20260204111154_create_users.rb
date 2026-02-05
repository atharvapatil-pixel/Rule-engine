class CreateUsers < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :name, null: false
      t.string :username, null: false
      t.string :password_digest, null: false
      t.integer :role, null: false, default: 2  # 0: admin, 1: manager, 2: employee
      t.integer :grade
      t.integer :manager_id
      t.boolean :is_active, default: true, null: false

      t.timestamps
    end
    add_index :users, :username, unique: true
    add_index :users, :manager_id
    add_index :users, :role
  end
end
