class RequestProcessorService
  attr_reader :user, :params

  def initialize(user, params)
    @user = user
    @params = params
  end

  def process
    # Create the request
    request = user.requests.build(request_params)
    
    # Attach proof if provided (for expense requests)
    request.proof.attach(params[:proof]) if params[:proof].present?

    # Evaluate using rule engine
    decision = RuleEngineService.new(request).evaluate

    case decision
    when :auto_approved
      request.status = :approved
      request.decision_reason = "Auto-approved: Within limits and meets all criteria"
      request.save!
      
      # Track usage
      Usage.track(user, request.request_type, request.value)
      
      # Audit log
      AuditLog.log(request, 'auto_approved', nil, request.attributes, user)

    when :auto_rejected
      request.status = :rejected
      request.decision_reason = "Auto-rejected: Annual limit exceeded"
      request.save!
      
      # Audit log
      AuditLog.log(request, 'auto_rejected', nil, request.attributes, user)

    when :assign_to_approver
      request.status = :assigned
      assign_to_manager_or_admin(request)
      request.save!
      
      # Audit log
      AuditLog.log(request, 'assigned_for_approval', nil, request.attributes, user)
    end

    request
  end

  private

  def request_params
    params.permit(:request_type, :value, :reason, :urgent)
  end

  def assign_to_manager_or_admin(request)
    # Check if user has a manager and manager is active
    if user.manager&.is_active?
      request.assigned_to = user.manager.id
      request.decision_reason = "Assigned to manager for approval"
    else
      # Escalate to admin
      admin = User.find_by(role: :admin, is_active: true)
      request.assigned_to = admin&.id
      request.decision_reason = "Escalated to admin (manager unavailable)"
    end
  end
end
