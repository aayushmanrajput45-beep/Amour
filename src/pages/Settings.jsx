import React, { useState } from 'react';
import { api } from '../api.js';
import { LANGUAGES } from '../../data/personas.js';

const PROVIDERS = {
  gemini: { label: 'Gemini (free tier)', model: 'gemini-3.8-flash', baseUrl: '' },
  groq: { label: 'Groq (free tier)', model: 'llama-3.3-70b-versatile', baseUrl: '' },
  openai: { label: 'OpenAI (paid, your key)', model: 'gpt-4o-mini', baseUrl: '' },
  custom: { label: 'Custom OpenAI-compatible endpoint', model: '', baseUrl: '' },
};

function urlB64ToUint8Array(s) {
  const pad = '='.repeat((4 - s.length % 4) % 4);
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export default function Settings({ settings, onChange, notify }) {
  const [provider, setProvider] = useState('gemini');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(PROVIDERS.gemini.model);
  const [baseUrl, setBaseUrl] = useState('');
  const [vapidKey, setVapidKey] = useState('');

  React.useEffect(() => {
    api('/api/settings').then((d) => {
      onChange(d.settings || {});
      setVapidKey(d.vapidPublicKey || '');
    }).catch(() => {});
  }, []);

  function pickProvider(p) {
    setProvider(p);
    setModel(PROVIDERS[p].model);
    setBaseUrl(PROVIDERS[p].baseUrl);
  }

  async function saveKey(e) {
    e.preventDefault();
    try {
      await api('/api/settings/keys', { method: 'POST', body: { provider, apiKey, model, baseUrl } });
      setApiKey('');
      notify('Key saved encrypted ✓');
    } catch (err) { notify(err.message); }
  }

  async function patch(k, v) {
    try {
      await api('/api/settings', { method: 'PATCH', body: { [k]: v } });
      onChange({ ...settings, [k]: v });
    } catch (err) { notify(err.message); }
  }

  async function enablePush() {
    if (!('serviceWorker' in navigator)) return notify('Push not supported in this browser (serviceWorker missing)');
    const cleanKey = String(vapidKey || '').trim();
    if (!cleanKey) return notify('Push needs VAPID keys on the server (free) — server VAPID_PUBLIC_KEY is empty');
    let appKey;
    try {
      appKey = urlB64ToUint8Array(cleanKey);
    } catch (e) {
      return notify(`Invalid VAPID public key on server (cannot decode): ${e.name}: ${e.message}`);
    }
    if (appKey.length !== 65) {
      return notify(`Invalid VAPID public key on server: decoded length ${appKey.length} bytes, expected 65. Please set a fresh free VAPID_PUBLIC_KEY and redeploy.`);
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (sub) {
        const oldRaw = sub.options?.applicationServerKey;
        const oldBytes = oldRaw ? (oldRaw instanceof Uint8Array ? oldRaw : new Uint8Array(oldRaw)) : null;
        const matches = !!oldBytes && oldBytes.length === appKey.length && oldBytes.every((v, i) => v === appKey[i]);
        if (!matches) {
          await sub.unsubscribe();
          sub = null;
        }
      }
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: appKey });
      await api('/api/push/subscribe', { method: 'POST', body: { subscription: sub } });
      notify('Push notifications on 🔔');
    } catch (err) { notify(`${err.name || 'Error'}: ${err.message || String(err)}`); }
  }

  return (
    <div>
      <h1>Settings</h1>
      <div className="banner">Amour has <b>no built-in paid model</b>. Add your own free-tier key (Gemini or Groq) to chat. Keys are encrypted at rest.</div>

      <form className="card" onSubmit={saveKey}>
        <h2>Your AI key (BYOK)</h2>
        <label>Provider</label>
        <select value={provider} onChange={(e) => pickProvider(e.target.value)}>
          {Object.entries(PROVIDERS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <label>API key</label>
        <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste your own key" required />
        <label>Model (optional)</label>
        <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="default" />
        {provider === 'custom' && <><label>Base URL</label><input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://your-endpoint/v1" required /></>}
        <button className="btn" style={{ marginTop: 10 }}>Save key</button>
      </form>

      <div className="card">
        <h2>App</h2>
        <label>Default language</label>
        <select value={settings.language || 'hinglish'} onChange={(e) => patch('language', e.target.value)}>
          {Object.entries(LANGUAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label>Theme</label>
        <select value={settings.theme || 'dark'} onChange={(e) => patch('theme', e.target.value)}>
          <option value="dark">Dark</option><option value="light">Light</option>
        </select>
        <label>Proactive messages (morning / night / check-ins)</label>
        <select value={String(settings.notifications ?? 1)} onChange={(e) => patch('notifications', Number(e.target.value))}>
          <option value="1">On</option><option value="0">Off</option>
        </select>
        <div className="row wrap" style={{ marginTop: 10 }}>
          <button className="btn sec" onClick={enablePush}>Enable push notifications 🔔</button>
          <button className="btn sec" onClick={() => api('/api/proactive/test', { method: 'POST', body: { kind: 'morning' } })
            .then(() => notify('Test morning message sent — check notifications 🔔'))
            .catch((e) => notify(e.message))}>Test morning message</button>
        </div>
      </div>

      <div className="card">
        <h2>Dates & timezone</h2>
        <label>Birthday (for birthday wishes)</label><input type="date" value={settings.birthdate || ''} onChange={(e) => patch('birthdate', e.target.value)} />
        <label>Anniversary</label><input type="date" value={settings.anniversary || ''} onChange={(e) => patch('anniversary', e.target.value)} />
        <label>Timezone</label><input value={settings.timezone || 'Asia/Kolkata'} onChange={(e) => patch('timezone', e.target.value)} />
      </div>
    </div>
  );
}
