# Deploy Amour on Cloudflare free tier

No credit card. Do these steps on YOUR computer (this sandbox has no Cloudflare login).

## 1. Create free Cloudflare account
Go to dash.cloudflare.com → Sign up (free plan).

## 2. Login in terminal
```bash
npm install
npx wrangler login
```

## 3. Create the 4 free resources (copy the IDs printed)
```bash
npx wrangler d1 create amour-db
npx wrangler kv namespace create KV
npx wrangler r2 bucket create amour-media
npx wrangler vectorize create amour-memory --dimensions=64 --metric=cosine
```
Paste `database_id` and `kv id` into `wrangler.toml` (replace `REPLACE_WITH_*`).

## 4. Create the database tables
```bash
npx wrangler d1 execute amour-db --local --file=worker/schema.sql
npx wrangler d1 execute amour-db --remote --file=worker/schema.sql
```

## 5. Set free secrets
```bash
npx wrangler secret put APP_SECRET       # any long random string
npx wrangler secret put RESEND_API_KEY   # free Resend account, 100 emails/day
npx wrangler secret put VAPID_PUBLIC_KEY # free: npx web-push generate-vapid-keys
npx wrangler secret put VAPID_PRIVATE_KEY
npx wrangler secret put VAPID_SUBJECT    # mailto:you@example.com
npx wrangler secret put APP_ORIGIN       # your Pages URL, e.g. https://amour.pages.dev
npx wrangler secret put ALLOW_TEST_PROACTIVE  # value: 1 (for device testing)
```

## 6. Deploy Worker (backend + cron)
```bash
npx wrangler deploy
```
Note the URL, e.g. `https://amour-api.YOURSUB.workers.dev`.

## 7. Deploy PWA to Pages
```bash
VITE_API_BASE=https://amour-api.YOURSUB.workers.dev npm run build
npx wrangler pages deploy dist --project-name=amour
```
Live URL: `https://amour.pages.dev` (or the URL Wrangler prints).

## 8. Verify (only then mark done)
- Open the live URL in a browser → magic-link login works
- Add your free Gemini or Groq key in Settings → chat replies
- Settings → "Test morning message" → notification appears
- Settings → "Enable push notifications" → phone receives push

Nothing is marked done until verified on a real browser/device.
