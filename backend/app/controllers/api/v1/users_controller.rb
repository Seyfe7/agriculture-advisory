module Api
  module V1
    class UsersController < ApplicationController
      before_action :admin_only

      def index
        users = User.order(created_at: :desc)
        render json: users.map { |u| serialize_user(u).merge(
          farms_count:   u.farms.count,
          crops_count:   u.crops.count,
          reports_count: u.disease_reports.count
        )}
      end

      def show
        user = User.find(params[:id])
        render json: serialize_user(user)
      end

      def destroy
        User.find(params[:id]).destroy
        head :no_content
      end
    end
  end
end