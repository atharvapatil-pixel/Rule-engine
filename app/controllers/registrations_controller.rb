class RegistrationsController < ApplicationController
  skip_before_action :authenticate_request!, only: [:create]

  # POST /register
  def create
    user = User.new(registration_params)
    user.role = :employee # Force role to employee for registration
    
    if user.save
      # Create JWT token for the newly registered user
      token = JsonWebToken.encode(user_id: user.id)
      
      render json: {
        message: 'Registration successful',
        access_token: token,
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          role: user.role,
          grade: user.grade
        }
      }, status: :created
    else
      render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def registration_params
    params.require(:user).permit(:name, :username, :password, :password_confirmation, :grade, :manager_id)
  end
end
