class Admin::ReportsController < ApplicationController
  before_action :authorize_admin!

  def summary
    total_requests = Request.count
    approved = Request.where(status: :approved).count
    rejected = Request.where(status: :rejected).count
    assigned = Request.where(status: :assigned).count

    by_type = {
      leave: Request.where(request_type: :leave).count,
      expense: Request.where(request_type: :expense).count,
      discount: Request.where(request_type: :discount).count
    }

    # Rule hit statistics from audit logs
    rule_hits = {
      auto_approved: AuditLog.where(action: 'auto_approved').count,
      auto_rejected: AuditLog.where(action: 'auto_rejected').count,
      assigned_for_approval: AuditLog.where(action: 'assigned_for_approval').count
    }

    render json: {
      total_requests: total_requests,
      approved: approved,
      rejected: rejected,
      assigned: assigned,
      by_type: by_type,
      rule_hits: rule_hits
    }, status: :ok
  end
end
