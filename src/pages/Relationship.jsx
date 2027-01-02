import React from 'react';
import { api } from '../api.js';
import { confettiHearts } from '../lib/fx.js';

const GIFTS = ['🌹', '🍫', '☕', '🧸', '💌', '🎂', '✨', '🎁'];

export default function Relationship({ settings, companions, onChange, notify }) {
  async function setMood(mood) {
    try {
      await api('/api/settings', { method: 'PATCH', body: { mood } });
      onChange({ ...settings, mood });
      notify('Mood updated');
    } catch (err) { notify(err.message); }
  }

  async function gift(emoji) {
    try {
      await api('/api/memories', { method: 'POST', body: { content: `Gifted ${emoji} to ${companions[0]?.name || 'companion'}`, category: 'gift' } });
      notify(`Gift sent ${emoji} 💗`);
      confettiHearts();
    } catch (err) { notify(err.message); }
  }

  const level = settings.relationship_level || 1;
  const cuteness = settings.cuteness || 0;

  return (
    <div>
      <h1>Your bond 💗</h1>
      <div className="card">
        <h2>Relationship level {level}</h2>
        <div className="bar"><i style={{ width: Math.min(100, level * 2) + '%' }} /></div>
        <p className="muted">Grows naturally as you chat. Anniversaries are celebrated by your companion.</p>
      </div>
      <div className="card">
        <h2>Cuteness / flirty meter {cuteness}/100</h2>
        <div className="bar"><i style={{ width: cuteness + '%' }} /></div>
        <p className="muted">Always SFW & 13+. Bestfriend stays pure friendship.</p>
      </div>
      <div className="card">
        <h2>Mood</h2>
        <div className="row wrap">
          {['good', 'neutral', 'bad'].map((m) => <button key={m} className={'btn sm ' + (settings.mood === m ? '' : 'sec')} onClick={() => setMood(m)}>{{ good: '😊 Good day', neutral: '🙂 Okay', bad: '😔 Bad day' }[m]}</button>)}
        </div>
        <p className="muted" style={{ marginTop: 8 }}>Companion softens their tone on bad days.</p>
      </div>
      <div className="card">
        <h2>Send a little gift 🎁</h2>
        <div className="row wrap">{GIFTS.map((g) => <button key={g} className="icon-btn" onClick={() => gift(g)}>{g}</button>)}</div>
      </div>
    </div>
  );
}
