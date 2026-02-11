require 'rails_helper'

RSpec.describe ApplicationController, type: :controller do
  controller do
    def index
      render json: { message: 'test' }
    end
  end
  
  describe 'authentication' do
    let(:user) { create(:user, :employee_grade_1) }
    
    it 'sets current_user when valid token is provided' do
      token = JsonWebToken.encode(user_id: user.id)
      request.headers['Authorization'] = "Bearer #{token}"
      
      get :index
      expect(controller.current_user).to eq(user)
    end
    
    it 'returns unauthorized when no token is provided' do
      get :index
      expect(response).to have_http_status(:unauthorized)
    end
    
    it 'returns unauthorized when invalid token is provided' do
      request.headers['Authorization'] = 'Bearer invalid_token'
      get :index
      expect(response).to have_http_status(:unauthorized)
    end
  end
  
  describe 'authorization' do
    let(:employee) { create(:user, :employee_grade_1) }
    let(:manager) { create(:user, :manager) }
    
    before do
      allow(controller).to receive(:current_user).and_return(employee)
    end
    
    it 'allows employee access' do
      expect { controller.send(:authorize_employee!) }.not_to raise_error
    end
    
    it 'denies non-employee access to employee-only actions' do
      allow(controller).to receive(:current_user).and_return(manager)
      expect { controller.send(:authorize_employee!) }.to raise_error(StandardError)
    end
  end
end
