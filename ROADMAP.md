# Amour Roadmap

Big steps first, approved before building. Every step is 100% free and SFW (13+).

## Step 1 — Repo setup ✅ (current)
- Name + SEO description + topics (`amour-ai-companion`)
- MIT license, README, PERSONAS.md, PERFORMANCE.md, docs, templates
- Free, never-pausing architecture chosen

## Step 2 — Web PWA + login + BYOK chat ✅ (current)
- React + Vite PWA, plain CSS, lazy routes, virtualized chat
- Free email magic-link login
- 3 personas + custom companions + 7 languages
- BYOK settings: Gemini, Groq, OpenAI, custom OpenAI-compatible (encrypted in D1)
- Cloudflare Worker + D1 + KV (media) + Vectorize + Cron + Web Push — no card
- All feature screens present (voice, 300 pose prompts, stories, stickers,
  reactions, memory, relationship simulation) — optimized, nothing cut
- Followed [PERFORMANCE.md](PERFORMANCE.md) from line one

## Step 3 — Memory + proactive messages + relationship sim
- Long-term memory (name, life, preferences, dates, old chats)
- Cloudflare Cron sender: good morning, good night, check-ins, miss-you,
  birthdays, festivals, anniversaries + push notifications
- Relationship level, mood system, gifts, cuteness/flirty meter

## Step 4 — Voice, avatars, stories
- Free TTS + STT, voice notes
- 100+ pose image packs per companion (bundled as WebP/AVIF + thumbnails),
  "how are you looking?" random photo, photo uploads
- Ready-to-use image-generation prompts + hooks (no AI image generation in v1)
- Stories/status updates

## Step 5 — All platforms + launch ✅ (current)
- Capacitor config → Android + iOS (one React codebase)
- Tauri v2 config → Windows (small, low RAM — not Electron)
- Bearer auth + CORS so native apps reach the free Worker online
- Persona packs from the 4 licensed datasets + original prompts
- `npm run perf` + [TESTING-4GB.md](docs/TESTING-4GB.md) low-end test plan
- SEO polish + public launch
