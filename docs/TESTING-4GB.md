# Testing on 4GB RAM devices

Rule: **optimize, never cut a feature.** Run this before every release.

## 1. Automated budget (fast)
```bash
npm run build
npm run perf
```
Must pass: initial JS+CSS under **150 KB gzip**, lazy routes, no heavy UI library.

## 2. Chrome DevTools — "Low-end mobile" throttling
1. Open the app on port 5173 (or the deployed PWA).
2. F12 → **Performance** → ⚙️ → CPU: **4x slowdown**, Network: **Slow 4G**.
3. Record while: opening chat, scrolling 200+ messages, sending voice + image,
   opening the 300-pose gallery, posting a story, switching themes.
4. Check: no long tasks > 50 ms, smooth scroll, no layout shift, no crash.
5. Application → **Memory** → take heap snapshot; check it stays lean after 10 min chat.

## 3. Real 4GB device checklist
- Android 4GB RAM phone (e.g. Redmi 9 / Realme C-series), Chrome installed.
- Install PWA ("Add to Home screen").
- Keep 3–5 other apps open, then use Amour for 15 minutes.
- Verify **all** features still work: voice TTS/STT, stickers, reactions, images,
  stories, 100+ poses (12 loaded per page), memory, bond, proactive push.
- No lag, no throttling warning, no reload/kill by Android.

## 4. Desktop (Tauri)
- Windows 10/11, 4GB RAM: Tauri app uses the system WebView2, not Electron.
- Check cold start, chat scroll, image gallery memory.

## What keeps it light
- Lazy-loaded screens + virtualized chat (only visible rows in DOM)
- WebP/AVIF + thumbnails, `loading="lazy"`, 12 poses per page
- AI, memory search, scheduling, and pack processing all server-side
- Plain CSS, light animations only
