import { uid } from './crypto.js';

// Free local hashed embedding (64 dims) — no paid embedding API needed.
// Cloudflare Vectorize stores it for fast long-term memory search.
export function embed(text) {
  const v = new Array(64).fill(0);
  const words = String(text).toLowerCase().split(/[^a-z0-9\u0900-\u097f]+/).filter((w) => w.length > 2);
  for (const w of words) {
    let h = 2166136261;
    for (let i = 0; i < w.length; i++) h = Math.imul(h ^ w.charCodeAt(i), 16777619);
    v[(h >>> 0) % 64] += 1;
  }
  const norm = Math.hypot(...v) || 1;
  return v.map((x) => x / norm);
}

export async function addMemory(env, userId, content, category = 'fact') {
  const clean = content.trim().slice(0, 300);
  if (!clean) return;
  const id = uid();
  let vectorId = '';
  try {
    vectorId = `m_${id.replace(/-/g, '')}`;
    await env.VECTORIZE.upsert([{ id: vectorId, values: embed(clean), metadata: { userId } }]);
  } catch {
    vectorId = ''; // local dev without Vectorize still works via D1
  }
  await env.DB.prepare(
    'INSERT INTO memories (id, user_id, content, category, importance, vector_id, created_at) VALUES (?,?,?,?,?,?,?)',
  ).bind(id, userId, clean, category, 1, vectorId, new Date().toISOString()).run();
}

export async function searchMemory(env, userId, query, limit = 5) {
  let ids = [];
  try {
    const hits = await env.VECTORIZE.query(embed(query), {
      topK: limit,
      returnMetadata: 'all',
      filter: { userId },
    });
    ids = (hits.matches || []).map((m) => m.id).filter(Boolean);
  } catch {
    // fall back to recent D1 memories below
  }
  if (ids.length) {
    const rows = await env.DB.prepare(`SELECT content FROM memories WHERE vector_id IN (${ids.map(() => '?').join(',')})`)
      .bind(...ids).all();
    if (rows.results?.length) return rows.results.map((r) => `- ${r.content}`).join('\n');
  }
  const fallback = await env.DB.prepare('SELECT content FROM memories WHERE user_id = ? ORDER BY created_at DESC LIMIT ?')
    .bind(userId, limit).all();
  return (fallback.results || []).map((r) => `- ${r.content}`).join('\n');
}

// Simple original-text extraction. No third-party dataset used.
export function extractMemories(text) {
  const t = text.trim();
  const out = [];
  const patterns = [
    [/^(?:my name is|i am called|call me)\s+(.{2,40})$/i, 'name'],
    [/^(?:i like|i love|i enjoy|my favourite .* is)\s+(.{3,80})$/i, 'preference'],
    [/^(?:my birthday is|born on)\s+(.{3,40})$/i, 'date'],
    [/^(?:i work as|i am a|i study)\s+(.{3,60})$/i, 'life'],
    [/^(?:remember that|please remember)\s+(.{3,120})$/i, 'fact'],
  ];
  for (const [re, cat] of patterns) {
    const m = t.match(re);
    if (m) out.push({ content: m[0], category: cat });
  }
  return out.slice(0, 2);
}
