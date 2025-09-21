require 'rails_helper'

RSpec.describe "Transcriptions", type: :request do
  describe "GET /summary/:id" do
    it "returns a summary for a transcription" do
      # Create a sample transcription
      transcription = Transcription.create!(content: "Hello world. This is a test transcription.")

      # Call summary endpoint
      get "/summary/#{transcription.id}"

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)

      # Summary should not be empty
      expect(json["summary"]).not_to be_empty
    end
  end
end
