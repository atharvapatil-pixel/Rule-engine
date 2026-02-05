class RuleEngineService
  attr_reader :request

  def initialize(request)
    @request = request
  end

  def evaluate
    # Check annual limit first - auto-reject if exceeded
    return :auto_rejected if annual_limit_exceeded?

    # Check monthly limit - assign to approver if exceeded
    return :assign_to_approver if monthly_limit_exceeded?

    # Check request-specific rules
    return :assign_to_approver if request_specific_rules_triggered?

    # If all checks pass, auto-approve
    :auto_approved
  end

  private

  def annual_limit_exceeded?
    return false unless request.user.employee?

    annual_limit = GradeLimit.limit_for(request.user.grade, request.request_type)
    current_usage = Usage.annual_usage(request.user, request.request_type)
    
    (current_usage + request.value) > annual_limit
  end

  def monthly_limit_exceeded?
    return false unless request.user.employee?

    monthly_limit = GradeLimit.monthly_limit_for(request.user.grade, request.request_type)
    current_month_usage = Usage.monthly_usage(request.user, request.request_type)
    
    (current_month_usage + request.value) > monthly_limit
  end

  def request_specific_rules_triggered?
    # Get active rules for this request type
    rules = Rule.active.for_request_type(request.request_type.to_sym)

    rules.each do |rule|
      case rule.rule_name
      when 'urgent_leave'
        return true if request.leave? && request.urgent?
      when 'consecutive_leave'
        threshold = rule.threshold_value || 2
        return true if request.leave? && request.value > threshold
      when 'expense_without_proof'
        return true if request.expense? && !request.proof.attached?
      end
    end

    false
  end
end
