// 300 ready-to-use image-generation prompts per companion. No images generated in v1.
// Companion images live in this GitHub repo (owner uploads WebP via GitHub web):
//   full image: avatars/<persona>/001.webp ... 300.webp   (exact 3-digit naming)
//   thumbnail:  avatars/<persona>/thumbs/001.webp ... 300.webp
// Served free via jsDelivr GitHub CDN — NOT from Worker/KV. See docs/IMAGE_PROMPTS.md.
// (User chat photos are separate: still uploaded to KV via /api/media/upload.)

// jsDelivr GitHub CDN for repo files on main. avatars/... keys resolve here.
export const CDN_BASE = 'https://cdn.jsdelivr.net/gh/aayushmanrajput45-beep/Amour@main';
export function avatarUrl(key) {
  return key ? `${CDN_BASE}/${key}` : '';
}

export const OUTFITS = {
  girlfriend: ['pastel kurti', 'oversized hoodie', 'summer dress', 'denim jacket and jeans', 'cozy sweater', 'ethnic lehenga', 'casual tee and skirt', 'rainy-day trench', 'saree', 'evening gown'],
  boyfriend: ['casual shirt and jeans', 'hoodie', 'blazer', 'kurta', 'varsity jacket', 'sweater', 'linen shirt', 't-shirt and joggers', 'coat', 'formal suit'],
  bestfriend: ['hoodie and jeans', 'graphic tee', 'denim jacket', 'kurta', 'college sweater', 'joggers and sweatshirt', 'casual shirt', 'windbreaker', 'oversized flannel', 'smart casual'],
};

export const POSES = [
  'warm smile, looking at camera', 'candid laugh, head tilted', 'holding a coffee cup',
  'wave hello', 'peace sign, playful grin', 'leaning on a windowsill',
  'sitting with knees pulled up', 'walking in golden hour light', 'soft shy smile, looking away',
  'reading a book', 'listening with headphones', 'holding a small bouquet',
  'selfie angle, natural light', 'resting chin on hands', 'dancing slightly, candid',
  'portrait in soft bokeh', 'looking thoughtful near a window', 'cheerful thumbs up',
  'holding a phone, mid-laugh', 'autumn park bench', 'rainy balcony, cozy mood',
  'birthday celebration with balloons', 'festival lights in background', 'study desk, late night',
  'morning sunlight, sleepy smile', 'picnic blanket', 'city rooftop at sunset',
  'beach walk, breeze in hair', 'cafe table, chatting pose', 'night street lights, candid',
];

export const STYLES = [
  'photorealistic, natural skin texture, soft daylight, 35mm lens',
  'photorealistic, warm golden-hour lighting, shallow depth of field',
  'photorealistic, cozy indoor lighting, DSLR portrait',
];

export function poseManifest(persona) {
  const outfits = OUTFITS[persona] || OUTFITS.girlfriend;
  const list = [];
  let n = 0;
  for (let o = 0; o < outfits.length; o++) {
    for (let p = 0; p < POSES.length; p++) {
      n++;
      list.push({
        id: `${persona}-${String(n).padStart(3, '0')}`,
        persona,
        outfit: outfits[o],
        pose: POSES[p],
        style: STYLES[(o + p) % STYLES.length],
        // Repo file path once owner generates the image, converts to WebP, and
        // uploads to GitHub at exactly this name (001.webp ... 300.webp).
        key: `avatars/${persona}/${String(n).padStart(3, '0')}.webp`,
        thumbKey: `avatars/${persona}/thumbs/${String(n).padStart(3, '0')}.webp`,
      });
    }
  }
  return list; // 10 outfits x 30 poses = 300 prompts per persona
}

export function imagePrompt(entry, { age = 24 } = {}) {
  const subject = {
    girlfriend: 'a cute, friendly young Indian woman',
    boyfriend: 'a handsome, friendly young Indian man',
    bestfriend: 'a warm, fun young Indian bestfriend',
  }[entry.persona];
  return `Photorealistic portrait of ${subject}, age ${age}, wearing ${entry.outfit}, ${entry.pose}. ${entry.style}. Natural expression, modest and 13+ SFW, no text, no watermark, vertical 3:4.`;
}

// Hook: pick a random pose for "[SEND_POSE]" and return its GitHub CDN URLs
// (jsDelivr). If the owner has not uploaded that file yet, the client shows a
// prompt/placeholder fallback instead of a broken image.
export function randomPose(persona, rand = Math.random) {
  const list = poseManifest(persona);
  const entry = list[Math.floor(rand() * list.length)];
  return { ...entry, url: avatarUrl(entry.key), thumb: avatarUrl(entry.thumbKey), prompt: imagePrompt(entry) };
}
