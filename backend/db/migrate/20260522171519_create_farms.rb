class CreateFarms < ActiveRecord::Migration[7.0]
  def change
    create_table :farms do |t|
      t.references :user,       null: false, foreign_key: true
      t.string     :name,       null: false
      t.string     :location,   null: false
      t.string     :region
      t.decimal    :size_hectares, precision: 10, scale: 2
      t.string     :soil_type
      t.string     :water_source
      t.text       :description
      t.decimal    :latitude,   precision: 10, scale: 6
      t.decimal    :longitude,  precision: 10, scale: 6

      t.timestamps
    end
  end
end