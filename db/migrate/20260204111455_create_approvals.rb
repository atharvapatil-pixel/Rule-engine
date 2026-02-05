class CreateApprovals < ActiveRecord::Migration[8.1]
  def change
    create_table :approvals do |t|
      t.references :request, null: false, foreign_key: true
      t.references :approver, null: false, foreign_key: { to_table: :users }
      t.integer :action, null: false  # 0: approved, 1: rejected
      t.text :reason

      t.timestamps
    end
  end
end
