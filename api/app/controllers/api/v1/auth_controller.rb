module Api
  module V1
    class AuthController < ApplicationController
      def login
        verifier = LineIdTokenVerifier.new(params[:id_token])
        user_info = verifier.verify

        if user_info
          user = User.find_or_create_by(line_user_id: user_info[:line_user_id]) do |u|
            u.display_name = user_info[:display_name]
            u.picture_url = user_info[:picture_url]
          end

          # Update user info if it changed
          if user.persisted? && (user.display_name != user_info[:display_name] || user.picture_url != user_info[:picture_url])
            user.update(display_name: user_info[:display_name], picture_url: user_info[:picture_url])
          end

          token = generate_token(user)
          render json: { user: user, token: token }, status: :ok
        else
          render json: { error: 'Invalid token' }, status: :unauthorized
        end
      end

      private

      def generate_token(user)
        JWT.encode({ user_id: user.id, exp: 24.hours.from_now.to_i }, Rails.application.secret_key_base)
      end
    end
  end
end
