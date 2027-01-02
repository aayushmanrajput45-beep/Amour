// Halke code-only effects: reaction hearts burst + gift/level-up confetti.
// Sirf transform + opacity animate hote hain (koi library nahi, koi image nahi),
// isliye 4GB phone par bhi 60fps aur chat layout bilkul nahi hilta.

export function reducedMotion() {
  try {
    return typeof window !== 'undefined' && !!window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch { return false; }
}

// Material-style heart path, viewBox 0 0 24 24.
const HEART_PATH = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
const COLORS = ['#ff6b9d', '#ff8fb3', '#e84782', '#ffb3c9', '#ff6b9d'];
const heartSvg = (color, size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" aria-hidden="true"><path d="${HEART_PATH}"/></svg>`;

// Chhote hearts ka burst kisi point (cx, cy) se. Return: kitne spawn hue.
function spawnBurst(cx, cy, count, minSize, maxSize) {
  if (typeof document === 'undefined' || !document.body) return 0;
  const probe = document.createElement('span');
  if (typeof probe.animate !== 'function') return 0;
  const layer = document.createElement('div');
  layer.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:60;pointer-events:none;';
  document.body.appendChild(layer);
  const n = Math.max(1, Math.min(12, count | 0));
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    const size = Math.round(minSize + Math.random() * (maxSize - minSize));
    s.innerHTML = heartSvg(COLORS[i % COLORS.length], size);
    s.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;line-height:0;`;
    layer.appendChild(s);
    const ang = (-90 + (Math.random() * 2 - 1) * 55) * Math.PI / 180;
    const dist = 34 + Math.random() * 30;
    const dx = Math.round(Math.cos(ang) * dist);
    const dy = Math.round(Math.sin(ang) * dist);
    const rot = Math.round((Math.random() * 2 - 1) * 40);
    const cleanup = () => { s.remove(); if (!layer.childNodes.length) layer.remove(); };
    try {
      const anim = s.animate([
        { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${rot}deg)`, opacity: 0 },
      ], { duration: 620 + Math.random() * 260, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
      if (anim) anim.onfinish = cleanup;
    } catch { /* WAAPI fail ho to neeche wala timeout cleanup karega */ }
    setTimeout(cleanup, 1200); // safety net, kabhi atak na jaye
  }
  return n;
}

// Button/element se chhote hearts upar udte hue burst. Return: kitne spawn hue.
export function burstHearts(el, count = 8) {
  if (!el || reducedMotion() || typeof el.animate !== 'function') return 0;
  const r = el.getBoundingClientRect();
  return spawnBurst(r.left + r.width / 2, r.top + r.height / 2, count, 10, 17);
}

// Screen point (photo double-tap wali jagah) par hearts burst.
export function burstAt(x, y, count = 8) {
  if (reducedMotion()) return 0;
  return spawnBurst(x, y, count, 9, 15);
}

// Tap wali jagah ek bada heart pop (photo double-tap). Return: bana ya nahi.
export function popBigHeart(x, y) {
  if (reducedMotion() || typeof document === 'undefined' || !document.body) return false;
  const s = document.createElement('span');
  if (typeof s.animate !== 'function') return false;
  s.innerHTML = heartSvg('#ff6b9d', 52);
  s.style.cssText = `position:fixed;left:${x}px;top:${y}px;line-height:0;z-index:62;pointer-events:none;`;
  document.body.appendChild(s);
  const done = () => s.remove();
  try {
    const a = s.animate([
      { transform: 'translate(-50%,-50%) scale(.3) rotate(-8deg)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(1.15) rotate(3deg)', opacity: 1, offset: 0.35 },
      { transform: 'translate(-50%,-62%) scale(1) rotate(0deg)', opacity: 0 },
    ], { duration: 650, easing: 'cubic-bezier(.34,1.45,.64,1)', fill: 'forwards' });
    if (a) a.onfinish = done; else done();
  } catch { done(); }
  setTimeout(done, 1100);
  return true;
}

let flying = false;
let flySeq = 0;

