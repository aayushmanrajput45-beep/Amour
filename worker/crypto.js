export function uid() {
  return crypto.randomUUID();
}

export function token(bytes = 24) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function aesKey(secret) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret || 'amour-dev-secret'));
  return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encrypt(obj, secret) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(JSON.stringify(obj));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(secret), data);
  return btoa(String.fromCharCode(...iv, ...new Uint8Array(cipher)));
}

export async function decrypt(b64, secret) {
  if (!b64) return {};
  try {
    const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: raw.slice(0, 12) },
      await aesKey(secret),
      raw.slice(12),
    );
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    return {};
  }
}
