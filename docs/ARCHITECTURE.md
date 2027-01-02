# Architecture (simple words)

## Why not Supabase as the core?

Supabase's free plan **pauses a project after 1 week of inactivity**, and on the
free plan you cannot auto-wake it from code. Proactive messages (good morning,
good night, miss-you, birthdays) would silently stop.

## Our fix: Cloudflare is the always-on core

Cloudflare's free tier does **not pause** for inactivity.

```
Web PWA / Android / iOS / Windows (Tauri)
        │  thin display only — no heavy work
        ▼
Cloudflare Workers (free)  ← API + AI calls + memory logic
   ├── D1 (free SQL DB)    ← users, chats, memory text, schedules, relationship state
   ├── Vectorize (free)    ← vector search over long-term memories (64-dim)
   ├── KV (free, no card)  ← sessions, cache, chat photos, stories (WebP/AVIF)
   ├── GitHub + jsDelivr   ← companion avatar/pose images (avatars/<persona>/001.webp)
   └── Cron Trigger (free) ← wakes hourly, sends proactive messages + push
        │
        ▼
User's own AI key (Gemini / Groq / OpenAI / custom OpenAI-compatible)
```

- **Cron checks schedules every hour** and sends due messages via Web Push / mobile push.
- **BYOK keys are encrypted** in D1. Proactive messages use original free Hinglish
  templates, so they still work even if a user hasn't added a key — zero cost.
- **KV, not Supabase**, stores chat/story images (no credit card needed). Companion avatars live in this GitHub repo (`avatars/<persona>/`) and load via the free jsDelivr CDN — never KV.
- **Supabase is not used at all** — never on the critical path, nothing to pause.

## Performance by design

Heavy work (AI, memory, scheduling, image processing) is server-side.
The app is a lightweight shell: lazy screens, virtualized chat, WebP/AVIF thumbnails.
See [PERFORMANCE.md](../PERFORMANCE.md).
