class Admin::RulesController < ApplicationController
  before_action :authorize_admin!

  def index
    @rules = Rule.all.order(:request_type, :rule_name)
    
    render json: {
      rules: @rules.map { |rule| rule_json(rule) }
    }, status: :ok
  end

  def update
    @rule = Rule.find(params[:id])
    old_values = @rule.attributes.slice('threshold_value', 'is_active')

    # Only allow updating threshold_value and is_active
    if @rule.update(rule_params)
      new_values = @rule.attributes.slice('threshold_value', 'is_active')
      
      # Audit log
      AuditLog.log(@rule, 'rule_updated', old_values, new_values, current_user)

      render json: {
        message: 'Rule updated successfully',
        rule: rule_json(@rule)
      }, status: :ok
    else
      render json: { errors: @rule.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def rule_params
    params.permit(:threshold_value, :is_active)
  end

  def rule_json(rule)
    {
      id: rule.id,
      rule_name: rule.rule_name,
      request_type: rule.request_type,
      threshold_value: rule.threshold_value,
      description: rule.description,
      is_active: rule.is_active,
      created_at: rule.created_at,
      updated_at: rule.updated_at
    }
  end
end
