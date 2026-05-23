class ApplicationController < ActionController::API
  before_action :set_cors_headers

  def set_cors_headers
    response.headers['Access-Control-Allow-Origin']  = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD'
    response.headers['Access-Control-Allow-Headers'] = 'Authorization, Content-Type, Accept'
  end

  def options
    head :ok
  end

  def encode_token(payload)
    JWT.encode(payload, JWT_SECRET, 'HS256')
  end

  def decode_token
    auth_header = request.headers['Authorization']
    return nil unless auth_header&.start_with?('Bearer ')
    token = auth_header.split(' ').last
    JWT.decode(token, JWT_SECRET, true, algorithm: 'HS256').first
  rescue JWT::DecodeError
    nil
  end

  def current_user
    @current_user ||= begin
      decoded = decode_token
      User.find_by(id: decoded&.dig('user_id'))
    end
  end

  def authorize_request
    render json: { error: 'Unauthorized' }, status: :unauthorized unless current_user
  end

  def admin_only
    authorize_request
    return if performed?
    render json: { error: 'Forbidden' }, status: :forbidden unless current_user&.admin?
  end

  def advisor_or_admin
    authorize_request
    return if performed?
    unless current_user&.advisor? || current_user&.admin?
      render json: { error: 'Forbidden' }, status: :forbidden
    end
  end

  def serialize_user(u)
    { id: u.id, name: u.name, email: u.email,
      role: u.role, phone: u.phone, region: u.region }
  end
end