import { uid } from './crypto.js';

const TYPES = { 'image/webp': 'webp', 'image/avif': 'avif', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif' };
const CONTENT_TYPES = Object.fromEntries(Object.entries(TYPES).map(([k, v]) => [v, k]));

// Media lives in Cloudflare KV — 100% free, no credit card required.
// KV value limit is 25 MB; we cap uploads at 3 MB.
export async function handleUpload(request, env, userId) {
  if (request.method !== 'POST') return Response.json({ error: 'POST only' }, { status: 405 });
  const form = await request.formData();
  const file = form.get('file');
  if (!file || typeof file === 'string') return Response.json({ error: 'No file' }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return Response.json({ error: 'Use WebP, AVIF, JPG, PNG or GIF' }, { status: 400 });
  if (file.size > 3 * 1024 * 1024) return Response.json({ error: 'Max 3 MB' }, { status: 400 });
  const key = `uploads/${userId}/${uid()}.${ext}`;
  await env.KV.put(key, await file.arrayBuffer(), { metadata: { contentType: file.type } });
  return Response.json({ key, url: `/api/media/${key}` });
}

export async function handleMedia(request, env, key) {
  if (!key || key.includes('..')) return new Response('Not found', { status: 404 });
  const { value, metadata } = await env.KV.getWithMetadata(key, { type: 'arrayBuffer' });
  if (value == null) return new Response('Not found', { status: 404 });
  const ext = key.split('.').pop();
  return new Response(value, {
    headers: {
      'content-type': metadata?.contentType || CONTENT_TYPES[ext] || 'application/octet-stream',
      'cache-control': 'public, max-age=31536000, immutable',
    },
  });
}
