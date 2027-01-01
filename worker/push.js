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

// Manual HKDF (RFC 5869) on HMAC-SHA256 — no WebCrypto HKDF re-Extract surprises.
// Extract(PRK) = HMAC(salt, IKM);  Expand(PRK, info, L): T(i) = HMAC(PRK, T(i-1) || info || i)
async function hmacSha256(keyBytes, dataBytes) {
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, dataBytes));
}
async function hkdfExtract(salt, ikm) {
  return hmacSha256(salt, ikm);
}
async function hkdfExpand(prk, info, length) {
  const out = [];
  let t = new Uint8Array(0);
  let produced = 0;
  for (let counter = 1; produced < length; counter++) {
    t = await hmacSha256(prk, concat(t, info, new Uint8Array([counter])));
    out.push(t);
    produced += t.length;
  }
  return concat(...out).slice(0, length);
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

// Never leak subscription/VAPID key material into returned status text.
function scrub(text, secrets) {
  let s = String(text || '');
  for (const sec of secrets) if (sec) s = s.split(String(sec)).join('[hidden]');
  return s.slice(0, 200);
}

// Returns { ok, status, text } — HTTP status + short push-service response text.
// On network/crypto failure: { ok:false, status:0, text:'', error } (scrubbed).
export async function sendPush(subscription, payload, env) {
  let secrets = [];
  try {
    const sub = typeof subscription === 'string' ? JSON.parse(subscription) : subscription;
    secrets = [sub?.keys?.p256dh, sub?.keys?.auth, env?.VAPID_PRIVATE_KEY, env?.VAPID_PUBLIC_KEY].filter(Boolean);
    if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
      return { ok: false, status: 0, text: 'invalid subscription (missing endpoint/keys)' };
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const local = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const localPub = new Uint8Array(await crypto.subtle.exportKey('raw', local.publicKey));
    const uaPub = unb64u(String(sub.keys.p256dh).trim());
    const uaAuth = unb64u(String(sub.keys.auth).trim());

    const ecdhKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: ecdhKey }, local.privateKey, 256));

    // RFC 8291 stage 1: secret = HKDF-Expand(HKDF-Extract(auth_secret, shared),
    //                                         "WebPush: info\0" || receiver_pub || sender_pub, 32)
    const secret = await hkdfExpand(
      await hkdfExtract(uaAuth, shared),
      concat(enc('WebPush: info\0'), uaPub, localPub),
      32,
    );
    // Stage 2: PRK = HKDF-Extract(salt, secret) — once only.
    const prk = await hkdfExtract(salt, secret);
    // CEK/NONCE: sirf HKDF-Expand(PRK, info + 0x00) — dobara Extract(salt) nahi.
    const cek = await hkdfExpand(prk, concat(enc('Content-Encoding: aes128gcm'), new Uint8Array([0])), 16);
    const nonce = await hkdfExpand(prk, concat(enc('Content-Encoding: nonce'), new Uint8Array([0])), 12);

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
    const text = await res.text().catch(() => '');
    return { ok: res.ok, status: res.status, text: scrub(text, secrets) };
  } catch (e) {
    return { ok: false, status: 0, text: '', error: scrub(`${e?.name || 'Error'}: ${e?.message || String(e)}`, secrets) };
  }
}
