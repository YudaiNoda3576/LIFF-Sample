Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      post 'auth/login', to: 'auth#login'
      resources :todos, only: [:index, :create, :update, :destroy]
    end
  end
end
