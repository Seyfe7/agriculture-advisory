class Crop < ApplicationRecord
  belongs_to :farm
  belongs_to :user
  has_many   :disease_reports, dependent: :destroy

  STATUSES = %w[planted growing flowering harvesting harvested failed].freeze
  SEASONS  = %w[spring summer autumn winter year_round].freeze

  validates :name,   presence: true
  validates :status, inclusion: { in: STATUSES }

  scope :active,    -> { where(status: %w[planted growing flowering harvesting]) }
  scope :by_season, ->(s) { where(season: s) if s.present? }

  def days_to_harvest
    return nil unless expected_harvest
    (expected_harvest - Date.today).to_i
  end

  def overdue?
    expected_harvest && expected_harvest < Date.today && !%w[harvested failed].include?(status)
  end
end