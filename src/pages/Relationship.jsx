import React, { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { confettiHearts } from '../lib/fx.js';

const GIFTS = ['🌹', '🍫', '☕', '🧸', '💌', '🎂', '✨', '🎁'];

// Number count-up (page khulte hi 0 se target tak). Reduced-motion par turant final.
function useCountUp(target, ms = 900) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setVal(target);
      return undefined;
    }
    let cancelled = false;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t) => {
      if (cancelled) return;
      const p = Math.min(1, (t - t0) / ms);
      setVal(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelled = true; cancelAnimationFrame(raf); };
  }, [target, ms]);
  return val;
}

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
  const shownLevel = useCountUp(level);
  const shownCute = useCountUp(cuteness);
  // Full-screen celebration sirf asal level-up par (har render par nahi).
  const prevLevelRef = useRef(null);
  useEffect(() => {
    if (prevLevelRef.current != null && level > prevLevelRef.current) confettiHearts(40);
    prevLevelRef.current = level;
  }, [level]);

  return (
    <div>
      <h1>Your bond 💗</h1>
      <div className="card">
        <div className="row">
          <h2 style={{ flex: 1 }}>Relationship level {shownLevel}</h2>
          <svg className="love-heart" width="44" height="44" viewBox="0 0 128 128" aria-hidden="true">
            <defs>
              <clipPath id="loveClip"><rect className="love-fill-rect" x="0" y="0" width="128" height="128" /></clipPath>
            </defs>
            <path d="M64 98C40 82 24 68 24 50c0-12 9-21 20-21 8 0 15 4 20 11 5-7 12-11 20-11 11 0 20 9 20 21 0 18-16 32-40 48z" fill="none" stroke="var(--border)" strokeWidth="7" />
            <path d="M64 98C40 82 24 68 24 50c0-12 9-21 20-21 8 0 15 4 20 11 5-7 12-11 20-11 11 0 20 9 20 21 0 18-16 32-40 48z" fill="var(--accent)" clipPath="url(#loveClip)" />
          </svg>
        </div>
        <div className="bar"><i style={{ width: Math.min(100, level * 2) + '%' }} /></div>
        <p className="muted">Grows naturally as you chat. Anniversaries are celebrated by your companion.</p>
      </div>
      <div className="card">
        <h2>Cuteness / flirty meter {shownCute}/100</h2>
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
