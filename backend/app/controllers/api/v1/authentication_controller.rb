module Api
  module V1
    class AuthenticationController < ApplicationController

      def login
        user = User.find_by(email: params[:email]&.downcase)
        if user&.authenticate(params[:password])
          token = encode_token({ user_id: user.id, exp: 24.hours.from_now.to_i })
          render json: { token: token, user: serialize_user(user) }, status: :ok
        else
          render json: { error: 'Invalid email or password' }, status: :unauthorized
        end
      end

      def signup
        user = User.new(
          name:     params[:name],
          email:    params[:email],
          password: params[:password],
          phone:    params[:phone],
          region:   params[:region],
          role:     params[:role] == 'advisor' ? 'advisor' : 'farmer'
        )
        if user.save
          token = encode_token({ user_id: user.id, exp: 24.hours.from_now.to_i })
          render json: { token: token, user: serialize_user(user) }, status: :created
        else
          render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def me
        authorize_request
        render json: serialize_user(current_user)
      end

    end
  end
end