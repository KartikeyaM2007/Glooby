export function getConfig(env = process.env) {
  return {
    daily: {
      roomUrl: env.DAILY_ROOM_URL ?? '',
      meetingToken: env.DAILY_MEETING_TOKEN ?? ''
    },
    ai: {
      groqApiKey: env.GROQ_API_KEY ?? env.GROQ_API ?? '',
      groqModel: env.GROQ_MODEL ?? 'llama-3.3-70b-versatile'
    },
    speech: {
      deepgramApiKey: env.DEEPGRAM_API_KEY ?? '',
      elevenLabsApiKey: env.ELEVENLABS_API_KEY ?? '',
      elevenLabsVoiceId: env.ELEVENLABS_VOICE_ID ?? ''
    },
    server: {
      port: Number(env.BOT_PORT ?? 3001),
      headless: (env.BOT_HEADLESS ?? 'true') !== 'false'
    }
  };
}

export function getMissingLiveKeys(config = getConfig()) {
  const missing = [];
  if (!config.daily.roomUrl || config.daily.roomUrl.includes('your-domain.daily.co')) {
    missing.push('DAILY_ROOM_URL');
  }
  if (!config.ai.groqApiKey) missing.push('GROQ_API_KEY or GROQ_API');
  if (!config.speech.deepgramApiKey) missing.push('DEEPGRAM_API_KEY');
  if (!config.speech.elevenLabsApiKey) missing.push('ELEVENLABS_API_KEY');
  if (!config.speech.elevenLabsVoiceId) missing.push('ELEVENLABS_VOICE_ID');
  return missing;
}
