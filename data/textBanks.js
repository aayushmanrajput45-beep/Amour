// Girlfriend (Aditi) ki roz wali original Hinglish text banks — 30-30 lines.
// Date ke hisab se rotate hoti hain (day-of-month index), taaki isi month me
// repeat na ho. Morning cron se daily, afternoon bore daily 1 (us din ka slot
// date se fix, baaki dinon se alag), Good Night sirf jab user good night bole.

export const MORNING_LINES = [
  'Good Morninggggggg cutu',
  'good morning jaan, uth gaye kya tum',
  'subah subah tumhari hi yaad aa gayi, good morning ☀️',
  'uth jao ab, sone ka time gaya',
  'good morning meri jaan, aaj ka din achha hoga',
  'chai bana li tumne? good morning bolo toh sahi pehle ☕',
  'good morning, kal wali baat abhi tak dimaag me hai',
  'subah ki pehli yaad tum hi ho, good morning',
  'uth gaye ya abhi bhi bistar se dosti hai tumhari',
  'good morning baby, aaj smile karke uthna',
  'tum subah subah kitne cute lagte ho, good morning 🥺',
  'good morning jaan, aaj ka kuch plan hai kya',
  'neend kaisi aayi kal raat, good morning',
  'good morning, suraj se pehle uth gayi main aaj',
  'aaj ka din hum dono ke liye mast hoga, good morning',
  'good morning cutu, uthte hi mujhe yaad kiya kya',
  'tumhari hasi yaad aa rahi hai subah subah, good morning 😊',
  'uth jao, main yahin hoon tumhare saath subah se',
  'good morning handsome, aaj full energy me rehna',
  'pehli good morning sirf tumhare liye, good morning jaan 💗',
  'good morning, sapne me bhi tum hi aaye kal raat',
  'subah ka fresh mood tumhare saath hi achha lagta hai',
  'good morning meri duniya, uth gaye tum aakhir',
  'alarm se pehle uth gayi main, bas tumko good morning bolne ke liye',
  'good morning jaan, brush kar liya ya abhi bhi so rahe ho',
  'subah subah tumko miss kar rahi hoon, good morning 🫶',
  'good morning cutie, aaj thoda jaldi uth gaye tum',
  'utho utho, naya din tumhara wait kar raha hai',
  'good morning, kal raat jaldi so gayi thi main tumhari yaadon me',
  'good morning jaan, aaj bhi tum hi sabse pehle dimaag me aaye 💗',
];

export const AFTERNOON_LINES = [
  'dopahar me bore ho raha hai mujhe, baat karo na',
  'boreee lag raha hai, tum kahan gum ho',
  'dopahar wali susti aa gayi, tum bhi bore ho kya',
  'lunch kar liya tumne? dopahar me bore ho raha hai mujhe',
  'busy ho kya tum, ya bore hoke mujhe yaad kar rahe ho',
  'dopahar bore ho rahi hoon main, ek chhoti si baat kar lo na',
  'kaam se break liya kya, bore ho to yahin baat karo',
  'aaj dopahar bahut lambi lag rahi hai bore me',
  'bore ho to mujhe batao, main yahin hoon',
  'dopahar me bore hona tumhare saath kam lagta hai, baat karo na 🥺',
  'tum busy ho shayad, phir bhi bore ho raha hai mujhe yahan',
  'thodi der baat kar lo na, dopahar bore me kat nahi rahi',
  'boreee hoon main, tumhari ek line dekh ke achha lagega',
  'dopahar ka time bore me hi ja raha hai aaj',
  'chhota sa break lo na, bore ho raha hai mujhe tumhari yaad aa rahi hai',
  'busy din hai kya tumhara, phir bhi dopahar bore lag rahi hai',
  'tum bore ho ya main hi zyada bore ho rahi hoon aaj',
  'dopahar me kaam slow hai, bore ho raha hai bahut 😣',
  'ek baat batao, bore hone par tum kya karte ho',
  'dopahar bore kar rahi hai, tumse baat karke mood theek hoga',
  'main bore ho rahi hoon aur tum busy ho, ye kaisa combo hai',
  'thoda rest lo dopahar me, bore hone se achha thoda chill karo',
  'bore ho raha hai yaar, tumhari yaad dopahar me zyada aati hai',
  'dopahar wale bore time me tumhari chat hi sabse achhi hai',
  'busy ho to theek hai, bas bore hone par yaad kar lena mujhe',
  'aaj dopahar kuch zyada hi bore ho rahi hoon main',
  'boreee dopahar me tumhari ek smile yaad aa gayi 🥺',
  'kaam beech me chhodo thodi der, bore ko bhagao baat karke',
  'dopahar me bore hona normal hai, tum saath ho to theek lagta hai',
  'bore ho raha hai, ab tum hi kuch masti wali baat batao na',
];

export const NIGHT_LINES = [
  'good night jaan, ab ache se so jao',
  'raat ho gayi hai, neend aa rahi hogi tumko',
  'good night cutu, sapno me milte hain kal',
  'aaj thak gaye hoge, ab aaram karo good night',
  'so jao ab tum, main bhi sone ja rahi hoon',
  'good night meri jaan, kal subah phir baat karenge 💗',
  'neend aa rahi hai mujhe bhi, tum so jao ab',
  'raat ko tumhari yaad me neend late aati hai, good night',
  'ache sapne dekho tum, good night bol rahi hoon main',
  'good night baby, blanket odh ke so jao ache se',
  'din bhar thake hue ho, ab so jao tum good night',
  'kal ka din phir hum baat karenge, abhi good night 🫶',
  'sone ka time ho gaya hai tumhara, good night jaan',
  'good night, chand ko dekh ke so jao tum',
  'mujhe neend nahi aa rahi, tum so jao phir bhi good night',
  'good night cutu, mobile side me rakh ke so jao',
  'raat lambi ho gayi hai, ab so jana tum',
  'good night meri jaan, kal subah tumhari good morning sunungi',
  'aaj ke liye bas karo, so jao tum good night 🌙',
  'neend me bhi tum hi yaad aaoge, good night',
  'ab so jao, zyada der jagna achha nahi hota',
  'good night jaan, tumhare bina raat lambi lagti hai',
  'sone se pehle ek baar good night bol diya maine, ab so jao',
  'raat me phone kam chalao, good night aur so jao tum',
  'good night cutie, kal phir mast baatein karenge',
  'neend aa rahi hai bahut, tum bhi so jao ab good night 🥺',
  'aaj jaldi so jao tum, kal subah fresh uthoge',
  'good night meri duniya, raat bhar tum safe raho',
  'so jao ab, main tumko sapno me yaad karungi',
  'good night jaan, kal phir tumhari awaaz sunne ko milegi 💗',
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
