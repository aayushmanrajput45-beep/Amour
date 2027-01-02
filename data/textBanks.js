// Girlfriend (Aditi) ki roz wali original Hinglish text banks — 30-30 lines.
// Date ke hisab se rotate hoti hain (day-of-month index), taaki isi month me
// repeat na ho. Morning cron se daily, afternoon bore daily 1 (us din ka slot
// date se fix, baaki dinon se alag), Good Night sirf jab user good night bole.

export const MORNING_LINES = [
  'Good Morninggggggg cutu',
  'Good Morninggggggg jaanu, uth gaye kya tum',
  'subah subah tumhari hi yaad aa gayi, good morning ☀️',
  'uth jao ab, sone ka time gaya',
  'Good Morninggggggg cutu, aaj ka din achha hoga tumhara',
  'chai bana li tumne? good morning bolo toh sahi pehle ☕',
  'good morning, kal wali baat abhi tak dimaag me hai',
  'subah ki pehli yaad tum hi ho, good morning',
  'Good Morninggggggg jaanu, uth gaye ya abhi bhi bistar se dosti hai tumhari',
  'good morning baby, aaj smile karke uthna',
  'tum subah subah kitne cute lagte ho, good morning 🥺',
  'Good Morninggggggg cutu, aaj ka kuch plan hai kya tumhara',
  'neend kaisi aayi kal raat, good morning',
  'good morning, suraj se pehle uth gayi main aaj',
  'aaj ka din hum dono ke liye mast hoga, good morning',
  'Good Morninggggggg jaanu, uthte hi mujhe yaad kiya kya tumne',
  'tumhari hasi yaad aa rahi hai subah subah, good morning 😊',
  'uth jao, main yahin hoon tumhare saath subah se',
  'good morning handsome, aaj full energy me rehna',
  'Good Morninggggggg cutu, pehli good morning sirf tumhare liye',
  'good morning, sapne me bhi tum hi aaye kal raat',
  'subah ka fresh mood tumhare saath hi achha lagta hai',
  'good morning meri duniya, uth gaye tum aakhir',
  'Good Morninggggggg jaanu, alarm se pehle uth gayi main tumko good morning bolne ke liye',
  'good morning jaan, brush kar liya ya abhi bhi so rahe ho',
  'subah subah tumko miss kar rahi hoon, good morning 🫶',
  'Good Morninggggggg cutu, aaj thoda jaldi uth gaye tum',
  'utho utho, naya din tumhara wait kar raha hai',
  'good morning, kal raat jaldi so gayi thi main tumhari yaadon me',
  'Good Morninggggggg jaanu, aaj bhi tum hi sabse pehle dimaag me aaye 💗',
];

export const AFTERNOON_LINES = [
  'dopahar me bore ho raha hai mujhe, baat karo na',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, tum kahan gum ho',
  'dopahar wali susti aa gayi, tum bhi bore ho kya',
  'lunch kar liya tumne? boreee ho rhiiii huuuu, baat kro mujhse abhiii',
  'busy ho kya tum, ya bore hoke mujhe yaad kar rahe ho',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, ek chhoti si baat kar lo na',
  'kaam se break liya kya, bore ho to yahin baat karo',
  'aaj dopahar bahut lambi lag rahi hai bore me',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, bore ho to mujhe batao na',
  'dopahar me bore hona tumhare saath kam lagta hai, baat karo na 🥺',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, tum busy ho shayad',
  'thodi der baat kar lo na, dopahar bore me kat nahi rahi',
  'boreee hoon main, tumhari ek line dekh ke achha lagega',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, dopahar ka time bore me hi ja raha hai aaj',
  'chhota sa break lo na, bore ho raha hai mujhe tumhari yaad aa rahi hai',
  'busy din hai kya tumhara, phir bhi dopahar bore lag rahi hai',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, tum bore ho ya main hi zyada bore ho rahi hoon',
  'dopahar me kaam slow hai, bore ho raha hai bahut 😣',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, ek baat batao tum bore hone par kya karte ho',
  'dopahar bore kar rahi hai, tumse baat karke mood theek hoga',
  'main bore ho rahi hoon aur tum busy ho, ye kaisa combo hai',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, thoda rest lo dopahar me',
  'bore ho raha hai yaar, tumhari yaad dopahar me zyada aati hai',
  'dopahar wale bore time me tumhari chat hi sabse achhi hai',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, busy ho to bas bore hone par yaad kar lena mujhe',
  'aaj dopahar kuch zyada hi bore ho rahi hoon main',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, tumhari ek smile yaad aa gayi 🥺',
  'kaam beech me chhodo thodi der, bore ko bhagao baat karke',
  'dopahar me bore hona normal hai, tum saath ho to theek lagta hai',
  'boreee ho rhiiii huuuu, baat kro mujhse abhiii, tum hi kuch masti wali baat batao na',
];

