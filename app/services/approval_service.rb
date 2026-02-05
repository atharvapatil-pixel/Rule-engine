class ApprovalService
  attr_reader :request, :approver, :action, :reason

  def initialize(request, approver, action, reason)
    @request = request
    @approver = approver
    @action = action
    @reason = reason
  end

  def process
    return { success: false, error: 'Request not assigned for approval' } unless request.assigned?

    # Create approval record
    approval = request.build_approval(
      approver: approver,
      action: action,
      reason: reason
    )

    # Update request status
    old_status = request.status
    request.status = action == 'approved' ? :approved : :rejected
    request.decision_reason = reason

    ActiveRecord::Base.transaction do
      approval.save!
      request.save!

      # If approved, track usage
      if action == 'approved'
        Usage.track(request.user, request.request_type, request.value)
        
        # If approver is a manager and this is a leave request, deactivate manager
        if approver.manager? && request.leave? && request.user == approver
          approver.update!(is_active: false)
          AuditLog.log(approver, 'deactivated_on_leave', { is_active: true }, { is_active: false }, approver)
        end
      end

      # Audit log
      AuditLog.log(
        request,
        "#{action}_by_#{approver.role}",
        { status: old_status },
        { status: request.status, decision_reason: reason },
        approver
      )
    end

    { success: true, request: request, approval: approval }
  rescue ActiveRecord::RecordInvalid => e
    { success: false, error: e.message }
  end
end
