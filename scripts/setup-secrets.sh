#!/usr/bin/env bash
# Optional free secret setup. Values go straight to Cloudflare; nothing is saved in files.
# Press Enter at any prompt to skip it.
set -e

prompt() {
  printf '%s: ' "$1"
  read -r val
  printf '%s' "$val"
}

secret() {
  local name="$1" label="$2" val
  val="$(prompt "$label (Enter = skip)")"
  if [ -n "$val" ]; then printf '%s' "$val" | npx wrangler secret put "$name"; fi
}

echo "Amour free secret setup — press Enter to skip any item."
gen="$(openssl rand -hex 24 2>/dev/null || echo amour-free-local-secret-change-me)"
printf '%s' "$gen" | npx wrangler secret put APP_SECRET
secret RESEND_API_KEY "Free Resend API key from resend.com (for login emails)"
secret VAPID_PRIVATE_KEY "VAPID private key from: npx web-push generate-vapid-keys"
secret VAPID_PUBLIC_KEY "VAPID public key from the same output"
secret VAPID_SUBJECT "Email for VAPID, e.g. mailto:you@example.com"
secret APP_ORIGIN "Your Pages URL, e.g. https://amour.pages.dev"
printf '%s' "1" | npx wrangler secret put ALLOW_TEST_PROACTIVE
echo "Done. Re-run this script later to add skipped secrets."
