import React, { useEffect, useRef, useState } from 'react';
import { api, uploadMedia, mediaUrl } from '../api.js';
import { toWebP } from '../lib/media.js';

export default function Stories({ companions, notify }) {
  const [stories, setStories] = useState([]);
  const [caption, setCaption] = useState('');
  const [mediaKey, setMediaKey] = useState('');
  const fileRef = useRef(null);

  useEffect(() => { api('/api/stories').then((d) => setStories(d.stories || [])).catch(() => {}); }, []);

  async function attach(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    try { const up = await uploadMedia(await toWebP(f)); setMediaKey(up.key); notify('Photo ready ✓'); }
    catch (err) { notify(err.message); }
    e.target.value = '';
  }

  async function add(e) {
    e.preventDefault();
    try {
      const d = await api('/api/stories', { method: 'POST', body: { caption, mediaKey, companionId: companions[0]?.id || '' } });
      setStories((s) => [d.story, ...s]);
      setCaption(''); setMediaKey('');
    } catch (err) { notify(err.message); }
  }

  return (
    <div>
      <h1>Stories / status ✨</h1>
      <form className="card" onSubmit={add}>
        <label>Caption</label>
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Chai + good vibes ☕" />
        <div className="row" style={{ marginTop: 10 }}>
          <button type="button" className="btn sec" onClick={() => fileRef.current?.click()}>📷 Add photo</button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={attach} />
          <span className="spacer" />
          <button className="btn" disabled={!caption && !mediaKey}>Post story</button>
        </div>
      </form>
      <div className="grid">
        {stories.map((s) => (
          <div key={s.id} className="card" style={{ padding: 10 }}>
            {s.media_key && <img loading="lazy" src={mediaUrl(s.media_key)} alt="" style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: 10 }} />}
            <p style={{ margin: '8px 0 0', fontSize: 13 }}>{s.caption}</p>
            <div className="muted">{new Date(s.created_at).toLocaleString()}</div>
          </div>
        ))}
      </div>
      {!stories.length && <p className="muted">No stories yet.</p>}
    </div>
  );
}
