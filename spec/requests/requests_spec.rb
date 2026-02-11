require 'rails_helper'

RSpec.describe 'Requests API', type: :request do
  let!(:employee) { create(:user, :employee_grade_1) }
  let!(:manager) { create(:user, :manager) }
  let!(:admin) { create(:user, :admin) }
  
  # Setup grade limits
  let!(:grade_limit_leave) { create(:grade_limit, :grade_1_leave) }
  let!(:grade_limit_expense) { create(:grade_limit, :grade_1_expense) }
  let!(:grade_limit_discount) { create(:grade_limit, :grade_1_discount) }
  
  describe 'POST /requests' do
    context 'when authenticated as employee' do
      let(:headers) { auth_headers_for(employee) }
      
      it 'creates a leave request successfully' do
        post '/requests', params: {
          request_type: 'leave',
          value: 2,
          reason: 'Family vacation',
          urgent: false
        }, headers: headers, as: :json
        
        expect(response).to have_http_status(:created)
        expect(json_response[:message]).to eq('Request created successfully')
        expect(json_response[:request]).to include(
          request_type: 'leave',
          value: '2.0',
          reason: 'Family vacation',
          urgent: false
        )
        expect(json_response[:request][:status]).to be_in(['approved', 'rejected', 'assigned'])
      end
      
      it 'creates an expense request successfully' do
        post '/requests', params: {
          request_type: 'expense',
          value: 5000,
          reason: 'Business travel',
          urgent: false
        }, headers: headers, as: :json
        
        expect(response).to have_http_status(:created)
        expect(json_response[:request]).to include(
          request_type: 'expense',
          value: '5000.0'
        )
      end
      
      it 'creates a discount request successfully' do
        post '/requests', params: {
          request_type: 'discount',
          value: 10,
          reason: 'Home loan discount',
          urgent: false
        }, headers: headers, as: :json
        
        expect(response).to have_http_status(:created)
        expect(json_response[:request]).to include(
          request_type: 'discount',
          value: '10.0'
        )
      end
    end
    
    context 'when unauthenticated' do
      it 'returns unauthorized error' do
        post '/requests', params: {
          request_type: 'leave',
          value: 2,
          reason: 'Test'
        }, as: :json
        
        expect(response).to have_http_status(:unauthorized)
      end
    end
    
    context 'with invalid token' do
      it 'returns unauthorized error' do
        post '/requests', params: {
          request_type: 'leave',
          value: 2,
          reason: 'Test'
        }, headers: {
          'Authorization' => 'Bearer invalid_token',
          'Content-Type' => 'application/json'
        }, as: :json
        
        expect(response).to have_http_status(:unauthorized)
      end
    end
    
    context 'when authenticated as manager' do
      let(:headers) { auth_headers_for(manager) }
      
      it 'returns forbidden error' do
        post '/requests', params: {
          request_type: 'leave',
          value: 2,
          reason: 'Test'
        }, headers: headers, as: :json
        
        expect(response).to have_http_status(:forbidden)
      end
    end
    
    context 'when authenticated as admin' do
      let(:headers) { auth_headers_for(admin) }
      
      it 'returns forbidden error' do
        post '/requests', params: {
          request_type: 'leave',
          value: 2,
          reason: 'Test'
        }, headers: headers, as: :json
        
        expect(response).to have_http_status(:forbidden)
      end
    end
  end
  
  describe 'GET /requests/my' do
    let!(:employee1) { create(:user, :employee_grade_1) }
    let!(:employee2) { create(:user, :employee_grade_2) }
    let!(:request1) { create(:request, user: employee1, request_type: :leave, value: 2) }
    let!(:request2) { create(:request, user: employee1, request_type: :expense, value: 3000, status: :assigned) }
    let!(:request3) { create(:request, user: employee2, request_type: :leave, value: 3) }
    
    context 'when authenticated' do
      let(:headers) { auth_headers_for(employee1) }
      
      it 'returns only the current user\'s requests' do
        get '/requests/my', headers: headers
        
        expect(response).to have_http_status(:ok)
        expect(json_response[:requests].length).to eq(2)
        
        request_ids = json_response[:requests].map { |r| r[:id] }
        expect(request_ids).to include(request1.id, request2.id)
        expect(request_ids).not_to include(request3.id)
      end
      
      it 'returns requests ordered by created_at desc' do
        get '/requests/my', headers: headers
        
        expect(response).to have_http_status(:ok)
        
        # Most recent first
        expect(json_response[:requests].first[:id]).to eq(request2.id)
        expect(json_response[:requests].last[:id]).to eq(request1.id)
      end
      
      it 'returns empty array when user has no requests' do
        new_employee = create(:user, :employee_grade_1)
        headers = auth_headers_for(new_employee)
        
        get '/requests/my', headers: headers
        
        expect(response).to have_http_status(:ok)
        expect(json_response[:requests]).to eq([])
      end
    end
    
    context 'when unauthenticated' do
      it 'returns unauthorized error' do
        get '/requests/my'
        
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
