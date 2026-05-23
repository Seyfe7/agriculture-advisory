class MarketPrice < ApplicationRecord
  validates :crop_name,   presence: true
  validates :price,       numericality: { greater_than: 0 }
  validates :market,      presence: true
  validates :recorded_at, presence: true

  TRENDS = %w[rising falling stable].freeze
  CROPS  = %w[Maize Wheat Rice Tomato Potato Onion Bean Coffee Tea Sorghum Barley Cassava].freeze

  scope :recent,     -> { order(recorded_at: :desc) }
  scope :by_crop,    ->(c) { where(crop_name: c) if c.present? }
  scope :by_region,  ->(r) { where(region: r)    if r.present? }
  scope :this_week,  -> { where('recorded_at >= ?', 1.week.ago) }
  scope :this_month, -> { where('recorded_at >= ?', 1.month.ago) }
end