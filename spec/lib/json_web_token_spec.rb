require 'rails_helper'

RSpec.describe JsonWebToken do
  describe '.encode' do
    it 'encodes a payload with expiration' do
      payload = { user_id: 123 }
      token = JsonWebToken.encode(payload)
      
      expect(token).to be_a(String)
      expect(token).to be_present
    end
    
    it 'includes expiration time in token' do
      payload = { user_id: 123 }
      token = JsonWebToken.encode(payload)
      decoded = JWT.decode(token, Rails.application.credentials.secret_key_base)[0]
      
      expect(decoded['exp']).to be_present
      expect(decoded['user_id']).to eq(123)
    end
  end
  
  describe '.decode' do
    it 'decodes a valid token' do
      payload = { user_id: 456 }
      token = JsonWebToken.encode(payload)
      decoded = JsonWebToken.decode(token)
      
      expect(decoded).to be_a(HashWithIndifferentAccess)
      expect(decoded[:user_id]).to eq(456)
    end
    
    it 'returns nil for invalid token' do
      decoded = JsonWebToken.decode('invalid_token')
      expect(decoded).to be_nil
    end
    
    it 'returns nil for expired token' do
      payload = { user_id: 789, exp: 1.hour.ago.to_i }
      token = JWT.encode(payload, Rails.application.credentials.secret_key_base)
      decoded = JsonWebToken.decode(token)
      
      expect(decoded).to be_nil
    end
  end
end
