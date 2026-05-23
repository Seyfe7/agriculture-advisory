class CreateDiseaseReports < ActiveRecord::Migration[7.0]
  def change
    create_table :disease_reports do |t|
      t.references :user,       null: false, foreign_key: true
      t.references :crop,       null: false, foreign_key: true
      t.string     :crop_name,  null: false
      t.string     :disease_name
      t.string     :severity,   default: 'unknown'
      t.text       :symptoms
      t.text       :ai_diagnosis
      t.text       :treatment
      t.string     :image_url
      t.string     :image_data
      t.string     :status,     default: 'pending'
      t.boolean    :resolved,   default: false

      t.timestamps
    end
    add_index :disease_reports, :status
    add_index :disease_reports, :resolved
  end
end