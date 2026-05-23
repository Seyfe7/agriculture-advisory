module Api
  module V1
    class CropsController < ApplicationController
      before_action :authorize_request

      def index
        crops = current_user.admin? ?
          Crop.includes(:farm, :user).all :
          Crop.where(user: current_user).includes(:farm)

        crops = crops.where(status: params[:status]) if params[:status].present?
        crops = crops.order(created_at: :desc)

        render json: crops.map { |c| serialize(c) }
      end

      def show
        crop = find_crop
        render json: serialize(crop, detailed: true)
      end

      def create
        farm = current_user.farms.find(params[:farm_id])
        crop = Crop.new(crop_params.merge(user: current_user, farm: farm))
        if crop.save
          render json: serialize(crop), status: :created
        else
          render json: { errors: crop.errors.full_messages }, status: :unprocessable_entity
        end
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Farm not found' }, status: :not_found
      end

      def update
        crop = find_crop
        if crop.update(crop_params)
          render json: serialize(crop)
        else
          render json: { errors: crop.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        find_crop.destroy
        head :no_content
      end

      private

      def find_crop
        current_user.admin? ?
          Crop.find(params[:id]) :
          Crop.where(user: current_user).find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Crop not found' }, status: :not_found
      end

      def crop_params
        params.permit(:name, :variety, :status, :planted_at,
                      :expected_harvest, :area_hectares, :season, :notes)
      end

      def serialize(c, detailed: false)
        data = {
          id:               c.id,
          name:             c.name,
          variety:          c.variety,
          status:           c.status,
          planted_at:       c.planted_at,
          expected_harvest: c.expected_harvest,
          area_hectares:    c.area_hectares,
          season:           c.season,
          notes:            c.notes,
          health_score:     c.health_score,
          days_to_harvest:  c.days_to_harvest,
          overdue:          c.overdue?,
          farm: { id: c.farm.id, name: c.farm.name, location: c.farm.location },
        }
        if detailed
          data[:disease_reports] = c.disease_reports.recent.limit(5).map { |r|
            { id: r.id, disease_name: r.disease_name,
              severity: r.severity, resolved: r.resolved, created_at: r.created_at }
          }
        end
        data
      end
    end
  end
end