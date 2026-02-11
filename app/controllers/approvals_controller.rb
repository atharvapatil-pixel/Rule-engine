class ApprovalsController < ApplicationController
  before_action :authorize_manager!

  def assigned
    @requests = Request.for_approver(current_user.id).order(created_at: :desc)
    
    render json: {
      requests: @requests.map { |req| request_with_user_json(req) }
    }, status: :ok
  end

  def decision
    @request = Request.find(params[:id])

    # Check authorization
    unless current_user.admin? || @request.assigned_to == current_user.id
      return render json: { error: 'Forbidden: You cannot approve this request' }, status: :forbidden
    end

    service = ApprovalService.new(@request, current_user, params[:decision_action], params[:reason])
    result = service.process

    if result[:success]
      render json: {
        message: "Request #{params[:decision_action]} successfully",
        request: request_with_user_json(result[:request])
      }, status: :ok
    else
      render json: { error: result[:error] }, status: :unprocessable_entity
    end
  end

  private

  def request_with_user_json(req)
    {
      id: req.id,
      user: {
        id: req.user.id,
        name: req.user.name,
        grade: req.user.grade
      },
      request_type: req.request_type,
      value: req.value,
      reason: req.reason,
      urgent: req.urgent,
      status: req.status,
      decision_reason: req.decision_reason,
      proof_url: req.proof.attached? ? url_for(req.proof) : nil,
      created_at: req.created_at
    }
  end
end
