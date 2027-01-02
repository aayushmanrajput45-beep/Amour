import { uid, token } from './crypto.js';

const COOKIE = 'amour_session';
const TTL = 60 * 60 * 24 * 30; // 30 days

export function cookieHeader(value, maxAge = TTL) {
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
}

export async function sendMagicLink(env, email, link, appLink) {
  if (!env.RESEND_API_KEY) return { devLink: link, devAppLink: appLink }; // free local testing, no email service
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM || 'Amour <onboarding@resend.dev>',
      to: [email],
      subject: 'Your Amour sign-in link 💗',
      html: `<p>Tap to open Amour:</p><p><a href="${appLink}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#ff6b9d;color:#fff;text-decoration:none;font-weight:600;">App me kholo 💗</a></p><p><a href="${link}">Browser me kholo</a></p><p>Link expires in 30 minutes. If you didn't ask for this, ignore it.</p>`,
    }),
  });
  if (!res.ok) throw new Error('Email could not be sent. Check RESEND_API_KEY.');
  return { sent: true };
}

export async function handleAuth(request, env, url) {
  const path = url.pathname;
  const origin = (env.APP_ORIGIN || request.headers.get('origin') || url.origin).trim().replace(/\/+$/, '');

  if (path === '/api/auth/request-link' && request.method === 'POST') {
    const { email } = await request.json();
    const clean = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return Response.json({ error: 'Enter a valid email' }, { status: 400 });
    const t = token();
    await env.DB.prepare('INSERT INTO magic_links (token, email, expires_at) VALUES (?,?,?)')
      .bind(t, clean, Date.now() + 30 * 60 * 1000).run();
    const result = await sendMagicLink(env, clean, `${origin}/?link=${t}`, `amour://auth?link=${t}`);
    return Response.json({ ok: true, ...result });
  }

  if (path === '/api/auth/verify' && request.method === 'POST') {
    const { token: t } = await request.json();
    const row = await env.DB.prepare('SELECT * FROM magic_links WHERE token = ?').bind(String(t || '')).first();
    if (!row || row.expires_at < Date.now()) return Response.json({ error: 'Link expired. Request a new one.' }, { status: 400 });
    await env.DB.prepare('DELETE FROM magic_links WHERE token = ?').bind(t).run();
    let user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(row.email).first();
    if (!user) {
      user = { id: uid(), email: row.email, created_at: new Date().toISOString() };
      await env.DB.prepare('INSERT INTO users (id, email, created_at) VALUES (?,?,?)')
        .bind(user.id, user.email, user.created_at).run();
      await env.DB.prepare('INSERT OR IGNORE INTO settings (user_id) VALUES (?)').bind(user.id).run();
      for (const [persona, name] of [['girlfriend', 'Aditi'], ['boyfriend', 'Arjun'], ['bestfriend', 'Riya']]) {
        await env.DB.prepare('INSERT INTO companions (id, user_id, persona, name, created_at) VALUES (?,?,?,?,?)')
          .bind(uid(), user.id, persona, name, user.created_at).run();
      }
    }
    const session = token();
    await env.DB.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?,?,?)')
      .bind(session, user.id, Date.now() + TTL * 1000).run();
    await env.KV.put(`session:${session}`, user.id, { expirationTtl: TTL });
    return Response.json({ user, session }, { headers: { 'set-cookie': cookieHeader(session) } });
  }

  if (path === '/api/auth/logout' && request.method === 'POST') {
    const t = getCookie(request, COOKIE);
    if (t) {
      await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(t).run();
      await env.KV.delete(`session:${t}`);
    }
    return Response.json({ ok: true }, { headers: { 'set-cookie': cookieHeader('', 0) } });
  }

  if (path === '/api/auth/me') {
    const user = await getUser(request, env);
    return Response.json({ user });
  }
  return null;
}

export function getCookie(request, name) {
  const c = request.headers.get('cookie') || '';
  return c.split(';').map((s) => s.trim()).find((s) => s.startsWith(name + '='))?.slice(name.length + 1) || '';
}

export async function getUser(request, env) {
  const bearer = (request.headers.get('authorization') || '').match(/^Bearer\s+(.+)$/i)?.[1] || '';
  const t = bearer || getCookie(request, COOKIE);
  if (!t) return null;
  let userId = await env.KV.get(`session:${t}`);
  if (!userId) {
    const row = await env.DB.prepare('SELECT * FROM sessions WHERE token = ? AND expires_at > ?')
      .bind(t, Date.now()).first();
    if (!row) return null;
    userId = row.user_id;
    await env.KV.put(`session:${t}`, userId, { expirationTtl: TTL });
  }
  return env.DB.prepare('SELECT id, email, created_at FROM users WHERE id = ?').bind(userId).first();
}
