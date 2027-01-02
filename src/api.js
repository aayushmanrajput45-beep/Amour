// Single small fetch wrapper. All heavy work stays on the Cloudflare Worker.
// VITE_API_BASE points native (Capacitor/Tauri) builds at the deployed Worker/Pages URL.
import { CDN_BASE } from '../data/poses.js';
const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
const TOKEN = 'amour_session_token';
const urlFor = (p) => (p.startsWith('/api') ? BASE + p : p);
const authHeaders = () => {
  const t = localStorage.getItem(TOKEN);
  return t ? { authorization: 'Bearer ' + t } : {};
};
let demoMode = null;

export function mediaUrl(key) {
  if (!key) return '';
  // Companion avatar/pose images: GitHub repo via jsDelivr CDN, never Worker/KV.
  // User chat photos keep KV keys and still load via /api/media/.
  if (key.startsWith('avatars/')) return `${CDN_BASE}/${key}`;
  return key.startsWith('blob:') || key.startsWith('data:') || key.startsWith('http') ? key : urlFor('/api/media/' + key);
}

export async function isDemoMode() { return isDemo(); }

async function isDemo() {
  if (BASE) return (demoMode = false); // native builds always use the real backend
  if (demoMode !== null) return demoMode;
  try {
    const r = await fetch(urlFor('/api/health'), { cache: 'no-store' });
    demoMode = !(r.ok && (await r.json()).app === 'amour');
  } catch { demoMode = true; }
  return demoMode;
}

