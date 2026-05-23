module Api
  module V1
    class TipsController < ApplicationController
      before_action :authorize_request

      def index
        tips = Tip.published
        tips = tips.by_cat(params[:category])  if params[:category].present?
        tips = tips.by_crop(params[:crop])     if params[:crop].present?
        tips = tips.where(region: params[:region]) if params[:region].present?
        tips = tips.where(season: params[:season]) if params[:season].present?
        tips = tips.recent.limit(50)
        render json: tips.map { |t| serialize(t) }
      end

      def show
        tip = Tip.find(params[:id])
        render json: serialize(tip)
      end

      def create
        advisor_or_admin
        return if performed?

        tip = current_user.tips.build(tip_params)
        if tip.save
          render json: serialize(tip), status: :created
        else
          render json: { errors: tip.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        advisor_or_admin
        return if performed?

        tip = current_user.tips.find(params[:id])
        if tip.update(tip_params)
          render json: serialize(tip)
        else
          render json: { errors: tip.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        tip = current_user.admin? ?
          Tip.find(params[:id]) :
          current_user.tips.find(params[:id])
        tip.destroy
        head :no_content
      end

      private

      def tip_params
        params.permit(:title, :content, :category, :season,
                      :crop_name, :region, :published)
      end

      def serialize(t)
        {
          id:        t.id,
          title:     t.title,
          content:   t.content,
          category:  t.category,
          season:    t.season,
          crop_name: t.crop_name,
          region:    t.region,
          published: t.published,
          likes:     t.likes,
          author: { id: t.user.id, name: t.user.name, role: t.user.role },
          created_at: t.created_at
        }
      end
    end
  end
end