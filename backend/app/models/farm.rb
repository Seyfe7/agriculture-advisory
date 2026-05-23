class Farm < ApplicationRecord
  belongs_to :user
  has_many   :crops, dependent: :destroy

  validates :name,     presence: true
  validates :location, presence: true

  SOIL_TYPES    = %w[clay loam sandy silt peat chalk].freeze
  WATER_SOURCES = %w[rain irrigation river well dam].freeze
end