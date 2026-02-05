# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_02_04_111520) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "active_storage_attachments", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.bigint "record_id", null: false
    t.string "record_type", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", force: :cascade do |t|
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.string "content_type"
    t.datetime "created_at", null: false
    t.string "filename", null: false
    t.string "key", null: false
    t.text "metadata"
    t.string "service_name", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "approvals", force: :cascade do |t|
    t.integer "action", null: false
    t.bigint "approver_id", null: false
    t.datetime "created_at", null: false
    t.text "reason"
    t.bigint "request_id", null: false
    t.datetime "updated_at", null: false
    t.index ["approver_id"], name: "index_approvals_on_approver_id"
    t.index ["request_id"], name: "index_approvals_on_request_id"
  end

  create_table "audit_logs", force: :cascade do |t|
    t.string "action", null: false
    t.datetime "created_at", null: false
    t.integer "entity_id", null: false
    t.string "entity_type", null: false
    t.jsonb "new_value"
    t.jsonb "old_value"
    t.integer "performed_by", null: false
    t.datetime "updated_at", null: false
    t.index ["entity_type", "entity_id"], name: "index_audit_logs_on_entity_type_and_entity_id"
    t.index ["performed_by"], name: "index_audit_logs_on_performed_by"
  end

  create_table "grade_limits", force: :cascade do |t|
    t.decimal "annual_limit", precision: 10, scale: 2, null: false
    t.datetime "created_at", null: false
    t.integer "grade", null: false
    t.integer "request_type", null: false
    t.datetime "updated_at", null: false
    t.index ["grade", "request_type"], name: "index_grade_limits_on_grade_and_request_type", unique: true
  end

  create_table "requests", force: :cascade do |t|
    t.integer "assigned_to"
    t.datetime "created_at", null: false
    t.text "decision_reason"
    t.text "reason"
    t.integer "request_type", null: false
    t.integer "status", default: 2, null: false
    t.datetime "updated_at", null: false
    t.boolean "urgent", default: false, null: false
    t.bigint "user_id", null: false
    t.decimal "value", precision: 10, scale: 2, null: false
    t.index ["assigned_to"], name: "index_requests_on_assigned_to"
    t.index ["request_type"], name: "index_requests_on_request_type"
    t.index ["status"], name: "index_requests_on_status"
    t.index ["user_id"], name: "index_requests_on_user_id"
  end

  create_table "rules", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.text "description"
    t.boolean "is_active", default: true, null: false
    t.integer "request_type"
    t.string "rule_name", null: false
    t.decimal "threshold_value", precision: 10, scale: 2
    t.datetime "updated_at", null: false
    t.index ["is_active"], name: "index_rules_on_is_active"
  end

  create_table "usages", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "month", null: false
    t.integer "request_type", null: false
    t.datetime "updated_at", null: false
    t.decimal "used_value", precision: 10, scale: 2, default: "0.0", null: false
    t.bigint "user_id", null: false
    t.integer "year", null: false
    t.index ["user_id", "request_type", "year", "month"], name: "index_usages_on_user_type_year_month", unique: true
    t.index ["user_id"], name: "index_usages_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.integer "grade"
    t.boolean "is_active", default: true, null: false
    t.integer "manager_id"
    t.string "name", null: false
    t.string "password_digest", null: false
    t.integer "role", default: 2, null: false
    t.datetime "updated_at", null: false
    t.string "username", null: false
    t.index ["manager_id"], name: "index_users_on_manager_id"
    t.index ["role"], name: "index_users_on_role"
    t.index ["username"], name: "index_users_on_username", unique: true
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "approvals", "requests"
  add_foreign_key "approvals", "users", column: "approver_id"
  add_foreign_key "requests", "users"
  add_foreign_key "usages", "users"
end
