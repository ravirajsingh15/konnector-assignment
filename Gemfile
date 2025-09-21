source "https://rubygems.org"

ruby "3.2.2"

# Rails
gem "rails", "~> 7.1.5", ">= 7.1.5.2"

# Asset pipeline
gem "sprockets-rails"

# Database
gem "pg", "~> 1.1"

# Web server
gem "puma", ">= 5.0"

# JavaScript / frontend
gem "importmap-rails"
gem "turbo-rails"
gem "stimulus-rails"
gem "debug"

# JSON APIs
gem "jbuilder"

# Timezone support for Windows
gem "tzinfo-data", platforms: %i[windows jruby]

# Boot optimization
gem "bootsnap", require: false

# ===== Added for Voice Transcription project =====
gem "openai"           # OpenAI API for Whisper & summarization
gem "httparty"         # Optional HTTP client for other APIs
gem "dotenv-rails"     # Environment variable management

group :development, :test do
  gem "debug", platforms: %i[mri windows]
  gem "rspec-rails"    # Testing framework
end

group :development do
  gem "web-console"
end

group :test do
  gem "capybara"
  gem "selenium-webdriver"
end
