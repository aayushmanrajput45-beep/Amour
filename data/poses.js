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

// Sirf inhi numbers ki photos repo me uploaded hain — randomPose INHI me se
// pick karega, missing photo (broken image) kabhi nahi bhejega.
export const UPLOADED = { girlfriend: 25, boyfriend: 5, bestfriend: 25 };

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
// (jsDelivr). Sirf UPLOADED range (001..UPLOADED[persona]) me se pick hota hai.
export function randomPose(persona, rand = Math.random) {
  const p = OUTFITS[persona] ? persona : 'girlfriend';
  const limit = UPLOADED[p] || 0;
  if (!limit) return null;
  const list = poseManifest(p).slice(0, limit);
  const entry = list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
  return { ...entry, url: avatarUrl(entry.key), thumb: avatarUrl(entry.thumbKey), prompt: imagePrompt(entry) };
}

// Girlfriend ke random photo ke saath end me judne wali cute lines (photo
// number se rotate hoti hain — 001 pehli line, 002 dusri, 006 phir pehli...).
export const POSE_LINES = [
  'Kaisi lag rahi hoon? 🥺💗',
  'Ye wali dekho, achhi lag rahi hoon na? 😊',
  'Photo bhej di, dekha kya? 💗',
  'Kaisi lagi meri ye wali photo? 🥰',
  'Tumhare liye special photo, achhi hai na? 💖',
];

export function cuteLineFor(entry) {
  const n = Number(String(entry?.id || '').split('-').pop()) || 1;
  return POSE_LINES[(n - 1) % POSE_LINES.length];
}

// User sad/tensed lage to random photo skip (photo us time sahi nahi lagti).
export function isSadOrTensed(text = '') {
  return /sad|tired|stress|tensed|tension|anxious|upset|udaas|pareshan|thaka|akela|alone|cry|rona/i.test(String(text));
}

// Girlfriend random photo rule: ~15% chance, pichhli photo ke baad kam se
// kam 6 messages ka gap, sad/tensed par skip. Boyfriend/bestfriend ke liye
// hamesha false — unki photo sirf "[SEND_POSE]" (user mange) par aati hai.
export function shouldSendRandomPhoto({ persona, text = '', messagesSincePhoto = Infinity, rand = Math.random } = {}) {
  if (persona !== 'girlfriend') return false;
  if (messagesSincePhoto < 6) return false;
  if (isSadOrTensed(text)) return false;
  return rand() < 0.15;
}

// User good night bol raha hai / sone ja raha hai? (Good Night bank isi par chalega,
// kisi fixed time par nahi.)
export function isGoodnightIntent(text = '') {
  return /good\s*night|goodnight|shubh\s*ratri|soney|so\s*ne\s*ja|sone\s*ja|sone\s*jaa|so\s*raha|sone\s*ka\s*time|neend\s*aa\s*rahi|\bgn\b/i.test(String(text));
}

// Model reply me separator ||| ho to alag-alag bubbles banao (sirf girlfriend).
// Khaali bubble kabhi nahi — khaali tukde hata diye jate hain.
export function splitBubbles(text, persona) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  if (persona !== 'girlfriend') return [clean];
  return clean.split('|||').map((s) => s.trim()).filter(Boolean);
}
