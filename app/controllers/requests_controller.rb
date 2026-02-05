class RequestsController < ApplicationController
  before_action :authorize_employee!, only: [:create]

  def create
    service = RequestProcessorService.new(current_user, request_params)
    @request = service.process

    if @request.persisted?
      render json: {
        message: 'Request created successfully',
        request: request_json(@request)
      }, status: :created
    else
      render json: { errors: @request.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def my
    @requests = current_user.requests.order(created_at: :desc)
    render json: {
      requests: @requests.map { |req| request_json(req) }
    }, status: :ok
  end

  private

  def request_params
    params.permit(:request_type, :value, :reason, :urgent, :proof)
  end

  def request_json(req)
    {
      id: req.id,
      request_type: req.request_type,
      value: req.value,
      reason: req.reason,
      urgent: req.urgent,
      status: req.status,
      decision_reason: req.decision_reason,
      assigned_to: req.assigned_to,
      proof_url: req.proof.attached? ? url_for(req.proof) : nil,
      created_at: req.created_at,
      updated_at: req.updated_at
    }
  end
end
