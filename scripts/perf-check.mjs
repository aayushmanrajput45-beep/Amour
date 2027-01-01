// Automated 4GB budget check. Run: npm run perf
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const dist = path.resolve('dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const entry = [...html.matchAll(/src="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
const gz = (f) => zlib.gzipSync(fs.readFileSync(path.join(dist, f))).length;
const kb = (n) => (n / 1024).toFixed(1) + ' KB';

let initial = entry.map((f) => ({ file: f, size: gz(f) }));
const css = [...html.matchAll(/href="(\/assets\/[^"]+\.css)"/g)].map((m) => ({ file: m[1], size: gz(m[1]) }));
initial = initial.concat(css);
const total = initial.reduce((n, x) => n + x.size, 0);

console.log('Amour 4GB performance budget:');
for (const x of initial) console.log(`  ${x.file}: ${kb(x.size)} gzip`);
console.log(`  TOTAL initial: ${kb(total)} gzip (limit 150 KB)`);

const chunks = fs.readdirSync(path.join(dist, 'assets')).filter((f) => f.endsWith('.js')).map((f) => ({ file: f, size: gz('/assets/' + f) }));
const biggest = chunks.sort((a, b) => b.size - a.size)[0];
console.log(`  Largest lazy chunk: ${biggest.file} ${kb(biggest.size)} gzip`);

if (total > 150 * 1024) {
  console.error('FAIL: initial bundle over 150 KB gzip');
  process.exit(1);
}
console.log('PASS ✅');
