# Creators Lab

Real AI content studio for social media — powered by **Google Gemini** (free tier).

## Features

- **From media** — Upload a photo or video; AI analyzes it and generates content
- **From text** — Start with a topic or idea
- **Content types** — Captions, hooks, vlog scripts, hashtags, threads, carousels, CTAs
- **Auto hashtags** — Captions and vlogs get relevant hashtags generated automatically
- **Library** — Save, search, edit, and copy everything you create

## Setup (free — no credit card)

1. **Get a free Gemini API key**  
   Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey), sign in with Google, and create an API key.

2. **Add it to `.env.local`** in the project root:

```env
GEMINI_API_KEY=your-gemini-api-key-here
```

3. **Restart the dev server** — env vars only load on startup:

```bash
# Stop the current server (Ctrl+C), then:
npm run dev
```

4. Open [http://localhost:3000/create](http://localhost:3000/create) and generate.

The free tier is generous enough for personal use. No billing setup required.

## Dev server not loading?

**Only run `npm run dev` once.** If you see *"Another next dev server is already running"*, an old server is still on port 3000.

Fix on Windows (PowerShell):

```powershell
netstat -ano | findstr ":3000"
taskkill /PID YOUR_PID /F
Remove-Item -Recurse -Force .next
npm run dev
```

Then open **http://localhost:3000** in Chrome.

**First page load can take 30–60 seconds** on OneDrive — wait for `Ready` in the terminal, then refresh.

## API

Generation runs through `POST /api/generate` using the Google Gemini API with vision support. Videos are analyzed via an extracted frame on the client.

Optional env: `GEMINI_MODEL` (default tries `gemini-2.5-flash`, then `gemini-2.5-flash-lite`, then `gemini-1.5-flash`).

> **Note:** Google now issues keys starting with `AQ.` (not `AIza`) — both work. If auth fails, restrict your key to **Gemini API only** in AI Studio.

## Stack

- Next.js 16 · React 19 · Tailwind CSS v4
- Google Gemini API · Framer Motion · localStorage library
