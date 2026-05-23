import { getConfig } from '../src/config.js';
import { ElevenLabsTts } from '../src/voice/elevenLabsTts.js';

const config = getConfig();
const tts = new ElevenLabsTts({
  apiKey: config.speech.elevenLabsApiKey,
  voiceId: config.speech.elevenLabsVoiceId
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  try {
    const text = String(req.body?.text ?? '').trim();
    if (!text) throw new Error('Missing text.');
    const audio = await tts.synthesize(text);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).send(audio);
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
}
