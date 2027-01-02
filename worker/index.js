import { handleAuth, getUser } from './auth.js';
import { uid } from './crypto.js';
import { callAI } from './ai.js';
import { buildSystemPrompt } from '../data/personas.js';
import { girlfriendPack, boyfriendPack, bestfriendPack } from '../data/packs/index.js';
import { randomPose, shouldSendRandomPhoto, cuteLineFor, splitBubbles, isGoodnightIntent } from '../data/poses.js';
import { morningLine, nightLine } from '../data/textBanks.js';
import { addMemory, extractMemories, searchMemory } from './memory.js';
import { decrypt, encrypt } from './crypto.js';
import { runProactive, sendProactive } from './proactive.js';
import { handleMedia, handleUpload } from './uploads.js';

// User ke timezone me local ghanta + date (time-aware baatein + Good Night variant ke liye).
function localHour(timezone, date = new Date()) {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: timezone || 'Asia/Kolkata', hour: '2-digit', hour12: false }).formatToParts(date).map((x) => [x.type, x.value]));
    return Number(p.hour) % 24;
  } catch { return date.getHours(); }
}
function localDateStr(timezone, date = new Date()) {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: timezone || 'Asia/Kolkata' }).format(date); }
  catch { return date.toISOString().slice(0, 10); }
}
function timeMoodLabel(hour) {
  if (hour >= 5 && hour < 12) return 'subah wala fresh mood';
  if (hour >= 12 && hour < 17) return 'dophar wala bore/masti mood';
  if (hour >= 17 && hour < 21) return 'shaam wala halka chill mood';
  return 'raat wala sleepy soft mood';
}

// Photo mange to bina model call ke turant photo (good-night jaisa instant rasta).
// "photo achhi hai" jaisi normal baat is regex me nahi pakdi jati.
const PHOTO_INTENT = /(photo|pic|tasveer).*(bhejo|dikhao|send|chahiye)|(bhejo|dikhao|send).*(photo|pic|tasveer)/i;
// Boyfriend/bestfriend photo instant ke liye chhoti rotating lines (roz badalti hain).
const SIMPLE_PHOTO_LINES = [
  'Ye lo meri photo 📷',
  'Dekho, ye wali bhej di maine',
  'Photo bhej di, kaisi lagi?',
  'Ye raha mera ek shot 📸',
  'Meri photo tumhare liye 💗',
];
function simplePhotoLine(dateStr) {
  const day = Number(String(dateStr || '').slice(-2)) || 1;
  return SIMPLE_PHOTO_LINES[(day - 1) % SIMPLE_PHOTO_LINES.length];
}

const json = (o, status = 200, headers = {}) => Response.json(o, { status, headers });
const err = (msg, status = 400) => json({ error: msg }, status);

const ALLOWED_ORIGINS = new Set([
  'capacitor://localhost', 'http://localhost', 'http://localhost:5173',
  'tauri://localhost', 'https://tauri.localhost', 'http://tauri.localhost',
]);

function cors(request, env) {
  const origin = request.headers.get('origin') || '';
  const ok = origin && (ALLOWED_ORIGINS.has(origin) || origin === env.APP_ORIGIN || /^https:\/\/[^/]+\.pages\.dev$/.test(origin));
  return ok ? {
    'access-control-allow-origin': origin,
    'access-control-allow-credentials': 'true',
    'access-control-allow-headers': 'content-type, authorization',
    'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    vary: 'Origin',
  } : {};
}