export async function api(path, options = {}) {
  const demo = await isDemo();
  if (demo) return demoApi(path, options);
  const res = await fetch(urlFor(path), {
    credentials: 'same-origin',
    ...options,
    headers: { 'content-type': 'application/json', ...authHeaders(), ...(options.headers || {}) },
    body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body,
  });
  const data = await res.json().catch(() => ({}));
  if (data.session) localStorage.setItem(TOKEN, data.session);
  if (path === '/api/auth/logout') localStorage.removeItem(TOKEN);
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

export async function uploadMedia(file) {
  if (await isDemo()) {
    const url = URL.createObjectURL(file);
    return { key: url, url };
  }
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(urlFor('/api/media/upload'), { method: 'POST', credentials: 'same-origin', headers: authHeaders(), body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Upload failed');
  return data;
}

// Preview only: lets you click through the PWA before setting up Cloudflare.
// Not used when the Worker is running. No keys or chats leave your browser here.
const LS = 'amour_preview_v1';
const load = () => JSON.parse(localStorage.getItem(LS) || '{}');
const save = (o) => localStorage.setItem(LS, JSON.stringify(o));

function demoApi(path, options = {}) {
  const s = load();
  const body = options.body ? (typeof options.body === 'string' ? JSON.parse(options.body) : options.body) : {};
  const now = new Date().toISOString();
  const demoUser = { id: 'preview', email: 'preview@amour.local' };
  const defaults = [
    { id: 'c-gf', user_id: 'preview', persona: 'girlfriend', name: 'Aditi', language: 'hinglish', custom_prompt: '', photo_key: '', created_at: now },
    { id: 'c-bf', user_id: 'preview', persona: 'boyfriend', name: 'Arjun', language: 'hinglish', custom_prompt: '', photo_key: '', created_at: now },
    { id: 'c-best', user_id: 'preview', persona: 'bestfriend', name: 'Riya', language: 'hinglish', custom_prompt: '', photo_key: '', created_at: now },
  ];
  const ok = (data) => Promise.resolve(data);
  s.companions ||= defaults;
  s.messages ||= {};
  s.settings ||= { language: 'hinglish', theme: 'dark', notifications: 1, relationship_level: 1, cuteness: 0, mood: 'neutral' };
  s.keys ||= {};
  s.memories ||= [];
  s.stories ||= [];
  s.notifications ||= [];

  if (path === '/api/auth/me') return ok({ user: s.loggedIn ? demoUser : null, demo: true });
  if (path === '/api/auth/request-link') { s.loggedIn = true; save(s); return ok({ ok: true, devLink: '/?link=preview' }); }
  if (path === '/api/auth/verify') { s.loggedIn = true; save(s); return ok({ user: demoUser, demo: true }); }
  if (path === '/api/auth/logout') { s.loggedIn = false; save(s); return ok({ ok: true }); }
  if (path === '/api/companions' && !options.method) return ok({ companions: s.companions });
  if (path === '/api/companions' && options.method === 'POST') {
    const c = { id: 'c-' + Date.now(), user_id: 'preview', persona: body.persona || 'custom', name: body.name || 'New Companion', language: body.language || 'hinglish', custom_prompt: body.customPrompt || '', photo_key: '', created_at: now };
    s.companions.push(c); save(s); return ok({ companion: c });
  }
  if (path.startsWith('/api/companions/') && path.endsWith('/messages')) {
    const id = path.split('/')[2];
    return ok({ messages: s.messages[id] || [] });
  }
  if (path === '/api/chat') {
    const c = s.companions.find((x) => x.id === body.companionId) || s.companions[0];
    s.messages[c.id] ||= [];
    s.messages[c.id].push({ id: 'm' + Date.now(), role: 'user', text: body.text, kind: body.kind || 'text', reactions: '{}', created_at: now });
    const replies = {
      girlfriend: 'Aww lagta hai tum baat kar rahe ho 💗 main yahin hoon, aur batao na kya chal raha?',
      boyfriend: 'Suna bhai 🫶 main yahin hoon. Baat karo, jo bhi ho together dekhenge.',
      bestfriend: 'Haha sahi bola 😄 chill karo, main with you hoon! Aur kya scene?',
      custom: 'Hi! Main tumhare saath hoon ✨',
    };
    const reply = replies[c.persona] || replies.custom;
    s.messages[c.id].push({ id: 'm' + (Date.now() + 1), role: 'assistant', text: reply, kind: 'text', reactions: '{}', created_at: now });
    s.settings.cuteness = Math.min(100, (s.settings.cuteness || 0) + 1);
    save(s);
    return ok({ reply, pose: null, state: s.settings, demo: true });
  }
  if (path === '/api/settings' && !options.method) return ok({ settings: s.settings, keys: s.keys, vapidPublicKey: '' });
  if (path === '/api/settings' && options.method === 'PATCH') { Object.assign(s.settings, body); save(s); return ok({ ok: true }); }
  if (path === '/api/settings/keys') {
    if (body.delete) delete s.keys[body.delete];
    else { s.keys[body.provider] = body; s.keys.active = body.provider; }
    save(s); return ok({ ok: true });
  }
  if (path === '/api/memories' && !options.method) return ok({ memories: s.memories });
  if (path === '/api/memories' && options.method === 'POST') { s.memories.unshift({ id: 'mem' + Date.now(), content: body.content, category: body.category || 'fact', created_at: now }); save(s); return ok({ ok: true }); }
  if (path.startsWith('/api/memories/') && options.method === 'DELETE') { s.memories = s.memories.filter((m) => m.id !== path.split('/')[2]); save(s); return ok({ ok: true }); }
  if (path === '/api/stories' && !options.method) return ok({ stories: s.stories });
  if (path === '/api/stories' && options.method === 'POST') { s.stories.unshift({ id: 'st' + Date.now(), ...body, created_at: now }); save(s); return ok({ story: s.stories[0] }); }
  if (path === '/api/notifications') return ok({ notifications: s.notifications });
  if (path === '/api/notifications/clear') { s.notifications = []; save(s); return ok({ ok: true }); }
  if (path.startsWith('/api/messages/') && path.endsWith('/react')) return ok({ reactions: { '💗': 1 } });
  return ok({ ok: true, demo: true });
}
