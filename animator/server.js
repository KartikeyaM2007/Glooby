import 'dotenv/config';
import express from 'express';
import puppeteer from 'puppeteer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getConfig, getMissingLiveKeys } from '../src/config.js';
import { getDemoBrainResponse } from '../src/brain/demoBrain.js';
import { GroqBrain } from '../src/brain/groqBrain.js';
import { ElevenLabsTts } from '../src/voice/elevenLabsTts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(__dirname, 'public');

const config = getConfig();
const port = config.server.port;
const brain = new GroqBrain({
  apiKey: config.ai.groqApiKey,
  model: config.ai.groqModel
});
const tts = new ElevenLabsTts({
  apiKey: config.speech.elevenLabsApiKey,
  voiceId: config.speech.elevenLabsVoiceId
});
const shouldLaunchBot = process.argv.includes('--bot');
const botState = {
  launched: false,
  joined: false,
  lastCommand: null,
  lastError: null
};
let botPage = null;

function startStaticServer() {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));
  app.get('/healthz', (_req, res) => {
    res.json({ ok: true, service: 'glooby-media-spike', bot: botState });
  });
  app.get('/api/status', (_req, res) => {
    res.json({
      ok: true,
      bot: botState,
      missingLiveKeys: getMissingLiveKeys(config)
    });
  });
  app.post('/api/animation', async (req, res) => {
    try {
      const animation = req.body?.animation;
      await sendBotCommand('animation', animation);
      res.json({ ok: true, animation });
    } catch (error) {
      res.status(400).json({ ok: false, error: error.message });
    }
  });
  app.post('/api/speak', async (req, res) => {
    try {
      await sendBotCommand('speak', {
        animation: req.body?.animation,
        text: req.body?.text
      });
      res.json({ ok: true });
    } catch (error) {
      res.status(400).json({ ok: false, error: error.message });
    }
  });
  app.post('/api/demo-response', async (req, res) => {
    try {
      const response = await getBrainResponse(String(req.body?.text ?? ''), req.body?.context ?? {});
      await sendBotCommand('animation', response.animation);
      if (response.speak) {
        await sendBotCommand('speak', {
          animation: response.animation,
          text: response.text
        });
      }
      res.json({ ok: true, response });
    } catch (error) {
      res.status(400).json({ ok: false, error: error.message });
    }
  });
  app.post('/api/brain', async (req, res) => {
    try {
      const response = await getBrainResponse(String(req.body?.text ?? ''), req.body?.context ?? {});
      res.json({ ok: true, response });
    } catch (error) {
      res.status(400).json({ ok: false, error: error.message });
    }
  });
  app.post('/api/tts', async (req, res) => {
    try {
      const text = String(req.body?.text ?? '').trim();
      if (!text) throw new Error('Missing text.');
      const audio = await tts.synthesize(text);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'no-store');
      res.send(audio);
    } catch (error) {
      res.status(400).json({ ok: false, error: error.message });
    }
  });

  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(`[server] http://localhost:${port}`);
      resolve(server);
    });
  });
}

async function sendBotCommand(type, value) {
  if (!botPage) {
    throw new Error('Bot page is not running. Start with `npm run bot` or open /bot.html.');
  }
  botState.lastCommand = { type, value, at: new Date().toISOString() };
  if (type === 'animation') {
    if (!value) throw new Error('Missing animation.');
    await botPage.evaluate((animation) => {
      window.gloobySpike?.setAnimation?.(animation, { immediate: false });
      if (!window.gloobySpike?.setAnimation && window.gloobySetAnimation) {
        window.gloobySetAnimation(animation);
      }
    }, value);
    return;
  }
  if (type === 'speak') {
    await botPage.evaluate((payload) => {
      if (payload?.animation) window.gloobySpike?.setAnimation?.(payload.animation, { immediate: true });
      if (payload?.text) window.gloobySpike?.speakText?.(payload.text);
      else window.gloobySpike?.speak?.();
    }, value ?? {});
    return;
  }
  throw new Error(`Unknown command: ${type}`);
}

function getDemoResponse(text) {
  return getDemoBrainResponse(text);
}

async function getBrainResponse(text, context = {}) {
  return brain.respond(text, context);
}

async function launchBotPage() {
  const roomUrl = config.daily.roomUrl.includes('your-domain.daily.co') ? '' : config.daily.roomUrl;
  const token = config.daily.meetingToken;
  const headless = config.server.headless;
  const browser = await puppeteer.launch({
    headless,
    args: [
      '--autoplay-policy=no-user-gesture-required',
      '--use-fake-ui-for-media-stream',
      '--disable-web-security',
      '--no-sandbox',
      '--disable-setuid-sandbox'
    ]
  });

  const page = await browser.newPage();
  botPage = page;
  botState.launched = true;
  page.on('console', (msg) => console.log(`[bot:${msg.type()}] ${msg.text()}`));
  page.on('pageerror', (err) => {
    botState.lastError = err.message;
    console.error('[bot:pageerror]', err);
  });
  await page.setViewport({ width: 1280, height: 720 });

  const url = new URL(`http://localhost:${port}/bot.html`);
  if (roomUrl) url.searchParams.set('room', roomUrl);
  if (token) url.searchParams.set('token', token);

  await page.goto(url.toString(), { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__gloobyBotReady === true', { timeout: 20000 });
  botState.joined = true;
  console.log(roomUrl
    ? '[bot] joined Daily and published custom canvas/audio tracks'
    : '[bot] local preview ready; set DAILY_ROOM_URL to publish into Daily');

  return { browser, page };
}

await startStaticServer();

if (shouldLaunchBot) {
  try {
    await launchBotPage();
  } catch (error) {
    botState.lastError = error.message;
    console.error('[bot] launch failed:', error);
  }
} else {
  console.log('[server] set DAILY_ROOM_URL and run `npm run bot` to join a Daily call');
}
