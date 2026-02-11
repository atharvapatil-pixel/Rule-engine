require 'rails_helper'

RSpec.describe 'Auth API', type: :request do
  describe 'POST /auth/login' do
    let!(:user) { create(:user, username: 'testuser', password: 'password123') }
    
    context 'with valid credentials' do
      it 'returns access token and user data' do
        post '/auth/login', params: {
          username: 'testuser',
          password: 'password123'
        }, as: :json
        
        expect(response).to have_http_status(:ok)
        expect(json_response).to have_key(:access_token)
        expect(json_response[:access_token]).to be_present
        
        expect(json_response[:user]).to include(
          id: user.id,
          name: user.name,
          username: 'testuser',
          role: 'employee',
          grade: 1
        )
      end
    end
    
    context 'with invalid username' do
      it 'returns unauthorized error' do
        post '/auth/login', params: {
          username: 'nonexistent',
          password: 'password123'
        }, as: :json
        
        expect(response).to have_http_status(:unauthorized)
        expect(json_response[:error]).to eq('Invalid username or password')
      end
    end
    
    context 'with invalid password' do
      it 'returns unauthorized error' do
        post '/auth/login', params: {
          username: 'testuser',
          password: 'wrongpassword'
        }, as: :json
        
        expect(response).to have_http_status(:unauthorized)
        expect(json_response[:error]).to eq('Invalid username or password')
      end
    end
    
    context 'with missing credentials' do
      it 'returns unauthorized error when username is missing' do
        post '/auth/login', params: {
          password: 'password123'
        }, as: :json
        
        expect(response).to have_http_status(:unauthorized)
        expect(json_response[:error]).to eq('Invalid username or password')
      end
      
      it 'returns unauthorized error when password is missing' do
        post '/auth/login', params: {
          username: 'testuser'
        }, as: :json
        
        expect(response).to have_http_status(:unauthorized)
        expect(json_response[:error]).to eq('Invalid username or password')
      end
    end
  end
end
