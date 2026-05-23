Rails.application.routes.draw do
  match '*path', to: 'application#options', via: :options

  namespace :api do
    namespace :v1 do
      # Auth
      post '/login',  to: 'authentication#login'
      post '/signup', to: 'authentication#signup'
      get  '/me',     to: 'authentication#me'

      # Weather & advice
      get  '/weather',         to: 'weather#current'
      get  '/weather/advice',  to: 'weather#advice'

      # Disease detection
      resources :disease_reports, only: [:index, :create, :show, :destroy]

      # Market prices
      resources :market_prices, only: [:index, :create, :update, :destroy]
      get '/market_prices/trends', to: 'market_prices#trends'

      # Farm profiles
      resources :farms, only: [:index, :show, :create, :update]

      # Crops
      resources :crops, only: [:index, :show, :create, :update, :destroy]

      # Advisory tips
      resources :tips, only: [:index, :show, :create, :update, :destroy]

      # Dashboard
      get '/dashboard', to: 'dashboard#index'

      # Admin
      resources :users, only: [:index, :show, :destroy]
    end
  end
end