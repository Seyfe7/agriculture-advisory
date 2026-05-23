class CreateMarketPrices < ActiveRecord::Migration[7.0]
  def change
    create_table :market_prices do |t|
      t.string  :crop_name,   null: false
      t.decimal :price,       precision: 10, scale: 2, null: false
      t.string  :unit,        null: false, default: 'kg'
      t.string  :market,      null: false
      t.string  :region
      t.string  :trend,       default: 'stable'
      t.decimal :change_pct,  precision: 5, scale: 2, default: 0
      t.date    :recorded_at, null: false
      t.text    :notes

      t.timestamps
    end
    add_index :market_prices, :crop_name
    add_index :market_prices, :recorded_at
    add_index :market_prices, :region
  end
end