class DiseaseReport < ApplicationRecord
  belongs_to :user
  belongs_to :crop

  SEVERITIES = %w[low medium high critical unknown].freeze
  STATUSES   = %w[pending diagnosed treated resolved].freeze

  validates :crop_name, presence: true
  validates :severity,  inclusion: { in: SEVERITIES }

  scope :recent,   -> { order(created_at: :desc) }
  scope :active,   -> { where(resolved: false) }
  scope :resolved, -> { where(resolved: true) }

  DISEASE_DATABASE = {
    'maize'  => {
      'rust'        => { treatment: 'Apply fungicide (Mancozeb 80%). Remove infected leaves. Improve air circulation.', severity: 'high' },
      'blight'      => { treatment: 'Use copper-based fungicide. Avoid overhead irrigation. Rotate crops.', severity: 'high' },
      'smut'        => { treatment: 'Use resistant varieties. Treat seeds before planting. Remove infected plants.', severity: 'medium' },
      'streak virus'=> { treatment: 'Control leafhopper vectors. Plant resistant varieties. Remove infected plants early.', severity: 'critical' },
    },
    'wheat'  => {
      'stem rust'   => { treatment: 'Apply triazole fungicide immediately. Plant resistant varieties next season.', severity: 'critical' },
      'powdery mildew'=>{ treatment: 'Apply sulfur-based fungicide. Improve plant spacing for air circulation.', severity: 'medium' },
      'septoria'    => { treatment: 'Apply fungicide at flag leaf stage. Use resistant varieties.', severity: 'high' },
    },
    'tomato' => {
      'late blight' => { treatment: 'Remove infected plants immediately. Apply copper fungicide. Avoid wetting leaves.', severity: 'critical' },
      'early blight'=> { treatment: 'Apply chlorothalonil fungicide. Remove lower infected leaves. Mulch soil.', severity: 'high' },
      'mosaic virus'=> { treatment: 'No cure. Remove infected plants. Control aphids. Wash hands between plants.', severity: 'high' },
    },
    'potato' => {
      'late blight' => { treatment: 'Apply fungicide preventively. Destroy infected tubers. Improve drainage.', severity: 'critical' },
      'scab'        => { treatment: 'Maintain soil pH 5.0-5.2. Use resistant varieties. Avoid over-irrigation.', severity: 'medium' },
    },
    'bean'   => {
      'anthracnose' => { treatment: 'Use disease-free seed. Apply copper fungicide. Avoid working in wet fields.', severity: 'high' },
      'rust'        => { treatment: 'Apply triazole fungicide. Improve drainage. Plant resistant varieties.', severity: 'medium' },
    },
    'coffee' => {
      'leaf rust'   => { treatment: 'Apply copper hydroxide fungicide. Prune for better airflow. Use shade trees.', severity: 'critical' },
      'berry borer' => { treatment: 'Use endosulfan carefully. Collect fallen berries. Use pheromone traps.', severity: 'high' },
    },
  }.freeze

  def self.diagnose(crop_name, symptoms_text)
    crop_key = crop_name.downcase.strip
    diseases = DISEASE_DATABASE[crop_key]
    return default_diagnosis(crop_name) unless diseases

    matched_disease = nil
    matched_info    = nil
    symptoms_lower  = symptoms_text.downcase

    diseases.each do |disease, info|
      if symptoms_lower.include?(disease) ||
         symptoms_lower.include?('yellow') && disease.include?('rust') ||
         symptoms_lower.include?('brown spot') && disease.include?('blight') ||
         symptoms_lower.include?('white powder') && disease.include?('mildew') ||
         symptoms_lower.include?('wilting') ||
         symptoms_lower.include?('spots')
        matched_disease = disease
        matched_info    = info
        break
      end
    end

    if matched_disease
      {
        disease:   matched_disease.titleize,
        severity:  matched_info[:severity],
        treatment: matched_info[:treatment],
        diagnosis: "Based on the symptoms described, this appears to be #{matched_disease.titleize}. #{matched_info[:treatment]}"
      }
    else
      general_advice(crop_name, diseases)
    end
  end

  def self.default_diagnosis(crop_name)
    {
      disease:   'Unknown Disease',
      severity:  'unknown',
      treatment: 'Consult a local agricultural extension officer. Take samples to a laboratory for testing.',
      diagnosis: "The symptoms on #{crop_name} do not match our database. Please consult an agricultural expert or take plant samples to a lab for proper diagnosis."
    }
  end

  def self.general_advice(crop_name, diseases)
    common = diseases.first
    {
      disease:   'Possible ' + common[0].titleize,
      severity:  'medium',
      treatment: common[1][:treatment],
      diagnosis: "Your #{crop_name} shows signs of disease. The most common disease for this crop is #{common[0]}. #{common[1][:treatment]}"
    }
  end
end