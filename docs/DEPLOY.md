1. Open dash.cloudflare.com → click "Sign up" → pick the Free plan.
2. Open Terminal in the Amour folder → type: npm install
3. Type: npx wrangler login → click "Allow" in the browser that opens.
4. Type: npx wrangler d1 create amour-db && npx wrangler kv namespace create KV && npx wrangler r2 bucket create amour-media && npx wrangler vectorize create amour-memory --dimensions=64 --metric=cosine
5. Copy the printed database_id and KV id into wrangler.toml (replace REPLACE_WITH_D1_ID and REPLACE_WITH_KV_ID), then click Save.
6. Type: npx wrangler d1 execute amour-db --remote --file=worker/schema.sql
7. Type: bash scripts/setup-secrets.sh → press Enter to skip any secret you don't have yet.
8. Type: npx wrangler deploy → copy the https://...workers.dev URL it prints.
9. Type: VITE_API_BASE=PASTE_WORKERS_URL npm run build (replace PASTE_WORKERS_URL with your URL, no / at the end).
10. Type: npx wrangler pages deploy dist --project-name=amour → open the printed pages.dev URL. That is your live app.
