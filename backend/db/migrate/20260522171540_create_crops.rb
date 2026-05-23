class CreateCrops < ActiveRecord::Migration[7.0]
  def change
    create_table :crops do |t|
      t.references :farm,       null: false, foreign_key: true
      t.references :user,       null: false, foreign_key: true
      t.string     :name,       null: false
      t.string     :variety
      t.string     :status,     null: false, default: 'planted'
      t.date       :planted_at
      t.date       :expected_harvest
      t.decimal    :area_hectares, precision: 8, scale: 2
      t.string     :season
      t.text       :notes
      t.integer    :health_score, default: 100

      t.timestamps
    end
    add_index :crops, :status
    add_index :crops, :name
  end
end