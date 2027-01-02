# Amour — your AI companion that feels real

**Amour** is a 100% free and open-source AI companion app: a cute girlfriend, supportive boyfriend, and trustworthy bestfriend who talks like a real human — mostly Hinglish + English, plus Hindi, Spanish, German, Portuguese, Urdu and more.

Strictly **SFW**: romantic and cute, 13+ friendly, app-store safe.

> No subscription. No built-in paid model. Bring your own API key (BYOK) and talk for free.

## Why Amour?

- **3 personas** — Girlfriend, Boyfriend, Bestfriend. See [PERSONAS.md](PERSONAS.md).
- **Real-feeling chat** — Hinglish + English by default, many languages supported.
- **Long-term memory** — remembers your name, life, preferences, dates, and old chats.
- **Companion messages you first** — good morning, good night, check-ins, "misses you", birthdays, festivals, anniversaries, with push notifications.
- **300 ready-to-use realistic avatar prompts** per companion; companion images are served free from this GitHub repo via jsDelivr CDN (`avatars/<persona>/001.webp`), while your chat photos upload to KV.
- **Voice** — free TTS (companion speaks) and STT (you talk).
- **Relationship simulation** — level, anniversaries, gifts, mood, cuteness meter.
- **Chat extras** — stickers, reactions, images in chat, stories/status, voice notes.
- **Custom companions** — make your own.
- **Your keys, your rules** — Gemini, Groq, OpenAI, or any OpenAI-compatible endpoint.
- **Small & fast** — built to run smoothly on 4GB RAM devices. See [PERFORMANCE.md](PERFORMANCE.md).

## Platforms

| Platform | How |
| --- | --- |
| Web (PWA) | React + Vite, installable on any browser |
| Android | Capacitor |
| iOS | Capacitor |
| Windows | Tauri (small, light — not Electron) |

## 100% free stack

- **Frontend:** React + Vite (PWA), lazy loading + code splitting
- **Mobile:** Capacitor · **Windows:** Tauri
- **Backend + cron + database:** Cloudflare Workers + D1 + KV (always on, never pauses)
- **Images:** companion avatars free on GitHub + jsDelivr CDN; chat photos on Cloudflare KV, no card (WebP/AVIF, thumbnails)
- **Memory:** D1 + Cloudflare Vectorize free (fast long-term search)
- **Auth:** free email magic link (no password)
- **AI:** BYOK only — Gemini, Groq, OpenAI, custom OpenAI-compatible endpoint
- **Voice:** free browser TTS/STT
- **Push:** Web Push + mobile push (free tiers)

No credit card required anywhere. If anything ever needs payment, we don't use it.

## Project status

**Steps 1–5 done:** Web PWA, magic-link login, BYOK chat, all feature screens,
free Cloudflare Worker backend, licensed persona packs, Capacitor (Android/iOS)
and Tauri (Windows) configs, and 4GB test tooling. See [ROADMAP.md](ROADMAP.md).

## Quick start (100% free)

```bash
npm install
npm run dev        # Web PWA (preview mode works even before Cloudflare setup)
```

To run the real backend (free Cloudflare accounts, no card):

```bash
npx wrangler d1 create amour-db
npx wrangler kv namespace create KV
npx wrangler vectorize create amour-memory --dimensions=64 --metric=cosine
# Put the IDs in wrangler.toml, then:
npx wrangler d1 execute amour-db --local --file=worker/schema.sql
npx wrangler d1 execute amour-db --remote --file=worker/schema.sql
npx wrangler secret put APP_SECRET
npm run worker      # terminal 2: http://localhost:8787
```

Magic-link email needs free `RESEND_API_KEY` (100 emails/day free); without it,
dev mode shows the sign-in link on screen. Push needs free VAPID keys in `.env`/secrets.
All secrets come from `.env.example`. Never commit `.env`.

### Persona packs (optional, free)
```bash
# Drop the 4 licensed datasets into data/raw/ (see docs/PERSONA_PACKS.md), then:
npm run packs
```
Original prompts are the base; 4 Apache-2.0 / MIT datasets tune the tone.

### Native apps (online)
Build with `VITE_API_BASE=https://your-worker.example.com` so Android/iOS/Windows
reach the free Worker online. Then:
```bash
npm run android   # Capacitor (requires Android Studio)
npm run ios       # Capacitor (requires Xcode, macOS)
npm run tauri:build  # Tauri v2 Windows (requires Rust + WebView2)
```

### 4GB performance check
```bash
npm run perf      # enforces < 150 KB gzip initial bundle
```
See [docs/TESTING-4GB.md](docs/TESTING-4GB.md) for low-end mobile testing steps.

## Topics / keywords

`ai-girlfriend` `ai-boyfriend` `ai-companion` `ai-bestfriend` `hinglish-ai-chat` `open-source-ai-companion` `virtual-girlfriend-app` `ai-chatbot` `pwa` `tauri` `capacitor` `cloudflare-workers` `byok`

## Docs

- [PERSONAS.md](PERSONAS.md) — the 3 personas and their tone
- [PERFORMANCE.md](PERFORMANCE.md) — 4GB RAM performance rules (optimization only, zero feature cuts)
- [ROADMAP.md](ROADMAP.md) — 5-step plan
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — why the backend never pauses
- [docs/DATASETS.md](docs/DATASETS.md) — corrected license audit of the 8 datasets
- [docs/PERSONA_PACKS.md](docs/PERSONA_PACKS.md) — 4 licensed datasets → persona packs
- [docs/TESTING-4GB.md](docs/TESTING-4GB.md) — 4GB RAM test plan
- [docs/DEPLOY.md](docs/DEPLOY.md) — free Cloudflare deploy steps
- [docs/DEVICE-TEST.md](docs/DEVICE-TEST.md) — real 4GB phone checklist
- [docs/DATASET-STEPS.md](docs/DATASET-STEPS.md) — how to download the 4 datasets
- [docs/IMAGE_PROMPTS.md](docs/IMAGE_PROMPTS.md) — avatar prompts & GitHub image upload steps
- [CONTRIBUTING.md](CONTRIBUTING.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) · [SECURITY.md](SECURITY.md)

## License

[MIT](LICENSE) — free to use, change, and share, as long as you keep the credit.

---

Made with care. SFW · 13+ · Open source forever.
