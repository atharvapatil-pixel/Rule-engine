module Authenticable
  extend ActiveSupport::Concern

  included do
    before_action :authenticate_request!
    attr_reader :current_user
  end

  private

  def authenticate_request!
    header = request.headers['Authorization']
    token = header.split(' ').last if header

    if token
      decoded = JsonWebToken.decode(token)
      if decoded
        @current_user = User.find_by(id: decoded[:user_id])
        return if @current_user
      end
    end

    render json: { error: 'Unauthorized' }, status: :unauthorized
  end

  def authorize_admin!
    unless current_user&.admin?
      render json: { error: 'Forbidden: Admin access required' }, status: :forbidden
    end
  end

  def authorize_manager!
    unless current_user&.admin? || current_user&.manager?
      render json: { error: 'Forbidden: Manager or Admin access required' }, status: :forbidden
    end
  end

  def authorize_employee!
    unless current_user&.employee?
      render json: { error: 'Forbidden: Employee access required' }, status: :forbidden
    end
  end
end
