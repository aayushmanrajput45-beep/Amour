# Real 4GB Android phone test

Only tick a box after it works on the actual phone.

## Setup
- Free Cloudflare deploy finished (see DEPLOY.md)
- Phone: 4GB RAM Android, Chrome, 3–5 other apps left open
- Open live Pages URL → "Add to Home screen" (PWA)

## Checks
- [ ] **Login:** enter email → tap magic link → Home loads with 3 companions
- [ ] **Chat:** Settings → add free Gemini/Groq key → send "Hi, my name is Ayaan" → real AI reply in Hinglish
- [ ] **Memory:** later send "What is my name?" → replies "Ayaan"
- [ ] **Morning message:** Settings → "Test morning message" → notification appears in-app
- [ ] **Push notification:** Settings → "Enable push notifications" → allow → tap "Test morning message" → system push banner appears with phone locked
- [ ] **Voice:** 🎙️ talk + 🔊 hear reply
- [ ] **Chat pose photo:** girlfriend kabhi-kabhi photo bhejti hai (sirf uploaded 001–025 se, cute line ke saath), boyfriend/bestfriend sirf mangne par photo bhejte hain; koi broken image na dikhe
- [ ] **Stories / stickers / reactions / bond:** all open and work
- [ ] **15-minute session:** no lag, no crash, no "site killed" reload

If any box fails, report the exact step + phone model. No feature cuts.
