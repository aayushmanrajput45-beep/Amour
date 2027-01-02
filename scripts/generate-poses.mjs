// Girlfriend (Aditi) ke pose images Gemini image API se banao — ek-ek karke.
// Prompts data/poses.js manifest se aate hain. Har image me face-lock + reference
// photo (generated/aditi-001.png) jaati hai taaki har image me "same person" dikhe.
//
// Pehle hamesha dry-run chalao (bina API call, bina key):
//   node scripts/generate-poses.mjs --dry-run --from=11 --to=20
// Live run (key sirf .env.local me, GEMINI_API_KEY=... — file .gitignore me hai):
//   node scripts/generate-poses.mjs --from=1 --to=10
//   node scripts/generate-poses.mjs --from=11 --to=20
// Rules: ek time pe 1 image, beech me 15 sec delay, bani hui file SKIP,
// quota error par saaf ruk jao (dobara chalane par bani files skip hongi).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { poseManifest, imagePrompt } from '../data/poses.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PERSONA = 'girlfriend'; // pehle sirf girlfriend (Aditi)
const OUT_DIR = path.join(ROOT, 'generated/girlfriend');
const REF_IMAGE = 'generated/aditi-001.png';
const REF_ABS = path.join(ROOT, REF_IMAGE);
const DELAY_MS = 15_000;
const FETCH_TIMEOUT_MS = 120_000;
const DEFAULT_MODEL = 'gemini-2.5-flash-image';
// Face-lock: har prompt me judta hai taaki chehra har image me same rahe.
const FACE_LOCK = 'fair skin, long dark-brown hair, middle parting, small red bindi, silver jhumka earrings';

let SECRET = ''; // sirf scrubbing ke liye — kabhi print nahi hota
const scrub = (s) => (SECRET ? String(s).split(SECRET).join('[hidden]') : String(s));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad3 = (n) => String(n).padStart(3, '0');

const USAGE = `Usage:
  node scripts/generate-poses.mjs --dry-run --from=11 --to=20
  node scripts/generate-poses.mjs --from=1 --to=10
  node scripts/generate-poses.mjs --from=11 --to=20 --model=<model-naam>
Flags: --dry-run (bina API call) | --from=N --to=N (1..300, default 1..10) | --model=name
API key: sirf .env.local se — usme likho: GEMINI_API_KEY=apni_key`;

function usageError(msg) {
  const e = new Error(msg);
  e.usage = true;
  return e;
}

function parseArgs(argv) {
  const opts = { dryRun: false, from: 1, to: 10, model: DEFAULT_MODEL, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const eq = a.indexOf('=');
    const key = eq > 0 ? a.slice(0, eq) : a;
    const val = eq > 0 ? a.slice(eq + 1) : undefined;
    const nextVal = () => (val !== undefined ? val : argv[++i]);
    if (key === '--dry-run') opts.dryRun = true;
    else if (key === '--from') opts.from = Number(nextVal());
    else if (key === '--to') opts.to = Number(nextVal());
    else if (key === '--model') opts.model = String(nextVal());
    else if (key === '--help' || key === '-h') opts.help = true;
    else throw usageError(`Unknown flag: ${key}`);
  }
  if (!Number.isInteger(opts.from) || !Number.isInteger(opts.to) || opts.from < 1 || opts.to > 300 || opts.from > opts.to) {
    throw usageError(`Galat range: --from=${opts.from} --to=${opts.to} (1..300 hona chahiye, from <= to)`);
  }
  return opts;
}

// Key sirf .env.local se (repo root). Code me hardcode kabhi nahi.
function loadApiKey() {
  const p = path.join(ROOT, '.env.local');
  if (!fs.existsSync(p)) return null;
  for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?GEMINI_API_KEY\s*=\s*(.*?)\s*$/);
    if (m) {
      const v = m[1].replace(/^['"]|['"]$/g, '').trim();
      return v || null;
    }
  }
  return null;
}

// Reference pehle generated/aditi-001.png se lo; na mile to isi run me bani
// generated/girlfriend/001.png ko hi reference maano (same image, dono jagah chalegi).
function findRefImage() {
  if (fs.existsSync(REF_ABS)) return REF_ABS;
  const inFolder = path.join(OUT_DIR, '001.png');
  return fs.existsSync(inFolder) ? inFolder : null;
}

function buildPrompt(entry) {
  return `Same person as the reference photo, same face in every image. Face lock: ${FACE_LOCK}. ${imagePrompt(entry)}`;
}

