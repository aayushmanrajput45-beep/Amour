// Free browser TTS + STT. No paid API, no heavy library.
export const speechSupported = {
  tts: typeof window !== 'undefined' && 'speechSynthesis' in window,
  stt: typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition),
};

export function speak(text, lang = 'en-IN') {
  if (!speechSupported.tts) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\[SEND_POSE\]/g, ''));
  u.lang = lang;
  u.rate = 1;
  window.speechSynthesis.speak(u);
}

export function listen(lang = 'en-IN', onText, onEnd) {
  const C = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!C) { onEnd?.(); return () => {}; }
  const r = new C();
  r.lang = lang;
  r.interimResults = false;
  r.onresult = (e) => onText(e.results[0][0].transcript);
  r.onerror = () => onEnd?.();
  r.onend = () => onEnd?.();
  r.start();
  return () => { try { r.stop(); } catch {} };
}
