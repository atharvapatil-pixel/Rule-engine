Rails.application.routes.draw do
  # Health check
  get "up" => "rails/health#show", as: :rails_health_check

  # Authentication
  post 'auth/login', to: 'auth#login'
  
  # Registration
  post 'register', to: 'registrations#create'

  # Employee routes
  resources :requests, only: [:create] do
    collection do
      get :my
    end
  end

  # Manager/Admin routes
  resources :approvals, only: [] do
    collection do
      get :assigned
    end
    member do
      post :decision
    end
  end

  # Admin routes
  namespace :admin do
    get 'reports/summary', to: 'reports#summary'
    resources :rules, only: [:index, :update]
  end
end
