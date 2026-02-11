require 'rails_helper'

RSpec.describe RegistrationsController, type: :request do
  describe 'POST /register' do
    let(:valid_params) do
      {
        user: {
          name: 'New Employee',
          username: 'newemployee',
          password: 'password123',
          password_confirmation: 'password123',
          grade: 1,
          manager_id: nil
        }
      }
    end

    context 'with valid parameters' do
      it 'creates a new employee user' do
        expect {
          post '/register', params: valid_params
        }.to change { User.count }.by(1)
        
        expect(response).to have_http_status(:created)
      end

      it 'returns access token and user details' do
        post '/register', params: valid_params
        
        json = JSON.parse(response.body, symbolize_names: true)
        expect(json[:message]).to eq('Registration successful')
        expect(json[:access_token]).to be_present
        expect(json[:user][:name]).to eq('New Employee')
        expect(json[:user][:username]).to eq('newemployee')
        expect(json[:user][:role]).to eq('employee')
        expect(json[:user][:grade]).to eq(1)
      end

      it 'automatically sets role to employee' do
        post '/register', params: valid_params
        
        user = User.last
        expect(user.role).to eq('employee')
      end

      it 'allows setting a manager' do
        manager = create(:user, :manager)
        params = valid_params.deep_merge(user: { manager_id: manager.id })
        
        post '/register', params: params
        
        user = User.last
        expect(user.manager_id).to eq(manager.id)
      end
    end

    context 'with invalid parameters' do
      it 'returns errors when username is missing' do
        params = valid_params.deep_merge(user: { username: '' })
        
        post '/register', params: params
        
        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body, symbolize_names: true)
        expect(json[:errors]).to include("Username can't be blank")
      end

      it 'returns errors when username already exists' do
        create(:user, username: 'newemployee')
        
        post '/register', params: valid_params
        
        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body, symbolize_names: true)
        expect(json[:errors]).to include('Username has already been taken')
      end

      it 'returns errors when password is missing' do
        params = valid_params.deep_merge(user: { password: '', password_confirmation: '' })
        
        post '/register', params: params
        
        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body, symbolize_names: true)
        expect(json[:errors]).to include("Password can't be blank")
      end

      it 'returns errors when passwords do not match' do
        params = valid_params.deep_merge(user: { password_confirmation: 'different' })
        
        post '/register', params: params
        
        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body, symbolize_names: true)
        expect(json[:errors]).to include("Password confirmation doesn't match Password")
      end

      it 'returns errors when grade is missing for employee' do
        params = valid_params.deep_merge(user: { grade: nil })
        
        post '/register', params: params
        
        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body, symbolize_names: true)
        expect(json[:errors]).to include("Grade can't be blank")
      end

      it 'returns errors when grade is invalid' do
        params = valid_params.deep_merge(user: { grade: 5 })
        
        post '/register', params: params
        
        expect(response).to have_http_status(:unprocessable_entity)
        json = JSON.parse(response.body, symbolize_names: true)
        expect(json[:errors]).to include('Grade is not included in the list')
      end
    end

    context 'security' do
      it 'forces role to employee even if admin role is provided' do
        params = valid_params.deep_merge(user: { role: 'admin' })
        
        post '/register', params: params
        
        user = User.last
        expect(user.role).to eq('employee')
      end

      it 'does not require authentication' do
        post '/register', params: valid_params
        
        expect(response).not_to have_http_status(:unauthorized)
      end
    end
  end
end
