Download Node LTS from [nodejs.org](http://nodejs.org) → install it (Next, Next, Finish).
On GitHub → click green Code button → Download ZIP → extract → right-click folder → Open in Terminal.
Type: npm install
Type: npx wrangler login → click Allow in the browser that opens.
Type: npx wrangler d1 create amour-db ; npx wrangler kv namespace create KV ; npx wrangler r2 bucket create amour-media ; npx wrangler vectorize create amour-memory --dimensions=64 --metric=cosine
Copy the printed database_id and KV id into wrangler.toml (replace REPLACE_WITH_D1_ID and REPLACE_WITH_KV_ID), then click Save.
Type: npx wrangler d1 execute amour-db --remote --file=worker/schema.sql
Type: npx wrangler deploy → copy the https://...workers.dev URL it prints.
$env:VITE_API_BASE="PASTE_WORKERS_URL" ; npm run build
Type: npx wrangler pages deploy dist --project-name=amour → open the printed pages.dev URL. That is your live app.
