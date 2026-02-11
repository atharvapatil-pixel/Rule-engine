module RequestHelpers
  # Generate JWT token for authenticated requests
  def auth_token_for(user)
    JsonWebToken.encode(user_id: user.id)
  end

  # Generate authorization headers with JWT token
  def auth_headers_for(user)
    {
      'Authorization' => "Bearer #{auth_token_for(user)}",
      'Content-Type' => 'application/json'
    }
  end

  # Parse JSON response body
  def json_response
    JSON.parse(response.body, symbolize_names: true)
  end
end

RSpec.configure do |config|
  config.include RequestHelpers, type: :request
end
