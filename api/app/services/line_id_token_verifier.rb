class LineIdTokenVerifier
  def initialize(id_token)
    @id_token = id_token
  end

  def verify
    return nil if @id_token.blank?

    # JWTデコード（署名検証なし、LINEで検証）
    decoded_token = JWT.decode(@id_token, nil, false).first

    # LINE APIで検証
    response = HTTParty.post(
      'https://api.line.me/oauth2/v2.1/verify',
      body: {
        id_token: @id_token,
        client_id: ENV['LINE_CHANNEL_ID']
      }
    )

    return nil unless response.success?

    {
      line_user_id: decoded_token['sub'],
      display_name: decoded_token['name'],
      picture_url: decoded_token['picture']
    }
  rescue JWT::DecodeError => e
    Rails.logger.error "JWT Decode Error: #{e.message}"
    nil
  rescue StandardError => e
    Rails.logger.error "Token Verification Error: #{e.message}"
    nil
  end
end
