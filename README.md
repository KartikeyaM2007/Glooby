# Glooby

## live : https://glooby-mu.vercel.app/


Glooby is a local AI meeting-bot prototype: a paperclip-style assistant that watches/listens through the browser, thinks with Groq, chooses an expression, speaks back, and animates like a live meeting participant.

The current build is focused on the **free local browser experience**. Daily/Teams-style meeting integration can be added later, but the usable product surface today is the local camera/mic lab.

## Screenshots

### Local Camera Lab

![Local Glooby camera lab](docs/screenshots/local-lab.png)

### Glooby Preview

![Glooby preview](docs/screenshots/glooby-preview.png)

### Chart Expression

![Glooby chart expression](docs/screenshots/chart-expression.png)

## Features

- Animated Glooby character based on the reference video
- Smooth expression switching during live interaction
- Groq-powered brain via `/api/brain`
- Fallback local brain if Groq fails
- Browser camera preview
- Browser speech recognition when supported
- Auto-listen conversation mode
- Camera motion reaction
- Browser speech synthesis fallback
- ElevenLabs TTS proxy exists, but free-tier requests may be blocked by ElevenLabs
- Operator dashboard and bot preview pages

## Quick Start

```bash
cd E:\Glooby
npm install
npm start
```

Open:

```text
http://localhost:3001/local.html
```

Click **Start Camera + Mic**, then use **Listen Once**, **Auto Listen**, or type into the text box and click **Send Text**.

## Environment

Create `.env` in the project root:

```env
BOT_PORT=3001
BOT_HEADLESS=true

GROQ_API=your_groq_api_key

DEEPGRAM_API_KEY=optional_for_future_live_stt
ELEVENLABS_API_KEY=optional_for_tts
ELEVENLABS_VOICE_ID=optional_for_tts

DAILY_ROOM_URL=optional_for_future_daily_integration
DAILY_MEETING_TOKEN=optional_daily_token
```

The local lab works best with `GROQ_API`. If Groq is missing or errors, Glooby uses the fallback brain.

## Pages

```text
http://localhost:3001/local.html
```

Main local product. Camera, mic, auto-listen, brain, speech, and expressions.

On Vercel, this same app is served from:

```text
/
```

```text
http://localhost:3001/bot.html
```

Standalone Glooby canvas preview.

```text
http://localhost:3001/admin.html
```

Operator dashboard for triggering expressions and demo responses.

## API

Brain response:

```bash
curl -X POST http://localhost:3001/api/brain ^
  -H "Content-Type: application/json" ^
  -d "{\"text\":\"Wait, do I still have a job?\"}"
```

Animation trigger:

```bash
curl -X POST http://localhost:3001/api/animation ^
  -H "Content-Type: application/json" ^
  -d "{\"animation\":\"chart\"}"
```

Text-to-speech:

```bash
curl -X POST http://localhost:3001/api/tts ^
  -H "Content-Type: application/json" ^
  -d "{\"text\":\"Glooby is ready.\"}" --output glooby.mp3
```

Status:

```bash
curl http://localhost:3001/api/status
```

## Expressions

Glooby can currently choose from:

```text
idle
talking
scream
smug
confused
magnify
notepad
book
santa_hat
wave
sleep
chart
star
```

The brain returns structured JSON:

```json
{
  "text": "Job intact, probably, and Glooby has brought the magnifying glass because certainty makes HR nervous.",
  "animation": "magnify",
  "mood": "analytical",
  "action": "none",
  "confidence": 0.7,
  "speak": true,
  "source": "groq"
}
```

## Verification

```bash
npm run test:canvas
```

Expected result: the canvas renders at `1280x720`, reaches ready state, and has nonblank pixels.

## Notes

- Daily is not required for the local product.
- Microsoft Teams is not wired yet.
- ElevenLabs may reject free-tier API calls with an unusual-activity error; browser speech synthesis is used as fallback.
- The current app is a strong local MVP. The next major step is packaging it into a single desktop-like app or adding a real meeting adapter.
