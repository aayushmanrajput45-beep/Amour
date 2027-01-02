import React, { lazy, Suspense, useEffect, useState } from 'react';
import { api } from './api.js';
import Logo from './components/Logo.jsx';

const Login = lazy(() => import('./pages/Login.jsx'));
const Home = lazy(() => import('./pages/Home.jsx'));
const Companions = lazy(() => import('./pages/Companions.jsx'));
const ChatView = lazy(() => import('./components/ChatView.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));
const Stories = lazy(() => import('./pages/Stories.jsx'));
const Memory = lazy(() => import('./pages/Memory.jsx'));
const Relationship = lazy(() => import('./pages/Relationship.jsx'));

const TABS = ['Home', 'Companions', 'Chat', 'Stories', 'Memory', 'Bond', 'Settings'];

export default function App() {
  const [user, setUser] = useState(undefined);
  const [demo, setDemo] = useState(false);
  const [tab, setTab] = useState('Home');
  const [companions, setCompanions] = useState([]);
  const [active, setActive] = useState(null);
  const [settings, setSettings] = useState({ theme: 'dark' });
  const [toast, setToast] = useState('');

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme === 'light' ? 'light' : 'dark';
  }, [settings.theme]);

  async function load() {
    try {
      const me = await api('/api/auth/me');
      setUser(me.user);
      setDemo(!!me.demo);
      if (me.user) {
        const [c, s] = await Promise.all([api('/api/companions'), api('/api/settings')]);
        setCompanions(c.companions || []);
        setActive(c.companions?.[0] || null);
        setSettings(s.settings || {});
      }
    } catch (e) { notify(e.message); setUser(null); }
  }
  useEffect(() => { load(); }, []);

  function onLogin(u, isDemo) {
    setUser(u);
    setDemo(!!isDemo);
    const link = new URLSearchParams(location.search).get('link');
    if (link) history.replaceState({}, '', '/');
    load();
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' });
    setUser(null); setActive(null); setTab('Home');
  }

  if (user === undefined) return <div className="app"><main><div className="splash"><Logo heart={54} /><div className="skl-wrap"><div className="skl" /><div className="skl" /><div className="skl" /></div></div></main></div>;
  if (!user) return <Suspense fallback={<main>Loading…</main>}><Login onLogin={onLogin} notify={notify} /></Suspense>;

  const page = () => {
    switch (tab) {
      case 'Home': return <Home user={user} demo={demo} companions={companions} active={active} settings={settings} onGo={setTab} onPick={setActive} notify={notify} />;
      case 'Companions': return <Companions companions={companions} active={active} onPick={(c) => { setActive(c); setTab('Chat'); }} onChange={setCompanions} notify={notify} />;
      case 'Chat': return active ? <ChatView companion={active} onState={(st) => setSettings((s) => ({ ...s, ...st }))} notify={notify} /> : <div className="card">Pick a companion first.</div>;
      case 'Stories': return <Stories companions={companions} notify={notify} />;
      case 'Memory': return <Memory notify={notify} />;
      case 'Bond': return <Relationship settings={settings} companions={companions} onChange={setSettings} notify={notify} />;
      case 'Settings': return <Settings settings={settings} onChange={setSettings} notify={notify} />;
      default: return null;
    }
  };

  return (
    <div className="app">
      <header className="top">
        <span className="brand"><Logo heart={22} /></span>
        {demo && <span className="pill">Preview mode</span>}
        <span className="spacer" />
        <span className="muted" style={{ fontSize: 12 }}>{user.email}</span>
        <button className="btn sm sec" onClick={logout}>Exit</button>
      </header>
      <nav className="nav">
        {TABS.map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
      </nav>
      <main style={tab === 'Chat' ? { maxWidth: 640, height: '100%', display: 'flex', flexDirection: 'column', padding: 8 } : undefined}>
        <div key={tab + ':' + (active?.id || '')} className="page-in" style={tab === 'Chat' ? { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' } : undefined}>
          <Suspense fallback={<div className="card">Loading…</div>}>{page()}</Suspense>
        </div>
      </main>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
