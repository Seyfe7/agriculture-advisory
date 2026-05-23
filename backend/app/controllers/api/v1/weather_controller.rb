module Api
  module V1
    class WeatherController < ApplicationController
      before_action :authorize_request

      WEATHER_API_KEY = ENV.fetch('WEATHER_API_KEY', '')

      def current
        location = params[:location] || current_user.region || 'Addis Ababa'

        if WEATHER_API_KEY.present?
          weather = fetch_real_weather(location)
        else
          weather = mock_weather(location)
        end

        render json: weather
      end

      def advice
        location = params[:location] || current_user.region || 'Addis Ababa'
        weather  = WEATHER_API_KEY.present? ? fetch_real_weather(location) : mock_weather(location)
        advice   = generate_advice(weather)
        render json: { weather: weather, advice: advice }
      end

      private

      def fetch_real_weather(location)
        url      = "http://api.openweathermap.org/data/2.5/weather"
        response = HTTParty.get(url, query: {
          q:     location,
          appid: WEATHER_API_KEY,
          units: 'metric'
        })

        if response.success?
          data = response.parsed_response
          {
            location:    data['name'],
            temperature: data.dig('main', 'temp').round(1),
            humidity:    data.dig('main', 'humidity'),
            condition:   data.dig('weather', 0, 'main'),
            description: data.dig('weather', 0, 'description'),
            wind_speed:  data.dig('wind', 'speed'),
            rainfall:    data.dig('rain', '1h') || 0,
            icon:        data.dig('weather', 0, 'icon'),
            feels_like:  data.dig('main', 'feels_like').round(1),
            pressure:    data.dig('main', 'pressure'),
          }
        else
          mock_weather(location)
        end
      rescue
        mock_weather(location)
      end

      def mock_weather(location)
        conditions = ['Sunny', 'Cloudy', 'Partly Cloudy', 'Rainy', 'Clear']
        condition  = conditions.sample
        {
          location:    location,
          temperature: rand(18..32),
          humidity:    rand(40..85),
          condition:   condition,
          description: condition.downcase,
          wind_speed:  rand(5..25).to_f,
          rainfall:    condition == 'Rainy' ? rand(5..30).to_f : 0,
          feels_like:  rand(16..34),
          pressure:    rand(1005..1025),
          icon:        '01d',
          mock:        true
        }
      end

      def generate_advice(weather)
        advice   = []
        temp     = weather[:temperature] || weather['temperature']
        humidity = weather[:humidity]    || weather['humidity']
        rainfall = weather[:rainfall]    || weather['rainfall']
        condition= weather[:condition]   || weather['condition']

        # Temperature advice
        if temp.to_i > 30
          advice << {
            icon: '🌡️', type: 'warning', title: 'High Temperature Alert',
            message: 'Temperature is very high. Water crops early morning or evening to reduce evaporation. Consider shade nets for sensitive crops like tomatoes and lettuce.'
          }
        elsif temp.to_i < 10
          advice << {
            icon: '🥶', type: 'warning', title: 'Cold Temperature Warning',
            message: 'Temperature is low. Protect seedlings with covers. Delay planting frost-sensitive crops. Check for frost damage in the morning.'
          }
        else
          advice << {
            icon: '✅', type: 'success', title: 'Good Growing Temperature',
            message: "Temperature of #{temp}°C is ideal for most crops. Good conditions for planting and growth."
          }
        end

        # Humidity advice
        if humidity.to_i > 80
          advice << {
            icon: '💧', type: 'warning', title: 'High Humidity Warning',
            message: 'High humidity increases risk of fungal diseases like blight and mildew. Avoid overhead irrigation. Improve air circulation between plants. Monitor crops closely.'
          }
        elsif humidity.to_i < 30
          advice << {
            icon: '🏜️', type: 'warning', title: 'Low Humidity Alert',
            message: 'Low humidity causes water stress. Increase irrigation frequency. Mulch around plants to retain soil moisture. Monitor for spider mites.'
          }
        end

        # Rainfall advice
        if rainfall.to_f > 20
          advice << {
            icon: '🌧️', type: 'info', title: 'Heavy Rainfall',
            message: 'Heavy rain expected. Ensure good field drainage to prevent waterlogging. Delay pesticide application. Check for soil erosion on slopes.'
          }
        elsif rainfall.to_f > 0
          advice << {
            icon: '🌦️', type: 'success', title: 'Beneficial Rainfall',
            message: 'Light rainfall is beneficial. Reduce irrigation today. Good time for applying granular fertilizers after rain stops.'
          }
        else
          advice << {
            icon: '☀️', type: 'info', title: 'No Rainfall',
            message: 'No rainfall today. Ensure crops are adequately irrigated. Best conditions for spraying pesticides and fungicides (no rain to wash away).'
          }
        end

        # Seasonal planting advice
        month = Date.today.month
        advice << planting_advice(month)

        advice
      end

      def planting_advice(month)
        case month
        when 3..5
          { icon: '🌱', type: 'success', title: 'Spring Planting Season',
            message: 'Excellent time to plant: Maize, Beans, Tomatoes, Peppers. Prepare soil with compost. Last frost risk is passing.' }
        when 6..8
          { icon: '☀️', type: 'info', title: 'Summer Growing Season',
            message: 'Monitor for pests and diseases in warm weather. Good time for: Sorghum, Millet, Sweet Potato. Irrigate regularly.' }
        when 9..11
          { icon: '🍂', type: 'info', title: 'Autumn Harvest Season',
            message: 'Harvest mature crops promptly. Plant winter vegetables: Cabbage, Carrots, Onions. Prepare soil for next season.' }
        else
          { icon: '❄️', type: 'warning', title: 'Winter Season',
            message: 'Limited outdoor planting. Focus on: soil preparation, equipment maintenance, planning next season. Consider greenhouse growing.' }
        end
      end
    end
  end
end