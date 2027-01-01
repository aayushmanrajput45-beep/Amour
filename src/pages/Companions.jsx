import React, { useState } from 'react';
import { api, mediaUrl } from '../api.js';
import { PERSONAS, LANGUAGES } from '../../data/personas.js';

export default function Companions({ companions, active, onPick, onChange, notify }) {
  const [name, setName] = useState('');
  const [persona, setPersona] = useState('custom');
  const [language, setLanguage] = useState('hinglish');
  const [customPrompt, setCustomPrompt] = useState('');

  async function create(e) {
    e.preventDefault();
    try {
      const d = await api('/api/companions', { method: 'POST', body: { name: name || 'My Companion', persona, language, customPrompt } });
      onChange([...companions, d.companion]);
      setName(''); setCustomPrompt('');
      notify('Companion created ✨');
    } catch (err) { notify(err.message); }
  }

  async function update(c, patch) {
    try {
      await api('/api/companions/' + c.id, { method: 'PATCH', body: patch });
      onChange(companions.map((x) => x.id === c.id ? { ...x, ...patch } : x));
      notify('Saved');
    } catch (err) { notify(err.message); }
  }

  async function remove(c) {
    try {
      await api('/api/companions/' + c.id, { method: 'DELETE' });
      onChange(companions.filter((x) => x.id !== c.id));
    } catch (err) { notify(err.message); }
  }

  return (
    <div>
      <h1>Companions</h1>
      {companions.map((c) => (
        <div key={c.id} className="card">
          <div className="row">
            <div className="avatar">{c.photo_key ? <img loading="lazy" src={mediaUrl(c.photo_key)} alt={c.name} /> : <span>{{ girlfriend: '💗', boyfriend: '🫶', bestfriend: '✨', custom: '💫' }[c.persona] || '💗'}</span>}</div>
            <div><b>{c.name}</b><div className="muted">{PERSONAS[c.persona]?.short || 'Your own companion'}</div></div>
            <span className="spacer" />
            <button className="btn sm" onClick={() => onPick(c)}>Chat</button>
          </div>
          <label>Language</label>
          <select value={c.language || 'hinglish'} onChange={(e) => update(c, { language: e.target.value })}>
            {Object.entries(LANGUAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {c.persona === 'custom' && <button className="btn sm sec" style={{ marginTop: 10 }} onClick={() => remove(c)}>Delete</button>}
        </div>
      ))}

      <form className="card" onSubmit={create}>
        <h2>Create a custom companion ✨</h2>
        <label>Name</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Meera" />
        <label>Base vibe</label>
        <select value={persona} onChange={(e) => setPersona(e.target.value)}>
          <option value="custom">Cute & supportive (SFW)</option>
          <option value="girlfriend">Girlfriend tone</option>
          <option value="boyfriend">Boyfriend tone</option>
          <option value="bestfriend">Bestfriend tone</option>
        </select>
        <label>Language</label>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          {Object.entries(LANGUAGES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <label>Extra traits (optional, SFW)</label>
        <textarea rows="2" value={customPrompt} onChange={(e) => setCustomPrompt(e.target.value)} placeholder="Loves chai, jokes, and late-night study talks" />
        <button className="btn" style={{ marginTop: 10 }}>Create</button>
      </form>
    </div>
  );
}
