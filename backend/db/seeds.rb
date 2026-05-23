puts "Seeding Agriculture Advisory Platform..."

DiseaseReport.destroy_all
Crop.destroy_all
Farm.destroy_all
Tip.destroy_all
MarketPrice.destroy_all
User.destroy_all

# Users
admin = User.create!(
  name: 'Admin User', email: 'admin@agri.com',
  password: 'password123', role: 'admin', region: 'Addis Ababa'
)

advisor = User.create!(
  name: 'Dr. Sarah Green', email: 'advisor@agri.com',
  password: 'password123', role: 'advisor',
  region: 'Oromia', phone: '+251 911 000 001'
)

farmer1 = User.create!(
  name: 'Abebe Farmer', email: 'farmer@agri.com',
  password: 'password123', role: 'farmer',
  region: 'Amhara', phone: '+251 911 000 002'
)

farmer2 = User.create!(
  name: 'Tigist Grower', email: 'tigist@agri.com',
  password: 'password123', role: 'farmer',
  region: 'Oromia', phone: '+251 911 000 003'
)

# Farms
farm1 = Farm.create!(
  user: farmer1, name: 'Abebe Family Farm',
  location: 'Bahir Dar', region: 'Amhara',
  size_hectares: 5.5, soil_type: 'loam',
  water_source: 'rain',
  description: 'Mixed crop farm in the highlands'
)

farm2 = Farm.create!(
  user: farmer2, name: 'Tigist Green Farm',
  location: 'Jimma', region: 'Oromia',
  size_hectares: 3.2, soil_type: 'clay',
  water_source: 'irrigation',
  description: 'Coffee and vegetable farm'
)

# Crops
maize = Crop.create!(
  farm: farm1, user: farmer1,
  name: 'Maize', variety: 'BH660',
  status: 'growing', season: 'summer',
  planted_at: Date.today - 45,
  expected_harvest: Date.today + 60,
  area_hectares: 2.0, health_score: 85,
  notes: 'Growing well, needs monitoring for rust'
)

wheat = Crop.create!(
  farm: farm1, user: farmer1,
  name: 'Wheat', variety: 'Kakaba',
  status: 'flowering', season: 'spring',
  planted_at: Date.today - 90,
  expected_harvest: Date.today + 30,
  area_hectares: 1.5, health_score: 92,
  notes: 'Excellent growth this season'
)

tomato = Crop.create!(
  farm: farm2, user: farmer2,
  name: 'Tomato', variety: 'Roma',
  status: 'harvesting', season: 'summer',
  planted_at: Date.today - 75,
  expected_harvest: Date.today + 15,
  area_hectares: 0.8, health_score: 60,
  notes: 'Some signs of late blight detected'
)

coffee = Crop.create!(
  farm: farm2, user: farmer2,
  name: 'Coffee', variety: 'Jimma 74110',
  status: 'growing', season: 'year_round',
  planted_at: Date.today - 365,
  expected_harvest: Date.today + 180,
  area_hectares: 2.0, health_score: 88,
  notes: 'Premium specialty coffee'
)

# Disease Reports
DiseaseReport.create!(
  user: farmer2, crop: tomato,
  crop_name: 'Tomato', symptoms: 'Brown spots on leaves, wilting',
  disease_name: 'Late Blight',
  severity: 'high',
  ai_diagnosis: 'Based on the symptoms described, this appears to be Late Blight. Remove infected plants immediately. Apply copper fungicide. Avoid wetting leaves.',
  treatment: 'Remove infected plants immediately. Apply copper fungicide. Avoid wetting leaves.',
  status: 'diagnosed'
)

# Market Prices
markets = ['Addis Ababa Market', 'Bahir Dar Market', 'Jimma Market', 'Dire Dawa Market']
crops_data = [
  { crop: 'Maize',    base: 18.50, unit: 'kg' },
  { crop: 'Wheat',    base: 22.00, unit: 'kg' },
  { crop: 'Teff',     base: 35.00, unit: 'kg' },
  { crop: 'Tomato',   base: 15.00, unit: 'kg' },
  { crop: 'Potato',   base: 12.00, unit: 'kg' },
  { crop: 'Onion',    base: 20.00, unit: 'kg' },
  { crop: 'Coffee',   base: 85.00, unit: 'kg' },
  { crop: 'Bean',     base: 28.00, unit: 'kg' },
  { crop: 'Sorghum',  base: 16.00, unit: 'kg' },
  { crop: 'Barley',   base: 19.00, unit: 'kg' },
]

trends = ['rising', 'falling', 'stable']

30.downto(0) do |days_ago|
  crops_data.each do |c|
    variation = (rand(-15..15) / 100.0)
    price     = (c[:base] * (1 + variation)).round(2)
    trend     = trends.sample
    change    = (variation * 100).round(1)

    MarketPrice.create!(
      crop_name:   c[:crop],
      price:       price,
      unit:        c[:unit],
      market:      markets.sample,
      region:      ['Amhara', 'Oromia', 'SNNPR', 'Tigray'].sample,
      trend:       trend,
      change_pct:  change,
      recorded_at: Date.today - days_ago
    )
  end
end

# Tips
[
  { title: 'Best Time to Plant Maize in Ethiopia',
    content: 'Plant maize at the start of the main rainy season (June-July in most regions). Ensure soil temperature is above 15°C. Use certified seeds like BH660 or BHQPY545 for best yields. Apply DAP fertilizer at planting.',
    category: 'planting', crop_name: 'Maize', season: 'summer' },
  { title: 'Managing Late Blight in Tomatoes',
    content: 'Late blight is devastating for tomatoes. Prevention is key: avoid overhead irrigation, ensure good air circulation, apply copper-based fungicide preventively during humid weather. Remove and destroy infected plants immediately to prevent spread.',
    category: 'pest_control', crop_name: 'Tomato', season: 'year_round' },
  { title: 'Coffee Berry Disease Prevention',
    content: 'Coffee Berry Disease (CBD) can destroy 80% of your crop. Apply copper fungicide at 3 critical times: small berry stage, mid development, and mature green stage. Keep farm clean of infected material. Use resistant varieties where available.',
    category: 'pest_control', crop_name: 'Coffee', season: 'year_round' },
  { title: 'Soil Preparation for Teff',
    content: 'Teff requires well-drained, fertile soil. Plow 2-3 weeks before planting. Apply 100kg/ha of DAP. Teff seeds are tiny — use light seeding rate of 10-15 kg/ha. Do not bury seeds too deep (max 1cm). Best planted at onset of rains.',
    category: 'planting', crop_name: 'Teff', season: 'summer' },
  { title: 'Water Management During Dry Season',
    content: 'During dry spells: water in early morning to reduce evaporation, mulch around plants with straw or dry grass (5-10cm), check soil moisture daily, focus water on root zones not leaves. Drought-stressed crops are more susceptible to disease.',
    category: 'irrigation', season: 'summer' },
  { title: 'Post-Harvest Grain Storage',
    content: 'Proper storage prevents 20-30% grain losses. Dry grain to below 13% moisture before storage. Use hermetic bags (PICS bags) to prevent insect damage. Inspect stored grain weekly. Keep storage area clean and rat-proof.',
    category: 'storage', season: 'year_round' },
].each do |tip_data|
  Tip.create!(tip_data.merge(user: advisor))
end

puts "✅ Seeding complete!"
puts ""
puts "Admin:   admin@agri.com   / password123"
puts "Advisor: advisor@agri.com / password123"
puts "Farmer:  farmer@agri.com  / password123"
puts "Farmer2: tigist@agri.com  / password123"