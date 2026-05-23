class Tip < ApplicationRecord
  belongs_to :user

  CATEGORIES = %w[planting irrigation fertilizer pest_control harvest storage general].freeze
  SEASONS    = %w[spring summer autumn winter year_round].freeze

  validates :title,    presence: true
  validates :content,  presence: true
  validates :category, inclusion: { in: CATEGORIES }

  scope :published, -> { where(published: true) }
  scope :recent,    -> { order(created_at: :desc) }
  scope :by_cat,    ->(c) { where(category: c) if c.present? }
  scope :by_crop,   ->(c) { where(crop_name: c) if c.present? }
end