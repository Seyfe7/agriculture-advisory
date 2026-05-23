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

ActiveRecord::Schema[7.0].define(version: 2026_05_22_171637) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "plpgsql"

  create_table "crops", force: :cascade do |t|
    t.bigint "farm_id", null: false
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.string "variety"
    t.string "status", default: "planted", null: false
    t.date "planted_at"
    t.date "expected_harvest"
    t.decimal "area_hectares", precision: 8, scale: 2
    t.string "season"
    t.text "notes"
    t.integer "health_score", default: 100
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["farm_id"], name: "index_crops_on_farm_id"
    t.index ["name"], name: "index_crops_on_name"
    t.index ["status"], name: "index_crops_on_status"
    t.index ["user_id"], name: "index_crops_on_user_id"
  end

  create_table "disease_reports", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "crop_id", null: false
    t.string "crop_name", null: false
    t.string "disease_name"
    t.string "severity", default: "unknown"
    t.text "symptoms"
    t.text "ai_diagnosis"
    t.text "treatment"
    t.string "image_url"
    t.string "image_data"
    t.string "status", default: "pending"
    t.boolean "resolved", default: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["crop_id"], name: "index_disease_reports_on_crop_id"
    t.index ["resolved"], name: "index_disease_reports_on_resolved"
    t.index ["status"], name: "index_disease_reports_on_status"
    t.index ["user_id"], name: "index_disease_reports_on_user_id"
  end

  create_table "farms", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.string "location", null: false
    t.string "region"
    t.decimal "size_hectares", precision: 10, scale: 2
    t.string "soil_type"
    t.string "water_source"
    t.text "description"
    t.decimal "latitude", precision: 10, scale: 6
    t.decimal "longitude", precision: 10, scale: 6
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_farms_on_user_id"
  end

  create_table "market_prices", force: :cascade do |t|
    t.string "crop_name", null: false
    t.decimal "price", precision: 10, scale: 2, null: false
    t.string "unit", default: "kg", null: false
    t.string "market", null: false
    t.string "region"
    t.string "trend", default: "stable"
    t.decimal "change_pct", precision: 5, scale: 2, default: "0.0"
    t.date "recorded_at", null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["crop_name"], name: "index_market_prices_on_crop_name"
    t.index ["recorded_at"], name: "index_market_prices_on_recorded_at"
    t.index ["region"], name: "index_market_prices_on_region"
  end

  create_table "tips", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "title", null: false
    t.text "content", null: false
    t.string "category", default: "general", null: false
    t.string "season"
    t.string "crop_name"
    t.string "region"
    t.boolean "published", default: true
    t.integer "likes", default: 0
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["category"], name: "index_tips_on_category"
    t.index ["published"], name: "index_tips_on_published"
    t.index ["user_id"], name: "index_tips_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "name", null: false
    t.string "email", null: false
    t.string "password_digest", null: false
    t.string "role", default: "farmer", null: false
    t.string "phone"
    t.string "region"
    t.string "language", default: "en"
    t.boolean "verified", default: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["region"], name: "index_users_on_region"
  end

  add_foreign_key "crops", "farms"
  add_foreign_key "crops", "users"
  add_foreign_key "disease_reports", "crops"
  add_foreign_key "disease_reports", "users"
  add_foreign_key "farms", "users"
  add_foreign_key "tips", "users"
end
