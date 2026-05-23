export class ElevenLabsTts {
  constructor({
    apiKey,
    voiceId,
    modelId = 'eleven_flash_v2_5',
    fetchImpl = fetch
  } = {}) {
    this.apiKey = apiKey;
    this.voiceId = voiceId;
    this.modelId = modelId;
    this.fetch = fetchImpl;
  }

  canRun() {
    return Boolean(this.apiKey && this.voiceId);
  }

  async synthesize(text) {
    if (!this.canRun()) {
      throw new Error('ElevenLabs is not configured.');
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await this.fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(this.voiceId)}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': this.apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg'
        },
        signal: controller.signal,
        body: JSON.stringify({
          text: String(text).slice(0, 900),
          model_id: this.modelId,
          voice_settings: {
            stability: 0.42,
            similarity_boost: 0.78,
            style: 0.35,
            use_speaker_boost: true
          }
        })
      }
    ).finally(() => clearTimeout(timeout));

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`ElevenLabs ${response.status}: ${errorText.slice(0, 240)}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }
}
