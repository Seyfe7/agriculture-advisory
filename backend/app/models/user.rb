class User < ApplicationRecord
  has_secure_password

  has_many :farms,           dependent: :destroy
  has_many :crops,           dependent: :destroy
  has_many :disease_reports, dependent: :destroy
  has_many :tips,            dependent: :destroy

  ROLES = %w[farmer advisor admin].freeze

  validates :name,  presence: true
  validates :email, presence: true,
                    uniqueness: { case_sensitive: false },
                    format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :role,  inclusion: { in: ROLES }
  validates :password, length: { minimum: 6 },
                       if: -> { new_record? || password.present? }

  before_save { self.email = email.downcase }

  def farmer?  = role == 'farmer'
  def advisor? = role == 'advisor'
  def admin?   = role == 'admin'
end