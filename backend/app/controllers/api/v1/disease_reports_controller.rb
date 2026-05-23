module Api
  module V1
    class DiseaseReportsController < ApplicationController
      before_action :authorize_request
      before_action :set_report, only: [:show, :destroy]

      def index
        reports = current_user.admin? || current_user.advisor? ?
          DiseaseReport.includes(:user, :crop).recent :
          DiseaseReport.where(user: current_user).includes(:crop).recent

        render json: reports.map { |r| serialize(r) }
      end

      def show
        render json: serialize(@report)
      end

      def create
        crop = Crop.find(params[:crop_id])

        diagnosis = DiseaseReport.diagnose(
          params[:crop_name] || crop.name,
          params[:symptoms]  || ''
        )

        report = DiseaseReport.new(
          user:         current_user,
          crop:         crop,
          crop_name:    params[:crop_name] || crop.name,
          symptoms:     params[:symptoms],
          image_data:   params[:image_data],
          severity:     diagnosis[:severity],
          disease_name: diagnosis[:disease],
          ai_diagnosis: diagnosis[:diagnosis],
          treatment:    diagnosis[:treatment],
          status:       'diagnosed'
        )

        if report.save
          crop.update(health_score: health_score_from_severity(diagnosis[:severity]))
          render json: serialize(report), status: :created
        else
          render json: { errors: report.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @report.destroy
        head :no_content
      end

      private

      def set_report
        @report = current_user.admin? || current_user.advisor? ?
          DiseaseReport.find(params[:id]) :
          DiseaseReport.where(user: current_user).find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Report not found' }, status: :not_found
      end

      def health_score_from_severity(severity)
        case severity
        when 'critical' then 20
        when 'high'     then 40
        when 'medium'   then 60
        when 'low'      then 80
        else                 70
        end
      end

      def serialize(r)
        {
          id:           r.id,
          crop_name:    r.crop_name,
          disease_name: r.disease_name,
          severity:     r.severity,
          symptoms:     r.symptoms,
          ai_diagnosis: r.ai_diagnosis,
          treatment:    r.treatment,
          image_data:   r.image_data,
          status:       r.status,
          resolved:     r.resolved,
          created_at:   r.created_at,
          crop: r.crop ? { id: r.crop.id, name: r.crop.name, variety: r.crop.variety } : nil,
          farmer: current_user.admin? || current_user.advisor? ? {
            id: r.user.id, name: r.user.name, region: r.user.region
          } : nil
        }
      end
    end
  end
end