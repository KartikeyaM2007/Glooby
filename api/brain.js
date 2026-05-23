import { getConfig } from '../src/config.js';
import { GroqBrain } from '../src/brain/groqBrain.js';

const config = getConfig();
const brain = new GroqBrain({
  apiKey: config.ai.groqApiKey,
  model: config.ai.groqModel
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  try {
    const response = await brain.respond(String(req.body?.text ?? ''), req.body?.context ?? {});
    res.status(200).json({ ok: true, response });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
}
