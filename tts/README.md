# AnimeSoul TTS proxy

Tiny Render web service that calls Google Gemini TTS so the AnimeSoul static site never holds an API key.

## What it does

- `GET /health` — liveness; `{ ok, configured }` (`configured` is true when `GEMINI_API_KEY` is set).
- `POST /api/tts` — JSON body `{ "text", "voice", "style?" }`. Returns `audio/wav` (or `audio/mpeg`).
- CORS is limited to AnimeSoul origins: `https://animesoul.onrender.com`, `https://flowing-quasar-6jsq.here.now`, `https://swift-comet-8rhm.here.now`, plus common localhost / Capacitor / `null` WebView origins. Add more with `AS_TTS_ORIGINS` (comma-separated).
- 40 requests per IP per minute.

The key must live in the Render environment, never in the static app.

## Deploy (needs the owner's OK)

This service has **not** been created. Creating a Render service or setting `GEMINI_API_KEY` needs explicit approval.

1. Create a Render web service named `animesoul-tts` from this folder (or a small repo that contains it), using `render.yaml`.
2. In the Render dashboard, set `GEMINI_API_KEY` to a Google AI Studio / Gemini API key. Do not paste the key into the app or a chat.
3. Confirm the public URL is `https://animesoul-tts.onrender.com` (or update `AS_TTS_PROXY` in AnimeSoul's `index.html` if Render assigns a different slug).
4. No other AnimeSoul env vars need changing. The static site already points at that URL and falls back to browser voices until the proxy is up.

Voices are Gemini prebuilt names (Kore, Puck, Schedar, and the rest of the 30 official voices).