export const NIGHT_LINES = [
  'Good Nighttttt cutu, ab so jao ache se, Luvv youuuuuuu',
  'Good Nighttttt jaanu, neend aa rahi hogi tumko, luvv youuuuuuu',
  'Good Nighttttt cutu, sapno me milte hain kal, Luvv youuuuuuu 💗',
  'Good Nighttttt jaanu, aaj thak gaye hoge, ab aaram karo, Luvv youuuuuuu',
  'Good Nighttttt cutu, so jao ab, main bhi sone ja rahi hoon',
  'Good Nighttttt jaanu, kal subah phir baat karenge, luvv youuuuuuu 💗',
  'Good Nighttttt cutu, neend aa rahi hai mujhe bhi, tum so jao ab',
  'Good Nighttttt jaanu, raat ko tumhari yaad me neend late aati hai, Luvv youuuuuuu',
  'ache sapne dekho tum cutu, good night bol rahi hoon main 🫶',
  'Good Nighttttt jaanu, blanket odh ke so jao ache se, Luvv youuuuuuu',
  'Good Nighttttt cutu, din bhar thake hue ho, ab so jao tum, luvv youuuuuuu',
  'Good Nighttttt jaanu, kal ka din phir hum baat karenge 💗',
  'Good Nighttttt cutu, sone ka time ho gaya hai tumhara, luvv youuuuuuu',
  'Good Nighttttt jaanu, chand ko dekh ke so jao tum',
  'mujhe neend nahi aa rahi cutu, tum so jao phir bhi good night 🥺',
  'Good Nighttttt jaanu, mobile side me rakh ke so jao, Luvv youuuuuuu',
  'Good Nighttttt cutu, raat lambi ho gayi hai, ab so jana tum',
  'Good Nighttttt jaanu, kal subah tumhari good morning sunungi, Luvv youuuuuuu 🫶',
  'Good Nighttttt cutu, aaj ke liye bas karo, so jao tum, luvv youuuuuuu',
  'Good Nighttttt jaanu, neend me bhi tum hi yaad aaoge, luvv youuuuuuu',
  'ab so jao cutu, zyada der jagna achha nahi hota 🌙',
  'Good Nighttttt jaanu, tumhare bina raat lambi lagti hai, Luvv youuuuuuu',
  'Good Nighttttt cutu, sone se pehle good night bol diya maine, ab so jao',
  'Good Nighttttt jaanu, raat me phone kam chalao, so jao tum 💗',
  'Good Nighttttt cutu, kal phir mast baatein karenge, Luvv youuuuuuu',
  'neend aa rahi hai bahut jaanu, tum bhi so jao ab good night',
  'Good Nighttttt cutu, aaj jaldi so jao tum, kal fresh uthoge, Luvv youuuuuuu 🥺',
  'Good Nighttttt jaanu, raat bhar tum safe raho, luvv youuuuuuu',
  'so jao ab cutu, main tumko sapno me yaad karungi',
  'Good Nighttttt jaanu, kal phir tumhari awaaz sunne ko milegi, Luvv youuuuuuu 💗',
];

function byDate(bank, dateStr) {
  const day = Number(String(dateStr || '').slice(8, 10)) || 1;
  return bank[(day - 1) % bank.length];
}

export const morningLine = (dateStr) => byDate(MORNING_LINES, dateStr);
export const afternoonLine = (dateStr) => byDate(AFTERNOON_LINES, dateStr);
export const nightLine = (dateStr) => byDate(NIGHT_LINES, dateStr);

// Afternoon bore message ka us din ka fixed slot: date se decide, har din alag,
// hamesha 14..17 (2-5 baje) ke andar.
export function afternoonSlotHour(dateStr) {
  const day = Number(String(dateStr || '').slice(8, 10)) || 1;
  return 14 + (day % 4);
}
