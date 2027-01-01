import React, { useEffect, useState } from 'react';
import { api, mediaUrl } from '../api.js';

export default function Home({ user, demo, companions, active, settings, onGo, onPick, notify }) {
  const [notes, setNotes] = useState([]);
  useEffect(() => { api('/api/notifications').then((d) => setNotes(d.notifications || [])).catch(() => {}); }, []);

  const hour = new Date().getHours();
  const hi = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div>
      {demo && <div className="banner warn"><b>Preview mode</b> — click around freely. For real AI, memory, R2 images and push, connect the free Cloudflare Worker (see README).</div>}
      <div className="card">
        <h1>{hi}, {user.email.split('@')[0]} 💗</h1>
        <p className="muted">Your companions are ready. Pick someone to talk to — Hinglish, English, or any language.</p>
        <div className="row wrap">
          <button className="btn" onClick={() => onGo('Chat')}>Open chat ➤</button>
          <button className="btn sec" onClick={() => onGo('Companions')}>Customize</button>
        </div>
      </div>

      {notes.length > 0 && (
        <div className="card">
          <h2>From your companions ✨</h2>
          {notes.slice(0, 5).map((n) => <p key={n.id} className="muted" style={{ margin: '6px 0' }}>💗 {n.body}</p>)}
          <button className="btn sm sec" onClick={() => api('/api/notifications/clear', { method: 'POST' }).then(() => setNotes([]))}>Mark read</button>
        </div>
      )}

      <h2>Your companions</h2>
      <div className="grid">
        {companions.map((c) => (
          <button key={c.id} className="card" style={{ textAlign: 'left', padding: 14 }} onClick={() => { onPick(c); onGo('Chat'); }}>
            <div className="avatar" style={{ marginBottom: 8 }}>
              {c.photo_key ? <img loading="lazy" src={mediaUrl(c.photo_key)} alt={c.name} /> : <span>{{ girlfriend: '💗', boyfriend: '🫶', bestfriend: '✨', custom: '💫' }[c.persona] || '💗'}</span>}
            </div>
            <b>{c.name}</b>
            <div className="muted">{c.persona}</div>
          </button>
        ))}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h2>Your bond</h2>
        <div className="row wrap">
          <span className="badge">Level {settings.relationship_level || 1}</span>
          <span className="badge">Cuteness {settings.cuteness || 0}/100</span>
          <span className="badge">Mood: {settings.mood || 'neutral'}</span>
          <span className="spacer" />
          <button className="btn sm sec" onClick={() => onGo('Bond')}>View bond</button>
        </div>
      </div>
    </div>
  );
}
