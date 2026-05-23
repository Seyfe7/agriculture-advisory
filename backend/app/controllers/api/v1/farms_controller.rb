module Api
  module V1
    class FarmsController < ApplicationController
      before_action :authorize_request

      def index
        farms = current_user.admin? ?
          Farm.includes(:user, :crops).all :
          Farm.where(user: current_user).includes(:crops)
        render json: farms.map { |f| serialize(f) }
      end

      def show
        farm = current_user.admin? ?
          Farm.includes(:crops).find(params[:id]) :
          Farm.where(user: current_user).includes(:crops).find(params[:id])
        render json: serialize(farm, detailed: true)
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Farm not found' }, status: :not_found
      end

      def create
        farm = current_user.farms.build(farm_params)
        if farm.save
          render json: serialize(farm), status: :created
        else
          render json: { errors: farm.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        farm = current_user.farms.find(params[:id])
        if farm.update(farm_params)
          render json: serialize(farm)
        else
          render json: { errors: farm.errors.full_messages }, status: :unprocessable_entity
        end
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Farm not found' }, status: :not_found
      end

      private

      def farm_params
        params.permit(:name, :location, :region, :size_hectares,
                      :soil_type, :water_source, :description,
                      :latitude, :longitude)
      end

      def serialize(f, detailed: false)
        data = {
          id:             f.id,
          name:           f.name,
          location:       f.location,
          region:         f.region,
          size_hectares:  f.size_hectares,
          soil_type:      f.soil_type,
          water_source:   f.water_source,
          description:    f.description,
          crops_count:    f.crops.count,
          active_crops:   f.crops.active.count,
          created_at:     f.created_at,
        }
        if detailed
          data[:crops] = f.crops.map { |c|
            { id: c.id, name: c.name, status: c.status,
              health_score: c.health_score, planted_at: c.planted_at,
              expected_harvest: c.expected_harvest }
          }
        end
        data
      end
    end
  end
end