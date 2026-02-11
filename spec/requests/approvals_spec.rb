require 'rails_helper'

RSpec.describe 'Approvals API', type: :request do
  let!(:employee) { create(:user, :employee_grade_1, :with_manager) }
  let!(:manager) { employee.manager }
  let!(:admin) { create(:user, :admin) }
  let!(:assigned_request) { create(:request, :assigned, user: employee, assigned_to_user: manager) }
  
  describe 'GET /approvals/assigned' do
    context 'when authenticated as manager' do
      let(:headers) { auth_headers_for(manager) }
      
      it 'returns requests assigned to the manager' do
        get '/approvals/assigned', headers: headers
        
        expect(response).to have_http_status(:ok)
        expect(json_response[:requests]).to be_an(Array)
        expect(json_response[:requests].length).to eq(1)
        expect(json_response[:requests].first[:id]).to eq(assigned_request.id)
      end
      
      it 'returns requests ordered by created_at desc' do
        older_request = create(:request, :assigned, user: employee, assigned_to_user: manager, created_at: 1.day.ago)
        
        get '/approvals/assigned', headers: headers
        
        expect(response).to have_http_status(:ok)
        expect(json_response[:requests].first[:id]).to eq(assigned_request.id)
        expect(json_response[:requests].last[:id]).to eq(older_request.id)
      end
    end
    
    context 'when authenticated as admin' do
      let(:headers) { auth_headers_for(admin) }
      
      it 'returns empty array when no requests assigned' do
        get '/approvals/assigned', headers: headers
        
        expect(response).to have_http_status(:ok)
        expect(json_response[:requests]).to eq([])
      end
    end
    
    context 'when authenticated as employee' do
      let(:headers) { auth_headers_for(employee) }
      
      it 'returns forbidden error' do
        get '/approvals/assigned', headers: headers
        
        expect(response).to have_http_status(:forbidden)
      end
    end
    
    context 'when unauthenticated' do
      it 'returns unauthorized error' do
        get '/approvals/assigned'
        
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
  
  describe 'POST /approvals/:id/decision' do
    context 'when authenticated as assigned manager' do
      let(:headers) { auth_headers_for(manager) }
      
      it 'approves the request successfully' do
        post "/approvals/#{assigned_request.id}/decision", params: {
          decision_action: 'approved',
          reason: 'Looks good'
        }, headers: headers, as: :json
        
        expect(response).to have_http_status(:ok)
        expect(json_response[:message]).to include('approved successfully')
        
        assigned_request.reload
        expect(assigned_request.status).to eq('approved')
        expect(assigned_request.decision_reason).to eq('Looks good')
      end
      
      it 'rejects the request successfully' do
        post "/approvals/#{assigned_request.id}/decision", params: {
          decision_action: 'rejected',
          reason: 'Not enough justification'
        }, headers: headers, as: :json
        
        expect(response).to have_http_status(:ok)
        expect(json_response[:message]).to include('rejected successfully')
        
        assigned_request.reload
        expect(assigned_request.status).to eq('rejected')
      end
      
      it 'creates an approval record' do
        expect {
          post "/approvals/#{assigned_request.id}/decision", params: {
            decision_action: 'approved',
            reason: 'Approved'
          }, headers: headers, as: :json
        }.to change { Approval.count }.by(1)
        
        approval = Approval.last
        expect(approval.approver).to eq(manager)
        expect(approval.action).to eq('approved')
      end
    end
    
    context 'when authenticated as admin' do
      let(:headers) { auth_headers_for(admin) }
      
      it 'can approve any request' do
        post "/approvals/#{assigned_request.id}/decision", params: {
          decision_action: 'approved',
          reason: 'Admin override'
        }, headers: headers, as: :json
        
        expect(response).to have_http_status(:ok)
      end
    end
    
    context 'when authenticated as different manager' do
      let(:other_manager) { create(:user, :manager) }
      let(:headers) { auth_headers_for(other_manager) }
      
      it 'returns forbidden error' do
        post "/approvals/#{assigned_request.id}/decision", params: {
          decision_action: 'approved',
          reason: 'Test'
        }, headers: headers, as: :json
        
        expect(response).to have_http_status(:forbidden)
        expect(json_response[:error]).to include('Forbidden')
      end
    end
    
    context 'when request is not assigned' do
      let(:approved_request) { create(:request, :approved, user: employee) }
      let(:headers) { auth_headers_for(admin) }  # Use admin to bypass authorization check
      
      it 'returns error' do
        post "/approvals/#{approved_request.id}/decision", params: {
          decision_action: 'approved',
          reason: 'Test'
        }, headers: headers, as: :json
        
        expect(response).to have_http_status(:unprocessable_entity)
        expect(json_response[:error]).to include('not assigned')
      end
    end
    
    context 'when unauthenticated' do
      it 'returns unauthorized error' do
        post "/approvals/#{assigned_request.id}/decision", params: {
          decision_action: 'approved',
          reason: 'Test'
        }, as: :json
        
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