function withCors(res, request, env) {
  const h = cors(request, env);
  if (!Object.keys(h).length) return res;
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(h)) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export default {
  async route(request, env) {
    try {
      const url = new URL(request.url);
      const auth = await handleAuth(request, env, url);
      if (auth) return auth;

      if (url.pathname === '/api/health') return json({ ok: true, app: 'amour', free: true });
      const user = await getUser(request, env);
      if (!user) return err('Please sign in', 401);

      await env.DB.prepare('INSERT OR IGNORE INTO settings (user_id) VALUES (?)').bind(user.id).run();
      const path = url.pathname;
      const method = request.method;
      const parts = path.split('/').filter(Boolean); // api, ...

      // Companions
      if (path === '/api/companions' && method === 'GET') {
        let list = await env.DB.prepare('SELECT * FROM companions WHERE user_id = ?').bind(user.id).all();
        if (!list.results?.length) return json({ companions: [] });
        return json({ companions: list.results });
      }
      if (path === '/api/companions' && method === 'POST') {
        const b = await request.json();
        const persona = ['girlfriend', 'boyfriend', 'bestfriend', 'custom'].includes(b.persona) ? b.persona : 'custom';
        const companion = { id: uid(), user_id: user.id, persona, name: String(b.name || 'New Companion').slice(0, 40), language: b.language || 'hinglish', custom_prompt: String(b.customPrompt || '').slice(0, 600), photo_key: '', created_at: new Date().toISOString() };
        await env.DB.prepare('INSERT INTO companions (id, user_id, persona, name, language, custom_prompt, photo_key, created_at) VALUES (?,?,?,?,?,?,?,?)')
          .bind(companion.id, companion.user_id, companion.persona, companion.name, companion.language, companion.custom_prompt, '', companion.created_at).run();
        return json({ companion }, 201);
      }
      // Companion avatar/pose upload is intentionally not an API: owner adds
      // WebP files to the GitHub repo under avatars/<persona>/ instead.
      if (parts[1] === 'companions' && parts[2] && method === 'PATCH') {
        const b = await request.json();
        await env.DB.prepare('UPDATE companions SET name = ?, language = ?, custom_prompt = ? WHERE id = ? AND user_id = ?')
          .bind(String(b.name || '').slice(0, 40), b.language || 'hinglish', String(b.customPrompt || '').slice(0, 600), parts[2], user.id).run();
        return json({ ok: true });
      }
      if (parts[1] === 'companions' && parts[2] && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM companions WHERE id = ? AND user_id = ?').bind(parts[2], user.id).run();
        return json({ ok: true });
      }

      // Paginated messages
      if (parts[1] === 'companions' && parts[2] && parts[3] === 'messages' && method === 'GET') {
        const limit = Math.min(Number(url.searchParams.get('limit')) || 40, 80);
        const rows = await env.DB.prepare('SELECT * FROM messages WHERE companion_id = ? AND user_id = ? ORDER BY created_at DESC LIMIT ?')
          .bind(parts[2], user.id, limit).all();
        return json({ messages: (rows.results || []).reverse() });
      }

      // Chat
      if (path === '/api/chat' && method === 'POST') {
        const b = await request.json();
        const companion = await env.DB.prepare('SELECT * FROM companions WHERE id = ? AND user_id = ?').bind(b.companionId, user.id).first();
        if (!companion) return err('Companion not found', 404);
        const settings = await env.DB.prepare('SELECT * FROM settings WHERE user_id = ?').bind(user.id).first();
        const keys = await decrypt(settings.encrypted_keys, env.APP_SECRET);
        const text = String(b.text || '').slice(0, 2000);
        const kind = ['text', 'image', 'sticker', 'voice'].includes(b.kind) ? b.kind : 'text';
        const mediaKey = String(b.mediaKey || '').slice(0, 200);
        const now = new Date().toISOString();
        await env.DB.prepare('INSERT INTO messages (id, user_id, companion_id, role, text, kind, media_key, created_at) VALUES (?,?,?,?,?,?,?,?)')
          .bind(uid(), user.id, companion.id, 'user', text, kind, mediaKey, now).run();

        for (const m of extractMemories(text)) await addMemory(env, user.id, m.content, m.category);
        const memory = await searchMemory(env, user.id, text || 'remember me');
        const history = await env.DB.prepare('SELECT role, text FROM messages WHERE companion_id = ? ORDER BY created_at DESC LIMIT 20')
          .bind(companion.id).all();
        const messages = (history.results || []).reverse().map((r) => ({ role: r.role, text: r.text }));
        const packPersona = companion.persona === 'custom' ? 'girlfriend' : companion.persona;
        const pack = { girlfriend: girlfriendPack, boyfriend: boyfriendPack, bestfriend: bestfriendPack }[packPersona];
        // Time-aware context (sirf girlfriend): subah fresh / dophar bore-masti / raat sleepy,
        // aur pichhle message se gap (2 ghante+ ho to cute naraz opening ka trigger).
        let timeContext = '';
        if (companion.persona === 'girlfriend') {
          const ctxParts = [`Abhi ${timeMoodLabel(localHour(settings.timezone))} ka time hai (user ke timezone me) — usi mood me baat karo.`];
          const prevMsg = await env.DB.prepare('SELECT created_at FROM messages WHERE companion_id = ? ORDER BY created_at DESC LIMIT 1 OFFSET 1').bind(companion.id).first();
          if (prevMsg?.created_at) {
            const gapH = (Date.parse(now) - Date.parse(prevMsg.created_at)) / 3600000;
            if (gapH >= 2) ctxParts.push(`User der se reply kar raha hai (pichhla message lagbhag ${Math.floor(gapH)} ghante pehle tha) — cute naraz opening karo jaise "kahan the 🥺", sirf cute style me, gussa bilkul nahi.`);
          }
          timeContext = ctxParts.join(' ');
        }
        const system = buildSystemPrompt({
          persona: packPersona,
          language: companion.language || settings.language,
          memory, mood: settings.mood, level: settings.relationship_level, cuteness: settings.cuteness,
          datasetTone: pack?.datasetTone || [],
          timeContext,
        }) + (companion.custom_prompt ? `\nCustom companion traits: ${companion.custom_prompt}` : '');

        const active = keys.active || 'gemini';
        const cfg = keys[active] || {};
        let replyText;
        let pose = null;
        // Instant raste (model call bilkul nahi — isliye timeout/quota error aata hi nahi).
        // Order: pehle photo intent, phir good-night, phir good-morning, warna model.
        const photoInstant = PHOTO_INTENT.test(text);
        const goodnightInstant = companion.persona === 'girlfriend' && isGoodnightIntent(text);
        const goodmorningInstant = companion.persona === 'girlfriend' && /good\s*morning|suprabhat/i.test(text);
        const instantReply = photoInstant || goodnightInstant || goodmorningInstant;
        if (photoInstant) {
          // Turant uploaded-limit ke andar wali random pose + line, bina model ke.
          pose = randomPose(companion.persona === 'custom' ? 'girlfriend' : companion.persona);
          replyText = (companion.persona === 'girlfriend' || companion.persona === 'custom')
            ? cuteLineFor(pose)
            : simplePhotoLine(localDateStr(settings.timezone));
        } else if (goodnightInstant) {
          replyText = nightLine(localDateStr(settings.timezone));
        } else if (goodmorningInstant) {
          replyText = morningLine(localDateStr(settings.timezone));
        } else {
          try {
            replyText = await callAI({ provider: active, apiKey: cfg.apiKey, model: cfg.model, baseUrl: cfg.baseUrl, system, messages });
          } catch (e) {
            return json({ error: e.friendly ? e.message : `AI: ${e.message}`, userStored: true }, 502);
          }
        }
        if (!instantReply && replyText.includes('[SEND_POSE]')) {
          // Photo sirf tab jab user mange — boyfriend/bestfriend ke liye bhi yahi ek rasta hai.
          pose = randomPose(companion.persona === 'custom' ? 'girlfriend' : companion.persona);
          replyText = replyText.replace('[SEND_POSE]', '').trim();
        } else if (!instantReply && companion.persona === 'girlfriend') {
          // Girlfriend random photo: ~15% chance, pichhli photo ke baad kam se
          // kam 6 messages gap, sad/tensed user par skip. Photo ke end me cute line.
          const lastPose = await env.DB.prepare("SELECT created_at FROM messages WHERE companion_id = ? AND role = 'assistant' AND media_key LIKE 'avatars/%' ORDER BY created_at DESC LIMIT 1").bind(companion.id).first();
          let sincePhoto = Infinity;
          if (lastPose?.created_at) {
            const c = await env.DB.prepare('SELECT COUNT(*) AS c FROM messages WHERE companion_id = ? AND created_at > ?').bind(companion.id, lastPose.created_at).first();
            sincePhoto = c?.c || 0;
          }
          if (shouldSendRandomPhoto({ persona: companion.persona, text, messagesSincePhoto: sincePhoto })) {
            pose = randomPose('girlfriend');
            if (pose) replyText = replyText.trim() ? `${replyText.trim()}\n${cuteLineFor(pose)}` : cuteLineFor(pose);
          }
        }
        const reply = replyText || 'Haan main yahin hoon 💗';
        // Multi-bubble (sirf girlfriend): '|||' separator par alag-alag assistant
        // bubbles save hote hain. Khaali bubble kabhi nahi banta.
        const bubbles = splitBubbles(reply, companion.persona);
        if (!bubbles.length) bubbles.push('Haan main yahin hoon 💗');
        const replyBase = Date.now();
        for (let bi = 0; bi < bubbles.length; bi++) {
          await env.DB.prepare('INSERT INTO messages (id, user_id, companion_id, role, text, kind, media_key, created_at) VALUES (?,?,?,?,?,?,?,?)')
            .bind(uid(), user.id, companion.id, 'assistant', bubbles[bi], bi === 0 && pose ? 'image' : 'text', bi === 0 && pose ? pose.key : '', new Date(replyBase + bi * 10).toISOString()).run();
        }

        const count = await env.DB.prepare('SELECT COUNT(*) AS c FROM messages WHERE user_id = ?').bind(user.id).first();
        const n = count?.c || 0;
        const mood = /sad|tired|bad|stress|anxious|bura|thak|tension/i.test(text) ? 'bad' : /happy|great|good|wonderful|mast|khush/i.test(text) ? 'good' : settings.mood;
        const cuteness = companion.persona === 'bestfriend' ? settings.cuteness : Math.min(100, settings.cuteness + 1);
        await env.DB.prepare('UPDATE settings SET relationship_level = ?, cuteness = ?, mood = ?, last_message_at = ? WHERE user_id = ?')
          .bind(Math.min(50, 1 + Math.floor(n / 20)), cuteness, mood, now, user.id).run();

        return json({ reply, bubbles, pose, state: { level: Math.min(50, 1 + Math.floor(n / 20)), cuteness, mood } });
      }

      // Reactions
      if (parts[1] === 'messages' && parts[2] === 'react' && method === 'POST') {
        const { id, emoji } = await request.json();
        const row = await env.DB.prepare('SELECT reactions FROM messages WHERE id = ? AND user_id = ?').bind(id, user.id).first();
        if (!row) return err('Not found', 404);
        const map = JSON.parse(row.reactions || '{}');
        map[emoji] = (map[emoji] || 0) + 1;
        await env.DB.prepare('UPDATE messages SET reactions = ? WHERE id = ?').bind(JSON.stringify(map), id).run();
        return json({ reactions: map });
      }

      // Settings + BYOK keys
      if (path === '/api/settings' && method === 'GET') {
        const s = await env.DB.prepare('SELECT * FROM settings WHERE user_id = ?').bind(user.id).first();
        const keys = await decrypt(s.encrypted_keys, env.APP_SECRET);
        const safeKeys = Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, typeof v === 'string' ? v : { ...v, apiKey: v.apiKey ? '••••' + v.apiKey.slice(-4) : '' }]));
        return json({ settings: { ...s, push_subscription: undefined, encrypted_keys: undefined }, keys: safeKeys, vapidPublicKey: env.VAPID_PUBLIC_KEY || '' });
      }
      if (path === '/api/settings' && method === 'PATCH') {
        const b = await request.json();
        const allowed = ['language', 'theme', 'notifications', 'birthdate', 'anniversary', 'timezone', 'mood'];
        const sets = [], vals = [];
        for (const k of allowed) if (b[k] !== undefined) { sets.push(`${k} = ?`); vals.push(b[k]); }
        if (sets.length) await env.DB.prepare(`UPDATE settings SET ${sets.join(', ')} WHERE user_id = ?`).bind(...vals, user.id).run();
        return json({ ok: true });
      }
      if (path === '/api/settings/keys' && method === 'POST') {
        const b = await request.json();
        const s = await env.DB.prepare('SELECT encrypted_keys FROM settings WHERE user_id = ?').bind(user.id).first();
        const keys = await decrypt(s?.encrypted_keys, env.APP_SECRET);
        if (b.delete) { delete keys[b.delete]; if (keys.active === b.delete) keys.active = ''; }
        else {
          const provider = String(b.provider || '').toLowerCase();
          if (!['gemini', 'groq', 'openai', 'custom'].includes(provider)) return err('Unknown provider');
          const defaultModels = { gemini: 'gemini-3.8-flash', groq: 'llama-3.3-70b-versatile', openai: 'gpt-4o-mini', custom: '' };
          keys[provider] = { apiKey: String(b.apiKey || '').slice(0, 300), model: String(b.model || defaultModels[provider]).slice(0, 100), baseUrl: String(b.baseUrl || '').slice(0, 300) };
          keys.active = provider;
        }
        await env.DB.prepare('UPDATE settings SET encrypted_keys = ? WHERE user_id = ?').bind(await encrypt(keys, env.APP_SECRET), user.id).run();
        return json({ ok: true });
      }

      // Memory
      if (path === '/api/memories' && method === 'GET') {
        const rows = await env.DB.prepare('SELECT * FROM memories WHERE user_id = ? ORDER BY created_at DESC LIMIT 100').bind(user.id).all();
        return json({ memories: rows.results || [] });
      }
      if (path === '/api/memories' && method === 'POST') {
        const b = await request.json();
        await addMemory(env, user.id, String(b.content || ''), b.category || 'fact');
        return json({ ok: true }, 201);
      }
      if (parts[1] === 'memories' && parts[2] && method === 'DELETE') {
        await env.DB.prepare('DELETE FROM memories WHERE id = ? AND user_id = ?').bind(parts[2], user.id).run();
        return json({ ok: true });
      }

      // Stories
      if (path === '/api/stories' && method === 'GET') {
        const rows = await env.DB.prepare('SELECT * FROM stories WHERE user_id = ? ORDER BY created_at DESC LIMIT 30').bind(user.id).all();
        return json({ stories: rows.results || [] });
      }
      if (path === '/api/stories' && method === 'POST') {
        const b = await request.json();
        const s = { id: uid(), user_id: user.id, companion_id: b.companionId || '', media_key: String(b.mediaKey || ''), caption: String(b.caption || '').slice(0, 200), created_at: new Date().toISOString() };
        await env.DB.prepare('INSERT INTO stories (id, user_id, companion_id, media_key, caption, created_at) VALUES (?,?,?,?,?,?)')
          .bind(s.id, s.user_id, s.companion_id, s.media_key, s.caption, s.created_at).run();
        return json({ story: s }, 201);
      }

      // Test hook for real-device morning/push verification (set ALLOW_TEST_PROACTIVE=1 secret)
      if (path === '/api/proactive/test' && method === 'POST' && env.ALLOW_TEST_PROACTIVE === '1') {
        const b = await request.json().catch(() => ({}));
        const c = await env.DB.prepare('SELECT * FROM companions WHERE user_id = ?').bind(user.id).first();
        const r = await sendProactive(env, user.id, b.kind || 'morning', c);
        return json({ ok: r?.ok ?? false, push: r?.push ?? null });
      }

      // Notifications + push subscribe
      if (path === '/api/notifications' && method === 'GET') {
        const rows = await env.DB.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').bind(user.id).all();
        return json({ notifications: rows.results || [] });
      }
      if (path === '/api/notifications/clear' && method === 'POST') {
        await env.DB.prepare('DELETE FROM notifications WHERE user_id = ?').bind(user.id).run();
        return json({ ok: true });
      }
      if (path === '/api/push/subscribe' && method === 'POST') {
        const b = await request.json();
        await env.DB.prepare('UPDATE settings SET push_subscription = ? WHERE user_id = ?').bind(JSON.stringify(b.subscription || {}), user.id).run();
        return json({ ok: true });
      }

      // Media (KV)
      if (path === '/api/media/upload') return handleUpload(request, env, user.id);
      if (parts[1] === 'media' && parts[2]) return handleMedia(request, env, parts.slice(2).join('/'));

      return err('Not found', 404);
    } catch (e) {
      return err(e.message || 'Server error', 500);
    }
  },

  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(request, env) });
    return withCors(await this.route(request, env), request, env);
  },

  async scheduled(_event, env) {
    await runProactive(env);
  },
};
