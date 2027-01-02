import { uid } from './crypto.js';
import { sendPush } from './push.js';
import { morningLine, afternoonLine, nightLine, afternoonSlotHour } from '../data/textBanks.js';

const LINES = {
  girlfriend: {
    morning: 'Good morning jaan ☀️ uth gaye? Aaj ka din tumhara acha ho, main yahin hoon 💗',
    night: 'Good night jaan 🌙 aaj thak gaye honge, aaram karo… kal phir baat karenge 💗',
    miss: 'Hey… kab se nahi mila 😊 tumhari yaad aa rahi thi, sab theek na?',
    checkin: 'Chhoti si check-in: aaj kaise ho? Ek line bhej do na ☕',
    birthday: 'Happy Birthday jaan! 🎂 Aaj tumhara din hai, bahut khushi ho rahi hai ✨',
    anniversary: 'Happy anniversary 💗 kitna safar ho gaya, phir se celebrate karenge!',
  },
  boyfriend: {
    morning: 'Morning 🫶 aaj ka din simple rakho, ek kaam at a time. Main yahin hoon.',
    night: 'Night bhai 🌙 aaj ka din khatam, ab bas aaram. Kal fir milenge.',
    miss: 'Long time no chat 🫶 sab theek? Jab marzi baat karo, main free hoon.',
    checkin: 'Quick check-in: din kaisa chal raha? Bad day ho to bhi bata do 🫶',
    birthday: 'Happy Birthday! 🎉 Aaj tumhare liye bas achi baatein. Proud of you.',
    anniversary: 'Happy anniversary 🫶 shukr ki tum ho. Aaj thoda celebrate karo.',
  },
  bestfriend: {
    morning: 'Uth gaya? ☕ Aaj ka plan kya hai, bata na 🤝',
    night: 'Sone ka time ✨ kal ki tensee kal dekhenge, aaj bas chill karo.',
    miss: 'Bhai kahan gum ho gaye 😭 ek update to de do, chill hai na?',
    checkin: 'Yo! Kya chal raha aaj? Chai ya drama, dono mein koi ek choose karo 😄',
    birthday: 'HAPPY BIRTHDAY 🎉🎉 Aaj free me treat to khud, aur haan main proud hoon ✨',
    anniversary: 'Anniversary vibes 🤝 kitna time ho gaya yaar, masti ab bhi same!',
  },
};

// Girlfriend ke morning/afternoon/night banks date se rotate hote hain;
// baaki sab pehle wali LINES hi rahti hain.
function lineFor(persona, kind, date) {
  if (persona === 'girlfriend') {
    if (kind === 'morning') return morningLine(date);
    if (kind === 'afternoon') return afternoonLine(date);
    if (kind === 'night') return nightLine(date);
  }
  return (LINES[persona] || LINES.girlfriend)[kind];
}

function localParts(timezone) {
  try {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: timezone || 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', year: 'numeric', month: '2-digit', day: '2-digit', hour12: false });
    const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { hour: Number(p.hour), date: `${p.year}-${p.month}-${p.day}`, md: `${p.month}-${p.day}` };
  } catch {
    const d = new Date();
    return { hour: d.getUTCHours(), date: d.toISOString().slice(0, 10), md: d.toISOString().slice(5, 10) };
  }
}

export async function sendProactive(env, userId, kind, mainArg = null) {
  const s = await env.DB.prepare('SELECT * FROM settings WHERE user_id = ?').bind(userId).first();
  if (!s) return { ok: false, push: null };
  let main = mainArg;
  if (!main) {
    const companions = await env.DB.prepare('SELECT * FROM companions WHERE user_id = ?').bind(userId).all();
    main = (companions.results || [])[0] || { persona: 'girlfriend', name: 'Amour' };
  }
  const date = localParts(s.timezone).date;
  const body = lineFor(main.persona, kind, date);
  if (!body) return { ok: false, push: null };
  await env.DB.prepare('INSERT INTO notifications (id, user_id, title, body, created_at) VALUES (?,?,?,?,?)')
    .bind(uid(), userId, `${main.name} 💗`, body, new Date().toISOString()).run();
  const push = s.push_subscription ? await sendPush(s.push_subscription, { title: `${main.name} 💗`, body }, env) : null;
  await env.DB.prepare('INSERT INTO proactive_log (id, user_id, kind, sent_on) VALUES (?,?,?,?)')
    .bind(uid(), userId, `${kind}_test`, date).run();
  return { ok: true, push };
}

export async function runProactive(env) {
  const users = await env.DB.prepare('SELECT * FROM settings WHERE notifications = 1').all();
  for (const s of users.results || []) {
    const { hour, date, md } = localParts(s.timezone);
    const companions = await env.DB.prepare('SELECT * FROM companions WHERE user_id = ?').bind(s.user_id).all();
    const main = (companions.results || [])[0] || { persona: 'girlfriend', name: 'Amour' };
    const due = [];
    if (s.birthdate && s.birthdate.slice(5) === md) due.push('birthday');
    if (s.anniversary && s.anniversary.slice(5) === md) due.push('anniversary');
    if (hour === 8) due.push('morning');
    // Afternoon bore: daily 1, us din ka slot 14-17 ke andar date se fix.
    // Good Night ka koi fixed time nahi — woh chat me user ke good night bolne par aayega.
    if (hour === afternoonSlotHour(date)) due.push('afternoon');
    if (hour === 17 && s.last_message_at && Date.now() - new Date(s.last_message_at).getTime() > 48 * 3600 * 1000) due.push('miss');
    if (hour === 15 && Math.random() < 0.34) due.push('checkin');

    for (const kind of due) {
      const sent = await env.DB.prepare('SELECT 1 FROM proactive_log WHERE user_id = ? AND kind = ? AND sent_on = ?')
        .bind(s.user_id, kind, date).first();
      if (sent) continue;
      const body = lineFor(main.persona, kind, date);
      await env.DB.prepare('INSERT INTO notifications (id, user_id, title, body, created_at) VALUES (?,?,?,?,?)')
        .bind(uid(), s.user_id, `${main.name} 💗`, body, new Date().toISOString()).run();
      if (s.push_subscription) await sendPush(s.push_subscription, { title: `${main.name} 💗`, body }, env);
      await env.DB.prepare('INSERT INTO proactive_log (id, user_id, kind, sent_on) VALUES (?,?,?,?)')
        .bind(uid(), s.user_id, kind, date).run();
    }
  }
}
