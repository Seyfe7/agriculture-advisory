module Api
  module V1
    class DashboardController < ApplicationController
      before_action :authorize_request

      def index
        if current_user.farmer?
          render json: farmer_dashboard
        elsif current_user.advisor?
          render json: advisor_dashboard
        else
          render json: admin_dashboard
        end
      end

      private

      def farmer_dashboard
        farms    = current_user.farms
        crops    = current_user.crops
        reports  = current_user.disease_reports

        {
          role: 'farmer',
          summary: {
            total_farms:      farms.count,
            total_crops:      crops.count,
            active_crops:     crops.active.count,
            disease_reports:  reports.count,
            active_diseases:  reports.active.count,
            crops_overdue:    crops.select(&:overdue?).count,
          },
          farms:       farms.map { |f| { id: f.id, name: f.name, crops_count: f.crops.count } },
          active_crops: crops.active.includes(:farm).limit(6).map { |c|
            { id: c.id, name: c.name, status: c.status, health_score: c.health_score,
              farm: c.farm.name, days_to_harvest: c.days_to_harvest, overdue: c.overdue? }
          },
          recent_reports: reports.recent.limit(4).map { |r|
            { id: r.id, crop_name: r.crop_name, disease_name: r.disease_name,
              severity: r.severity, resolved: r.resolved, created_at: r.created_at }
          },
          market_highlights: MarketPrice.recent.limit(6).map { |p|
            { crop: p.crop_name, price: p.price, unit: p.unit,
              trend: p.trend, change: p.change_pct }
          }
        }
      end

      def advisor_dashboard
        {
          role: 'advisor',
          summary: {
            total_farmers:   User.where(role: 'farmer').count,
            total_reports:   DiseaseReport.count,
            pending_reports: DiseaseReport.where(status: 'pending').count,
            active_diseases: DiseaseReport.active.count,
            my_tips:         current_user.tips.count,
          },
          recent_reports: DiseaseReport.includes(:user, :crop).recent.limit(8).map { |r|
            { id: r.id, crop_name: r.crop_name, disease_name: r.disease_name,
              severity: r.severity, farmer: r.user.name, region: r.user.region,
              resolved: r.resolved, created_at: r.created_at }
          },
          my_tips: current_user.tips.recent.limit(5).map { |t|
            { id: t.id, title: t.title, category: t.category, likes: t.likes }
          }
        }
      end

      def admin_dashboard
        {
          role: 'admin',
          summary: {
            total_users:     User.count,
            total_farmers:   User.where(role: 'farmer').count,
            total_advisors:  User.where(role: 'advisor').count,
            total_farms:     Farm.count,
            total_crops:     Crop.count,
            disease_reports: DiseaseReport.count,
            market_entries:  MarketPrice.count,
          },
          recent_users: User.order(created_at: :desc).limit(5).map { |u|
            { id: u.id, name: u.name, role: u.role, region: u.region, created_at: u.created_at }
          }
        }
      end
    end
  end
end