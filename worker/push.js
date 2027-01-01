// Web Push (RFC 8291 aes128gcm + VAPID ES256) using only free Cloudflare Web Crypto.
const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), (c) => c.charCodeAt(0));
const enc = (s) => new TextEncoder().encode(s);

const concat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) { out.set(p, i); i += p.length; }
  return out;
};

async function hkdf(ikm, salt, info, length) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8,
  ));
}

async function vapidAuth(endpoint, env) {
  if (!env.VAPID_PRIVATE_KEY || !env.VAPID_PUBLIC_KEY) return null;
  const pub = unb64u(env.VAPID_PUBLIC_KEY);
  const priv = unb64u(env.VAPID_PRIVATE_KEY);
  const jwk = {
    kty: 'EC', crv: 'P-256',
    x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), d: b64u(priv),
  };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const header = b64u(enc(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(enc(JSON.stringify({ aud: new URL(endpoint).origin, exp, sub: env.VAPID_SUBJECT || 'mailto:amour@example.com' })));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc(`${header}.${body}`)));
  const t = `${header}.${body}.${b64u(sig)}`;
  const k = b64u(pub);
  return { authorization: `vapid t=${t}, k=${k}` };
}

export async function sendPush(subscription, payload, env) {
  try {
    const sub = typeof subscription === 'string' ? JSON.parse(subscription) : subscription;
    if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) return false;

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const local = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const localPub = new Uint8Array(await crypto.subtle.exportKey('raw', local.publicKey));
    const uaPub = unb64u(sub.keys.p256dh);
    const uaAuth = unb64u(sub.keys.auth);

    const ecdhKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: ecdhKey }, local.privateKey, 256));
    const prk = await hkdf(concat(shared, uaAuth), salt, concat(enc('WebPush: info\0'), uaPub, localPub), 32);
    const cek = await hkdf(prk, salt, enc('Content-Encoding: aes128gcm'), 16);
    const nonce = await hkdf(prk, salt, enc('Content-Encoding: nonce'), 12);

    const plain = concat(enc(JSON.stringify(payload)), new Uint8Array([0x02]));
    const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), plain));
    const rs = new Uint8Array([0, 0, 0x10, 0x00]); // 4096
    const body = concat(salt, rs, new Uint8Array([localPub.length]), localPub, cipher);

    const vapid = await vapidAuth(sub.endpoint, env);
    const res = await fetch(sub.endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/octet-stream',
        'content-encoding': 'aes128gcm',
        ttl: '86400',
        ...(vapid || {}),
      },
      body,
    });
    return res.ok || res.status === 201;
  } catch {
    return false;
  }
}
