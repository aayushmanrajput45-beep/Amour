# Avatar Image Prompts & Hooks

No images are generated in v1. This file + `data/poses.js` gives you 300 ready-to-use
prompts per persona (girlfriend / boyfriend / bestfriend) to create later.

## How to use

1. Open `data/poses.js` — `poseManifest('girlfriend')` lists all poses.
2. `imagePrompt(entry)` returns the exact prompt for one image.
3. Generate images with any tool you like (free or your own), resize to WebP/AVIF:
   - full image: `avatars/<persona>/001.webp`
   - thumbnail:  `avatars/<persona>/thumbs/001.webp`
4. Upload to **Cloudflare KV** (free tier, no card) via `POST /api/media/upload`.
5. The app serves them via `GET /api/media/:key` and the gallery loads **12 at a time**,
   thumbnails only, with `loading="lazy"` — never all 100+ at once.

## Example prompt

`Photorealistic portrait of a cute, friendly young Indian woman, age 24, wearing pastel kurti, warm smile, looking at camera. Photorealistic, natural skin texture, soft daylight, 35mm lens. Natural expression, modest and 13+ SFW, no text, no watermark, vertical 3:4.`

## Hooks in code

- `randomPose(persona)` — used when the user asks "how are you looking?";
  the companion replies with `[SEND_POSE]` and the app attaches a random photo.
- `POST /api/media/upload` — browser compresses to WebP, Worker saves to KV.
- `GET /api/media/:key` — serves images with long cache headers.
- `POST /api/companions/:id/photo` — sets user's chosen profile photo key.
