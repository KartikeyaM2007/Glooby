# Contributing

This is an early prototype. Keep changes small, testable, and focused.

## Setup

```bash
npm install
npm start
```

Open `http://localhost:3001/local.html`.

## Checks

```bash
npm test
```

## Secrets

Never commit `.env` or real API keys. Use `.env.example` for placeholders only.

## Useful Areas

- `animator/public/glooby_fixed.js`: character renderer
- `animator/public/local.js`: local camera/mic interaction
- `src/brain`: response and expression logic
- `src/voice`: TTS providers
