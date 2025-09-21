# config/routes.rb
Rails.application.routes.draw do
  root "transcriptions#new"
  get "/transcribe", to: "transcriptions#new"
  post "/transcriptions", to: "transcriptions#create"
  get "/summary/:id", to: "transcriptions#summary"
end