async function generateOne({ model, apiKey, prompt, refAbs }) {
  const parts = [{ text: prompt }];
  if (refAbs) {
    parts.push({ inline_data: { mime_type: 'image/png', data: fs.readFileSync(refAbs).toString('base64') } });
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ parts }] }),
      signal: ctrl.signal,
    });
  } catch (e) {
    throw new Error(e.name === 'AbortError' ? `Request timed out after ${FETCH_TIMEOUT_MS / 1000}s` : `Network error: ${e.message || e}`);
  } finally {
    clearTimeout(timer);
  }
  const bodyText = await res.text().catch(() => '');
  if (!res.ok) {
    const e = new Error(`Gemini image API HTTP ${res.status}: ${bodyText.slice(0, 200)}`);
    e.status = res.status;
    e.quota = res.status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(bodyText);
    throw e;
  }
  let data;
  try { data = JSON.parse(bodyText); } catch { throw new Error('API response JSON parse nahi hua'); }
  const respParts = data.candidates?.[0]?.content?.parts || [];
  const imgPart = respParts.find((p) => p.inlineData?.data || p.inline_data?.data);
  if (!imgPart) {
    const textPart = respParts.find((p) => p.text)?.text || '';
    throw new Error(`API response me image nahi mili${textPart ? ' — text part: ' + textPart.slice(0, 120) : ''}`);
  }
  return Buffer.from(imgPart.inlineData?.data || imgPart.inline_data.data, 'base64');
}

async function run() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { console.log(USAGE); return; }

  const manifest = poseManifest(PERSONA);
  const items = [];
  for (let n = opts.from; n <= opts.to; n++) {
    const entry = manifest[n - 1];
    const file = `generated/girlfriend/${pad3(n)}.png`;
    const abs = path.join(OUT_DIR, `${pad3(n)}.png`);
    items.push({ n, entry, file, abs, exists: fs.existsSync(abs), prompt: buildPrompt(entry) });
  }
  const refFound = findRefImage();

  if (opts.dryRun) {
    console.log(`DRY-RUN ${PERSONA} (Aditi) ${opts.from}..${opts.to} | model: ${opts.model} | API calls: 0`);
    if (refFound) console.log(`Reference: ${REF_IMAGE} milee — live run me har image (001 chhodkar) ke saath attach hogi, same person ke liye.`);
    else if (opts.from <= 1) console.log(`Reference: ${REF_IMAGE} abhi nahi hai — live run me pehli image 001 bina reference banegi, baaki images usi 001 se same-person hongi.`);
    else console.log(`Reference: ${REF_IMAGE} nahi mili — live run se pehle --from=1 --to=1 chalao reference banane ke liye (dry-run me sirf warning).`);
    console.log(`Rules: ek time pe 1 image | beech me 15 sec delay | bani hui file SKIP | quota error par STOP`);
    for (const it of items) {
      if (it.exists) console.log(`SKIP ${it.file} (already exists)`);
      else console.log(`PLAN ${it.file}\n  prompt: ${it.prompt}`);
    }
    console.log('DRY-RUN khatam — koi API call nahi hua, koi file nahi bani.');
    return;
  }

  // Live run: reference pehle hona chahiye (001 khud banane wala case chhodkar).
  if (!findRefImage() && opts.from > 1) {
    console.error(`Ruk raha hoon: reference image ${REF_IMAGE} nahi mili. Pehle chalao: node scripts/generate-poses.mjs --from=1 --to=1`);
    process.exitCode = 1;
    return;
  }
  const apiKey = loadApiKey();
  if (!apiKey) {
    console.error('Ruk raha hoon: .env.local me GEMINI_API_KEY nahi mili. Repo root me .env.local file banao aur usme likho: GEMINI_API_KEY=apni_key');
    console.error('(Ye file .gitignore me hai — GitHub pe kabhi upload mat karna, key code/chat me kabhi mat dalna.)');
    process.exitCode = 1;
    return;
  }
  SECRET = apiKey;

  fs.mkdirSync(OUT_DIR, { recursive: true });
  let made = 0;
  for (const it of items) {
    if (fs.existsSync(it.abs)) { console.log(`SKIP ${it.file} (already exists)`); continue; }
    if (made > 0) { console.log('15 sec delay...'); await sleep(DELAY_MS); }
    const refForThis = it.n > 1 ? findRefImage() : null;
    if (it.n === 1 && !refForThis) console.log('(yeh reference image 001 ban rahi hai — iske saath koi reference attach nahi hoga)');
    console.log(`[${it.n}] generating ${it.file}...`);
    const buf = await generateOne({ model: opts.model, apiKey, prompt: it.prompt, refAbs: refForThis });
    fs.writeFileSync(it.abs, buf);
    made++;
    console.log(`[${it.n}] saved ${it.file} (${buf.length < 1024 ? `${buf.length} B` : `${Math.round(buf.length / 1024)} KB`})`);
  }
  console.log(`Ho gaya: ${made} nayi images bani, baaki SKIP (pehle se bani hui).`);
}

run().catch((e) => {
  if (e.quota) {
    console.error(`Quota error — ruk raha hoon. Thodi der baad dobara chalao; bani hui files SKIP ho jayengi, wahin se aage baneengi.`);
  }
  if (e.usage) console.error(`${scrub(e.message)}\n\n${USAGE}`);
  else console.error(`Ruk gaya: ${scrub(e?.message || String(e))}`);
  process.exitCode = e.usage ? 2 : 1;
});