// Ek chhota heart user bubble se photo ki taraf udta hai (~600ms, WAAPI).
// Ek time par sirf ek hi flight; khatam hote hi element + flag saaf.
export function flyHeart(fromEl, toEl, ms = 600) {
  if (flying || reducedMotion() || !fromEl || !toEl) return false;
  if (typeof document === 'undefined' || !document.body || typeof fromEl.animate !== 'function') return false;
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  if (!a.width && !a.height) return false;
  flying = true;
  const token = ++flySeq;
  const s = document.createElement('span');
  s.innerHTML = heartSvg('#ff6b9d', 18);
  const fx0 = a.left + a.width / 2;
  const fy0 = a.top + a.height / 2;
  s.style.cssText = `position:fixed;left:${fx0}px;top:${fy0}px;line-height:0;z-index:62;pointer-events:none;`;
  document.body.appendChild(s);
  const dx = Math.round((b.left + b.width / 2) - fx0);
  const dy = Math.round((b.top + b.height / 2) - fy0);
  const done = () => {
    if (flySeq !== token) return; // purani flight ka cleanup nayi ko na chhuye
    s.remove();
    flying = false;
  };
  try {
    const anim = s.animate([
      { transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy - 34}px)) scale(1.1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.8)`, opacity: 1 },
    ], { duration: ms, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    if (anim) anim.onfinish = done; else done();
  } catch { done(); }
  setTimeout(done, ms + 400);
  return true;
}

// Mic level (0..1) se voice bar ka scaleY. Hamesha 0.12..1 ke beech.
export function rmsToScale(rms) {
  const v = Number(rms) || 0;
  return Math.min(1, Math.max(0.12, 0.15 + v * 3));
}

export const MAX_PARTICLES = 40;

function heartPath(ctx) {
  // 24x24 box wala heart, center (0,0) par.
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-14, -3, -8, -12, 0, -6);
  ctx.bezierCurveTo(8, -12, 14, -3, 0, 10);
  ctx.closePath();
}

// Poori screen par hearts ki baarish (gift / level-up). Max 40 particles,
// tab/screen hide ho to loop band + canvas saaf. Return: particles kitne.
export function confettiHearts(count = 36) {
  if (reducedMotion() || typeof document === 'undefined' || !document.body) return 0;
  const n = Math.max(1, Math.min(MAX_PARTICLES, count | 0));
  const canvas = document.createElement('canvas');
  const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
  const W = (typeof window !== 'undefined' && window.innerWidth) || 360;
  const H = (typeof window !== 'undefined' && window.innerHeight) || 640;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:61;pointer-events:none;';
  const ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) return 0;
  document.body.appendChild(canvas);
  ctx.scale(dpr, dpr);

  const parts = Array.from({ length: n }, () => ({
    x: Math.random() * W,
    y: -20 - Math.random() * H * 0.35,
    vy: 1.1 + Math.random() * 1.6,
    sway: 8 + Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
    size: 9 + Math.random() * 9,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() * 2 - 1) * 0.04,
    color: COLORS[(Math.random() * COLORS.length) | 0],
  }));

  let raf = 0;
  let last = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let dead = false;
  const stop = () => {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf);
    canvas.remove();
    document.removeEventListener('visibilitychange', onVis);
  };
  const onVis = () => { if (document.hidden) stop(); };
  document.addEventListener('visibilitychange', onVis);

  const frame = (now) => {
    if (dead) return;
    const dt = Math.min(((now || 0) - last) / 16.667 || 1, 3);
    last = now || last;
    ctx.clearRect(0, 0, W, H);
    let alive = 0;
    for (const p of parts) {
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.y < H + 30) alive++;
      else continue;
      const x = p.x + Math.sin((now || 0) / 700 + p.phase) * p.sway;
      const fadeFrom = H * 0.78;
      const alpha = p.y > fadeFrom ? Math.max(0, 1 - (p.y - fadeFrom) / Math.max(1, H - fadeFrom)) : 1;
      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(p.rot);
      const s = p.size / 24;
      ctx.scale(s, s);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      heartPath(ctx);
      ctx.fill();
      ctx.restore();
    }
    if (!alive) { stop(); return; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return n;
}
