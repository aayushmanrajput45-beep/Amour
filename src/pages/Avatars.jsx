import React, { useMemo, useRef, useState } from 'react';
import { poseManifest, imagePrompt } from '../../data/poses.js';
import { api, uploadMedia, mediaUrl } from '../api.js';
import { toWebP } from '../lib/media.js';

const PAGE = 12; // never render/load 100+ poses at once

export default function Avatars({ companion, onChange, notify }) {
  const all = useMemo(() => poseManifest(companion.persona === 'custom' ? 'girlfriend' : companion.persona), [companion.persona]);
  const [page, setPage] = useState(0);
  const [prompt, setPrompt] = useState('');
  const fileRef = useRef(null);
  const visible = all.slice(page * PAGE, (page + 1) * PAGE);

  async function uploadPhoto(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const up = await uploadMedia(await toWebP(f, 720));
      await api('/api/companions/' + companion.id + '/photo', { method: 'POST', body: { key: up.key } });
      const c = { ...companion, photo_key: up.key };
      onChange(c);
      notify('Photo saved to KV ✓');
    } catch (err) { notify(err.message); }
    e.target.value = '';
  }

  return (
    <div>
      <h1>{companion.name}'s poses</h1>
      <div className="banner">
        {all.length} ready-to-use image prompts (WebP/AVIF slots on Cloudflare KV). No images generated in v1 —
        see <b>docs/IMAGE_PROMPTS.md</b>. Gallery shows {PAGE} at a time; thumbnails lazy-load.
      </div>
      <div className="card row wrap">
        <button className="btn sec" onClick={() => fileRef.current?.click()}>📷 Upload your photo</button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={uploadPhoto} />
        <span className="spacer" />
        <button className="btn sm sec" onClick={() => setPage((p) => (p + 1) % Math.ceil(all.length / PAGE))}>Next {PAGE} →</button>
      </div>
      {companion.photo_key && <div className="card row"><img loading="lazy" src={mediaUrl(companion.photo_key)} alt="profile" style={{ width: 72, borderRadius: 12 }} /> <span className="muted">Current profile photo</span></div>}
      <div className="grid">
        {visible.map((entry) => {
          const p = imagePrompt(entry);
          return (
            <div key={entry.id} className="pose" title={p}>
              <div style={{ padding: 10, fontSize: 12, color: 'var(--muted)', height: '100%', overflow: 'hidden' }}>
                <b>{entry.outfit}</b><br />{entry.pose}
              </div>
              <span>{entry.id}</span>
              <button className="btn sm sec" style={{ position: 'absolute', top: 6, right: 6 }} onClick={() => { setPrompt(p); navigator.clipboard?.writeText(p); notify('Prompt copied ✓'); }}>Copy prompt</button>
            </div>
          );
        })}
      </div>
      <div className="row" style={{ marginTop: 10 }}>
        <button className="btn sm sec" onClick={() => setPage(Math.max(0, page - 1))}>← Prev</button>
        <span className="muted">Page {page + 1} / {Math.ceil(all.length / PAGE)}</span>
        <button className="btn sm sec" onClick={() => setPage(Math.min(Math.ceil(all.length / PAGE) - 1, page + 1))}>Next →</button>
      </div>
      {prompt && <div className="card"><h3>Image prompt</h3><p className="muted">{prompt}</p></div>}
    </div>
  );
}
