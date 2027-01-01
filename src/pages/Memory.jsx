import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Memory({ notify }) {
  const [items, setItems] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => { api('/api/memories').then((d) => setItems(d.memories || [])).catch(() => {}); }, []);

  async function add(e) {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await api('/api/memories', { method: 'POST', body: { content: text } });
      setItems((m) => [{ id: 'm' + Date.now(), content: text, category: 'fact', created_at: new Date().toISOString() }, ...m]);
      setText('');
      notify('Remembered ✓');
    } catch (err) { notify(err.message); }
  }

  async function del(id) {
    await api('/api/memories/' + id, { method: 'DELETE' }).catch(() => {});
    setItems((m) => m.filter((x) => x.id !== id));
  }

  return (
    <div>
      <h1>Long-term memory 🧠</h1>
      <div className="banner">Your companion learns from chat ("my name is…", "I like…", "my birthday is…") and stores it in D1 + free Cloudflare Vectorize for fast search.</div>
      <form className="card" onSubmit={add}>
        <label>Teach me something</label>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="My name is Ayaan, I love chai" />
        <button className="btn" style={{ marginTop: 10 }}>Remember</button>
      </form>
      {items.map((m) => (
        <div key={m.id} className="card row">
          <div><span className="badge">{m.category}</span> <span>{m.content}</span></div>
          <span className="spacer" /><button className="btn sm sec" onClick={() => del(m.id)}>Delete</button>
        </div>
      ))}
      {!items.length && <p className="muted">No memories yet. Just chat naturally!</p>}
    </div>
  );
}
