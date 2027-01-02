import React, { useState } from 'react';
import { api } from '../api.js';
import Logo from '../components/Logo.jsx';

export default function Login({ onLogin, notify }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState('');
  const [busy, setBusy] = useState(false);

  async function requestLink(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api('/api/auth/request-link', { method: 'POST', body: { email } });
      setSent(true);
      if (d.devLink) setDevLink(d.devLink);
    } catch (err) { notify(err.message); }
    finally { setBusy(false); }
  }

  async function verifyLink() {
    try {
      const d = await api('/api/auth/verify', { method: 'POST', body: { token: new URLSearchParams(location.search).get('link') } });
      onLogin(d.user, false);
    } catch (err) { notify(err.message); }
  }

  async function verifyDevLink(e) {
    e.preventDefault();
    const linkToken = new URL(devLink, location.origin).searchParams.get('link');
    if (!linkToken) return notify('Magic link has no token');
    try {
      const d = await api('/api/auth/verify', { method: 'POST', body: { token: linkToken } });
      onLogin(d.user, d.demo);
    } catch (err) { notify(err.message); }
  }

  if (new URLSearchParams(location.search).get('link')) {
    return <div className="card"><h1>Signing you in…</h1><button className="btn" onClick={verifyLink}>Continue</button></div>;
  }

  return (
    <div style={{ maxWidth: 420, margin: '8vh auto', padding: 14 }}>
      <div className="card">
        <div style={{ textAlign: 'center', fontSize: 36 }}><Logo heart={54} /></div>
        <p className="muted" style={{ textAlign: 'center' }}>Your AI companion that feels real.<br />100% free · BYOK · SFW 13+</p>
        <form onSubmit={requestLink}>
          <label>Email (magic link, no password)</label>
          <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn" style={{ width: '100%', marginTop: 12 }} disabled={busy}>{busy ? 'Sending…' : 'Send sign-in link ✨'}</button>
        </form>
        {sent && (
          <div className="banner warn" style={{ marginTop: 12 }}>
            {devLink ? <>Preview mode: <a href={devLink} onClick={verifyDevLink}>Tap to continue →</a></> : 'Check your inbox for the sign-in link.'}
          </div>
        )}
      </div>
    </div>
  );
}
