module Api
  module V1
    class MarketPricesController < ApplicationController
      before_action :authorize_request

      def index
        prices = MarketPrice.all
        prices = prices.by_crop(params[:crop])     if params[:crop].present?
        prices = prices.by_region(params[:region]) if params[:region].present?
        prices = prices.recent.limit(100)

        render json: {
          prices:   prices.map { |p| serialize(p) },
          crops:    MarketPrice::CROPS,
          summary:  price_summary(prices)
        }
      end

      def trends
        crop   = params[:crop] || 'Maize'
        prices = MarketPrice.where(crop_name: crop)
                            .order(recorded_at: :asc)
                            .last(30)

        render json: {
          crop:   crop,
          prices: prices.map { |p| { date: p.recorded_at, price: p.price, market: p.market } },
          latest: prices.last ? serialize(prices.last) : nil
        }
      end

      def create
        advisor_or_admin
        return if performed?

        price = MarketPrice.new(price_params)
        if price.save
          render json: serialize(price), status: :created
        else
          render json: { errors: price.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        advisor_or_admin
        return if performed?

        price = MarketPrice.find(params[:id])
        if price.update(price_params)
          render json: serialize(price)
        else
          render json: { errors: price.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        admin_only
        return if performed?
        MarketPrice.find(params[:id]).destroy
        head :no_content
      end

      private

      def price_params
        params.permit(:crop_name, :price, :unit, :market,
                      :region, :trend, :change_pct, :recorded_at, :notes)
      end

      def price_summary(prices)
        return {} if prices.empty?
        grouped = prices.group_by(&:crop_name)
        grouped.map do |crop, crop_prices|
          latest = crop_prices.first
          {
            crop:   crop,
            price:  latest.price,
            unit:   latest.unit,
            trend:  latest.trend,
            change: latest.change_pct,
            market: latest.market
          }
        end
      end

      def serialize(p)
        {
          id:          p.id,
          crop_name:   p.crop_name,
          price:       p.price,
          unit:        p.unit,
          market:      p.market,
          region:      p.region,
          trend:       p.trend,
          change_pct:  p.change_pct,
          recorded_at: p.recorded_at,
          notes:       p.notes
        }
      end
    end
  end
end