import React, { useEffect, useRef, useState } from 'react';
import { api, uploadMedia, mediaUrl } from '../api.js';
import { speak, listen, speechSupported } from '../lib/speech.js';
import { toWebP } from '../lib/media.js';
import VirtualList from './VirtualList.jsx';
import { burstHearts, confettiHearts } from '../lib/fx.js';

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

  function voiceNote() {
    if (!speechSupported.stt) return notify('Voice input not supported in this browser');
    listening.current = true;
    setTray('listening');
    listen('en-IN', (t) => { setText(t); send('voice', t); }, () => { listening.current = false; setTray(''); });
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

  const renderMsg = (m) => {
    let reactions = {};
    try { reactions = JSON.parse(m.reactions || '{}'); } catch {}
    const pose = m.pose || (m.media_key?.startsWith('avatars/') ? { url: mediaUrl(m.media_key), thumb: mediaUrl(m.media_key) } : null);
    return (
      <div className={'msg ' + (m.role === 'user' ? 'me' : 'them')}>
        <div className={'bubble' + (m.kind === 'error' ? ' err' : '')}>
          {m.kind === 'sticker' && !m.text ? <span style={{ fontSize: 34 }}>{m.media_key}</span> : null}
          {m.kind !== 'sticker' && m.text ? <span>{m.text}</span> : null}
          {m.kind === 'image' && m.media_key && !m.media_key.startsWith('avatars/') ? <div className="photo-box"><img loading="lazy" src={mediaUrl(m.media_key)} alt="photo" onError={hidePhotoBox} /></div> : null}
          {pose ? <div className={'photo-box' + (companion.persona === 'girlfriend' ? ' shine' : '')}><img loading="lazy" src={pose.thumb || pose.url} alt="avatar pose" onError={hidePhotoBox} /></div> : null}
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
        <b>{companion.name}</b> · {companion.persona} · SFW 13+
        <span className="spacer" />
        {busy ? <span><span className="tdots" aria-hidden="true"><i /><i /><i /></span>typing</span> : 'online 💗'}
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <VirtualList items={messages} renderItem={renderMsg} getKey={(m) => m.id} bottomSignal={sig} />
      </div>
      <div className="composer">
        {tray === 'stickers' && <div className="tray">{STICKERS.map((s) => <button key={s} onClick={() => { send('sticker', '', s); setTray(''); }}>{s}</button>)}</div>}
        {tray === 'listening' && <div className="banner warn">Listening… speak now 🎙️</div>}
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
    </div>
  );
}
