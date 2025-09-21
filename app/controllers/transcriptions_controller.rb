class TranscriptionsController < ApplicationController
  skip_before_action :verify_authenticity_token, only: [:create]

  require "openai"

  def new
    @transcription = Transcription.new
  end

  def create
    audio_file = params[:audio]
    unless audio_file
      return render json: { error: "No audio provided" }, status: :bad_request
    end

    # Save audio temporarily
    file_path = Rails.root.join("tmp", "#{Time.now.to_i}_#{audio_file.original_filename}")
    File.open(file_path, "wb") { |f| f.write(audio_file.read) }

    # OpenAI Whisper transcription
    client = OpenAI::Client.new(api_key: ENV["OPENAI_API_KEY"])
    whisper_response = client.audio.transcriptions.create(
      model: "whisper-1",
      file: File.open(file_path)
    )
    transcription_text = whisper_response.text

    transcription = Transcription.create(audio: file_path.to_s, text: transcription_text)

    if transcription.persisted?
      render json: { id: transcription.id, text: transcription.text }
    else
      render json: { error: "Failed to save transcription" }, status: :internal_server_error
    end
  rescue => e
    render json: { error: e.message }, status: :internal_server_error
  end

  def summary
    transcription = Transcription.find_by(id: params[:id])
    unless transcription
      return render json: { error: "Transcription not found" }, status: :not_found
    end

    if transcription.summary.blank?
      client = OpenAI::Client.new(access_token: ENV["OPENAI_API_KEY"])
      gpt_response = client.chat.completions.create(
        model: "gpt-4",
        messages: [
          { role: "system", content: "You are a helpful assistant that summarizes conversations." },
          { role: "user", content: "Summarize this text:\n\n#{transcription.text}" }
        ],
        max_tokens: 200
      )
      transcription.update(summary: gpt_response.choices.first.message.content)
    end

    render json: { summary: transcription.summary }
  rescue => e
    render json: { error: e.message }, status: :internal_server_error
  end
end
