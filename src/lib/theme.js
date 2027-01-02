// Din ke hisaab se mood (subah/shaam/raat) + festival sajawat.
// Setting wale timezone se compute hota hai — sirf load aur timezone-change
// par, koi timer nahi, isliye koi flash nahi hota.

export function moodForHour(h) {
  const hour = ((Number(h) || 0) % 24 + 24) % 24;
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function tzParts(timezone, date = new Date()) {
  try {
    const f = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || 'Asia/Kolkata',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false,
    });
    const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
    return { dateStr: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24 };
  } catch {
    return { dateStr: date.toISOString().slice(0, 10), hour: date.getHours() };
  }
}

export function computeMood(timezone, date = new Date()) {
  return moodForHour(tzParts(timezone, date).hour);
}

// Sirf pakki / verified dates. Eid moon-sighting se 1 din aage-peeche hota hai
// (Saudi/Umm al-Qura ek din, India/Pakistan aksar agla din), isliye Eid par
// dono din sajawat rehti hai — galat date kabhi nahi hogi.
// Diwali: 2027 = 29 Oct, 2028 = 17 Oct (Lakshmi Puja). Christmas/New Year har saal pakke.
export const FESTIVALS = {
  '12-25': 'christmas',
  '01-01': 'newyear',
  '2027-10-29': 'diwali',
  '2028-10-17': 'diwali',
  '2027-03-09': 'eid', '2027-03-10': 'eid',
  '2027-05-16': 'eid', '2027-05-17': 'eid',
};

export function festivalFor(dateStr) {
  if (!dateStr) return '';
  return FESTIVALS[dateStr] || FESTIVALS[dateStr.slice(5)] || '';
}

export function computeFestival(timezone, date = new Date()) {
  return festivalFor(tzParts(timezone, date).dateStr);
}
