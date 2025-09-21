import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["startBtn", "stopBtn", "fullTranscription", "summary"]

  connect() {
    this.audioChunks = []
    this.mediaRecorder = null
    this.recordingInterval = null  // for animated dots

    this.stopBtnTarget.disabled = true
    this.fullTranscriptionTarget.innerText = "Not recording"
    this.summaryTarget.innerText = ""
  }

  async start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      this.mediaRecorder = new MediaRecorder(stream)
      this.audioChunks = []

      // Start recording animation
      let dotCount = 0
      this.fullTranscriptionTarget.innerText = "🎙️ Recording"
      this.recordingInterval = setInterval(() => {
        dotCount = (dotCount + 1) % 4  // 0..3 dots
        this.fullTranscriptionTarget.innerText = "🎙️ Recording" + ".".repeat(dotCount)
      }, 500)

      this.summaryTarget.innerText = ""
      this.startBtnTarget.disabled = true
      this.stopBtnTarget.disabled = false

      this.mediaRecorder.ondataavailable = e => this.audioChunks.push(e.data)

      this.mediaRecorder.onstop = async () => {
        // Stop animation
        clearInterval(this.recordingInterval)
        this.fullTranscriptionTarget.innerText = "⏳ Processing transcription..."

        const blob = new Blob(this.audioChunks, { type: "audio/wav" })
        const formData = new FormData()
        formData.append("audio", blob, `audio_${Date.now()}.wav`)

        try {
          const resp = await fetch("/transcriptions", { method: "POST", body: formData })
          const data = await resp.json()

          if (!data.id) {
            this.fullTranscriptionTarget.innerText = "❌ Transcription failed"
            alert("Transcription failed: " + (data.error || "Unknown error"))
            return
          }

          this.fullTranscriptionTarget.innerText = data.text || "No transcription"

          const summaryResp = await fetch(`/summary/${data.id}`)
          const summaryData = await summaryResp.json()
          this.summaryTarget.innerText = summaryData.summary || "No summary"
        } catch (err) {
          console.error("Backend error:", err)
          this.fullTranscriptionTarget.innerText = "❌ Error processing transcription"
        }
      }

      this.mediaRecorder.start()
    } catch (err) {
      console.error("Microphone access error:", err)
      alert("Could not access microphone. Please allow microphone permission.")
    }
  }

  stop() {
    if (this.mediaRecorder) this.mediaRecorder.stop()
    this.startBtnTarget.disabled = false
    this.stopBtnTarget.disabled = true

    // Clear animation if stopped manually
    if (this.recordingInterval) {
      clearInterval(this.recordingInterval)
      this.recordingInterval = null
    }
  }
}
