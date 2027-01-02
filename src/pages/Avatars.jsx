import React, { useMemo, useState } from 'react';
import { poseManifest, imagePrompt, avatarUrl } from '../../data/poses.js';

const PAGE = 12; // never render/load 100+ poses at once

// Gallery tile: GitHub thumb via jsDelivr CDN. If the owner has not uploaded
// that file yet, the image errors and we show the prompt card instead —
// never a broken-image icon.
function PoseCard({ entry, notify, onPrompt }) {
  const [failed, setFailed] = useState(false);
  const p = imagePrompt(entry);
  return (
    <div className="pose" title={p}>
      {!failed ? (
        <img loading="lazy" src={avatarUrl(entry.thumbKey)} alt={`${entry.id} pose`} onError={() => setFailed(true)} />
      ) : (
        <div style={{ padding: 10, fontSize: 12, color: 'var(--muted)', height: '100%', overflow: 'hidden' }}>
          <b>{entry.outfit}</b><br />{entry.pose}
        </div>
      )}
      <span>{entry.id}</span>
      <button className="btn sm sec" style={{ position: 'absolute', top: 6, right: 6 }} onClick={() => { onPrompt(p); navigator.clipboard?.writeText(p); notify('Prompt copied ✓'); }}>Copy prompt</button>
    </div>
  );
}

export default function Avatars({ companion, notify }) {
  const persona = companion.persona === 'custom' ? 'girlfriend' : companion.persona;
  const all = useMemo(() => poseManifest(persona), [persona]);
  const [page, setPage] = useState(0);
  const [prompt, setPrompt] = useState('');
  const visible = all.slice(page * PAGE, (page + 1) * PAGE);

  return (
    <div>
      <h1>{companion.name}'s poses</h1>
      <div className="banner">
        {all.length} poses served from the GitHub repo (jsDelivr CDN) — owner uploads WebP files
        named <b>001.webp</b>–<b>300.webp</b> to <b>avatars/{persona}/</b> (thumbs in <b>thumbs/</b>).
        See <b>docs/IMAGE_PROMPTS.md</b>. Missing file? You get the prompt card below, not a broken image.
        Gallery shows {PAGE} at a time; thumbnails lazy-load.
      </div>
      <div className="card row wrap">
        <span className="muted">Photos live on GitHub, not uploaded here. Chat photo attach is separate and unchanged.</span>
        <span className="spacer" />
        <button className="btn sm sec" onClick={() => setPage((p) => (p + 1) % Math.ceil(all.length / PAGE))}>Next {PAGE} →</button>
      </div>
      <div className="grid">
        {visible.map((entry) => <PoseCard key={entry.id} entry={entry} notify={notify} onPrompt={setPrompt} />)}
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
