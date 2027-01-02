import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api, uploadMedia, mediaUrl } from '../api.js';
import { speak, listen, speechSupported } from '../lib/speech.js';
import { toWebP } from '../lib/media.js';
import VirtualList from './VirtualList.jsx';
import { burstAt, burstHearts, confettiHearts, flyHeart, popBigHeart, reducedMotion, rmsToScale } from '../lib/fx.js';

const HEART_D = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
const FLOAT_HEARTS = [
  { left: '15%', size: 11, delay: '0s', color: '#ffffffcc' },
  { left: '33%', size: 14, delay: '0.7s', color: '#ffb3c9' },
  { left: '51%', size: 10, delay: '1.3s', color: '#ffffff' },
  { left: '67%', size: 13, delay: '1.9s', color: '#ff8fb3cc' },
  { left: '82%', size: 11, delay: '2.6s', color: '#ffffffb3' },
];

const STICKERS = ['💗', '🥰', '😂', '🫶', '✨', '☕', '🌙', '🎉', '😭', '🤝'];
const REACTS = ['💗', '😂', '🫶', '✨'];

export default function ChatView({ companion, onState, notify }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [tray, setTray] = useState('');
  const [sig, setSig] = useState(0);
  const fileRef = useRef(null);
  const listening = useRef(false);
  const levelRef = useRef(null); // level-up confetti ke liye pichhla level
  const stopListenRef = useRef(null);
  const meterRef = useRef(null);
  const barsRef = useRef(null);
  const lastTapRef = useRef(0);
  const aliveIO = useRef(null);
  const [viewer, setViewer] = useState(null);
  // Living photo: off-screen ho to uski animations pause.
  const aliveRef = useCallback((el) => {
    if (!el) return;
    if (!aliveIO.current && typeof IntersectionObserver !== 'undefined') {
      aliveIO.current = new IntersectionObserver((entries) => {
        entries.forEach((en) => en.target.classList.toggle('paused', !en.isIntersecting));
      }, { threshold: 0.02 });
    }
    aliveIO.current?.observe(el);
  }, []);

  useEffect(() => () => {
    stopMeter();
    try { stopListenRef.current?.(); } catch {}
    aliveIO.current?.disconnect();
  }, []);

  useEffect(() => {
    if (!viewer) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setViewer(null); };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prevOverflow; };
  }, [viewer]);

  useEffect(() => {
    setMessages([]);
    api(`/api/companions/${companion.id}/messages?limit=40`).then((d) => {
      setMessages(d.messages || []);
      setSig((s) => s + 1);
    }).catch((e) => notify(e.message));
  }, [companion.id]);

  async function send(kind = 'text', overrideText = '', mediaKey = '') {
    const body = (overrideText || text).trim();
    if ((!body && !mediaKey) || busy) return;
    setText('');
    setBusy(true);
    const now = new Date().toISOString();
    setMessages((m) => [...m, { id: 'tmp-' + Date.now(), role: 'user', text: body, kind, media_key: mediaKey, reactions: '{}', created_at: now }]);
    setSig((s) => s + 1);
    // Ek chhota heart user bubble se Aditi ki photo ki taraf udta hai (ek time par ek hi).
    if (companion.persona === 'girlfriend') {
      requestAnimationFrame(() => {
        const mine = document.querySelectorAll('.msg.me');
        const boxes = document.querySelectorAll('.photo-box.shine');
        flyHeart(mine[mine.length - 1], boxes[boxes.length - 1] || document.querySelector('.chat .banner'));
      });
    }
    try {
      const d = await api('/api/chat', { method: 'POST', body: { companionId: companion.id, text: body, kind, mediaKey } });
      if (d.state) {
        onState?.(d.state);
        const lv = d.state.level;
        if (lv != null && levelRef.current != null && lv > levelRef.current) confettiHearts();
        if (lv != null) levelRef.current = lv;
      }
      // Girlfriend multi-bubble: '|||' wale reply alag-alag bubbles me dikhao (khaali nahi).
      const parts = (Array.isArray(d.bubbles) && d.bubbles.length ? d.bubbles : (companion.persona === 'girlfriend' ? String(d.reply || '').split('|||').map((s) => s.trim()).filter(Boolean) : [d.reply]));
      setMessages((m) => [...m, ...parts.map((t, i) => ({
        id: 'r-' + Date.now() + '-' + i, role: 'assistant', text: t,
        kind: i === 0 && d.pose ? 'image' : 'text', media_key: i === 0 ? d.pose?.key || '' : '',
        pose: i === 0 ? d.pose : null, reactions: '{}', created_at: new Date().toISOString(),
      }))]);
      setSig((s) => s + 1);
    } catch (e) {
      setMessages((m) => [...m, {
        id: 'err-' + Date.now(), role: 'assistant', text: '⚠️ ' + e.message,
        kind: 'error', reactions: '{}', created_at: new Date().toISOString(),
      }]);
      setSig((s) => s + 1);
      notify(e.message);
    } finally { setBusy(false); }
  }

  async function attach(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const small = await toWebP(f);
      const up = await uploadMedia(small);
      send('image', 'Yeh dekho 📷', up.key);
    } catch (err) { notify(err.message); }
    e.target.value = '';
  }

  function cleanupVoice() {
    listening.current = false;
    setTray('');
    try { stopListenRef.current?.(); } catch {}
    stopListenRef.current = null;
    stopMeter();
  }

  function stopMeter() {
    const m = meterRef.current;
    if (!m) return;
    meterRef.current = null;
    cancelAnimationFrame(m.raf);
    m.stream?.getTracks().forEach((t) => { try { t.stop(); } catch {} });
    try { m.ctx?.close?.().catch?.(() => {}); } catch {}
  }

  // Mic level se live wave bars; na mile / permission na mile to CSS fallback bounce.
  async function startMeter() {
    if (reducedMotion() || !navigator?.mediaDevices?.getUserMedia) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!listening.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      const ctx = new AC();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      meterRef.current = { ctx, stream, raf: 0 };
      const bars = barsRef.current;
      const els = bars?.querySelectorAll('i');
      if (!bars || !els?.length) { stopMeter(); return; }
      bars.classList.remove('css');
      const smooth = [0.3, 0.3, 0.3, 0.3, 0.3];
      const loop = () => {
        if (!meterRef.current) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const rms = (sum / Math.max(1, data.length)) / 255;
        els.forEach((b, i) => {
          const target = Math.min(1, rmsToScale(rms) * (0.72 + ((i * 37) % 10) / 16));
          smooth[i] += (target - smooth[i]) * 0.35;
          b.style.transform = `scaleY(${smooth[i].toFixed(2)})`;
        });
        meterRef.current.raf = requestAnimationFrame(loop);
      };
      meterRef.current.raf = requestAnimationFrame(loop);
    } catch { /* level na mile to CSS wale bars hi bounce karenge */ }
  }

  function voiceNote() {
    if (!speechSupported.stt) return notify('Voice input not supported in this browser');
    listening.current = true;
    setTray('listening');
    startMeter();
    stopListenRef.current = listen('en-IN', (t) => { cleanupVoice(); setText(t); send('voice', t); }, () => cleanupVoice());
  }

  async function react(id, emoji) {
    try {
      const d = await api('/api/messages/' + id + '/react', { method: 'POST', body: { id, emoji } });
      setMessages((m) => m.map((x) => x.id === id ? { ...x, reactions: JSON.stringify(d.reactions) } : x));
    } catch {}
  }

  // Photo load fail ho to pura 3:4 box chhupa do — na toota icon, na khaali jagah.
  const hidePhotoBox = (e) => {
    const b = e.currentTarget.closest?.('.photo-box');
    (b || e.currentTarget).style.display = 'none';
  };

  // Photo double-tap: tap wali jagah bada heart burst + photo viewer khule.
  const photoTap = (e, url) => {
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      lastTapRef.current = 0;
      popBigHeart(e.clientX, e.clientY);
      burstAt(e.clientX, e.clientY, 8);
      if (url) setViewer(url);
    } else {
      lastTapRef.current = now;
    }
  };

  // Seen ticks: jiske baad assistant reply aaya, woh user message seen.
  const seenSet = new Set();
  let lastUserId = null;
  for (const mm of messages) {
    if (mm.role === 'user') lastUserId = mm.id;
    else if (mm.role === 'assistant' && lastUserId) seenSet.add(lastUserId);
  }

  const renderMsg = (m) => {
    let reactions = {};
    try { reactions = JSON.parse(m.reactions || '{}'); } catch {}
    const pose = m.pose || (m.media_key?.startsWith('avatars/') ? { url: mediaUrl(m.media_key), thumb: mediaUrl(m.media_key) } : null);
    return (
      <div className={'msg ' + (m.role === 'user' ? 'me' : 'them')}>
        <div className={'bubble' + (m.kind === 'error' ? ' err' : '')}>
          {m.kind === 'sticker' && !m.text ? <span style={{ fontSize: 34 }}>{m.media_key}</span> : null}
          {m.kind !== 'sticker' && m.text ? <span>{m.text}</span> : null}
          {m.kind === 'image' && m.media_key && !m.media_key.startsWith('avatars/') ? <div className="photo-box" onClick={(e) => photoTap(e, mediaUrl(m.media_key))}><img loading="lazy" src={mediaUrl(m.media_key)} alt="photo" onError={hidePhotoBox} /></div> : null}
          {pose ? (
            <div ref={companion.persona === 'girlfriend' ? aliveRef : undefined} className={'photo-box' + (companion.persona === 'girlfriend' ? ' shine alive' : '')} onClick={(e) => photoTap(e, pose.url || pose.thumb)}>
              <img loading="lazy" src={pose.thumb || pose.url} alt="avatar pose" onError={hidePhotoBox} />
              {companion.persona === 'girlfriend' && (
                <span className="float-hearts" aria-hidden="true">
                  {FLOAT_HEARTS.map((h, i) => (
                    <i key={i} style={{ left: h.left, animationDelay: h.delay }}>
                      <svg width={h.size} height={h.size} viewBox="0 0 24 24" fill={h.color}><path d={HEART_D} /></svg>
                    </i>
                  ))}
                </span>
              )}
            </div>
          ) : null}
          {m.role === 'user' ? <div className={'ticks' + (seenSet.has(m.id) ? ' seen' : '')}>{seenSet.has(m.id) ? '✓✓' : '✓'}</div> : null}
          <div className="row wrap">
            {Object.entries(reactions).map(([e, c]) => <span key={e} className="badge">{e} {c}</span>)}
            {m.role === 'assistant' && m.kind !== 'error' && (
              <div className="row" style={{ gap: 2 }}>
                {REACTS.map((e) => <button key={e} className="btn sm sec" onClick={(ev) => { burstHearts(ev.currentTarget); react(m.id, e); }} title="React">{e}</button>)}
                {speechSupported.tts && <button className="btn sm sec" onClick={() => speak(m.text)}>🔊</button>}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="chat">
      <div className="banner">
        {companion.persona === 'girlfriend' && (
          <span className={'banner-ava' + (busy ? ' busy' : '')} aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="var(--accent)"><path d={HEART_D} /></svg>
            <img src={mediaUrl('avatars/girlfriend/001.webp')} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          </span>
        )}
        <b>{companion.name}</b> · {companion.persona} · SFW 13+
        <span className="spacer" />
        {busy ? <span><span className="tdots" aria-hidden="true"><i /><i /><i /></span>typing</span> : 'online 💗'}
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <VirtualList items={messages} renderItem={renderMsg} getKey={(m) => m.id} bottomSignal={sig} />
      </div>
      <div className="composer">
        {tray === 'stickers' && <div className="tray">{STICKERS.map((s) => <button key={s} onClick={() => { send('sticker', '', s); setTray(''); }}>{s}</button>)}</div>}
        {tray === 'listening' && (
          <div className="banner warn">
            <span ref={barsRef} className="voice-bars css" aria-hidden="true"><i /><i /><i /><i /><i /></span>
            Listening… speak now 🎙️
          </div>
        )}
        <div className="row">
          <button className="icon-btn" title="Stickers" onClick={() => setTray(tray === 'stickers' ? '' : 'stickers')}>😊</button>
          <button className="icon-btn" title="Send photo" onClick={() => fileRef.current?.click()}>📷</button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={attach} />
          {speechSupported.stt && <button className="icon-btn" title="Talk" onClick={voiceNote}>🎙️</button>}
          <textarea value={text} placeholder="Message… (Hinglish / English / any language)" onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
          <button className="icon-btn" style={{ background: 'var(--accent)', color: '#fff' }} title="Send" onClick={() => send()} disabled={busy}>➤</button>
        </div>
      </div>
      {viewer && (
        <div className="photo-viewer" onClick={() => setViewer(null)} role="dialog" aria-label="Photo viewer">
          <img src={viewer} alt="photo full view" onClick={(e) => e.stopPropagation()} />
          <button className="v-close" onClick={() => setViewer(null)} aria-label="Close">✕</button>
        </div>
      )}
    </div>
  );
}
