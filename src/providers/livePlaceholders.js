export class ProviderNotConfiguredError extends Error {
  constructor(provider, missing) {
    super(`${provider} is not configured. Missing: ${missing.join(', ')}`);
    this.name = 'ProviderNotConfiguredError';
    this.provider = provider;
    this.missing = missing;
  }
}

export function assertConfigured(provider, entries) {
  const missing = entries.filter((entry) => !entry.value).map((entry) => entry.name);
  if (missing.length) {
    throw new ProviderNotConfiguredError(provider, missing);
  }
}

export class LiveProviderRegistry {
  constructor(config) {
    this.config = config;
  }

  assertCanRunLive() {
    assertConfigured('Daily', [{ name: 'DAILY_ROOM_URL', value: this.config.daily.roomUrl }]);
    assertConfigured('Groq', [{ name: 'GROQ_API_KEY', value: this.config.ai.groqApiKey }]);
    assertConfigured('Deepgram', [{ name: 'DEEPGRAM_API_KEY', value: this.config.speech.deepgramApiKey }]);
    assertConfigured('ElevenLabs', [
      { name: 'ELEVENLABS_API_KEY', value: this.config.speech.elevenLabsApiKey },
      { name: 'ELEVENLABS_VOICE_ID', value: this.config.speech.elevenLabsVoiceId }
    ]);
    return true;
  }
}
