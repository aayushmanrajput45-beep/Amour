// Magic-link se token nikalo — poora web URL, amour:// app URL, ya sirf token teeno chalenge.
export function extractLinkToken(input) {
  const s = String(input || '').trim();
  if (!s) return '';
  if (!/[\s/?&=]/.test(s)) return s; // sirf token paste hua hai
  try {
    const u = new URL(s);
    const t = u.searchParams.get('link');
    if (t) return t;
  } catch { /* URL parse na ho to neeche regex try karo */ }
  const m = s.match(/[?&]link=([^&\s#]+)/);
  if (m) {
    try { return decodeURIComponent(m[1]); } catch { return m[1]; }
  }
  return '';
}
