// Independent check that gbb6 is a clean project:
//  1. every script the page loads lives inside gbb6/ (no legacy game code, pages or effects are loaded)
//  2. the only non-new code is the four contract files, byte-identical to their originals
//  3. every imported asset matches the SHA-256 recorded in gbb6/assets.json
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, dirname, resolve } from 'node:path';
const G = resolve(dirname(new URL(import.meta.url).pathname), '..'), ROOT = resolve(G, '..');
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
let bad = 0;
const fail = (m) => { bad++; console.log('FAIL ' + m); };
// 1. scripts and imports
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const src = walk(join(G, 'src')).filter((p) => p.endsWith('.js'));
for (const f of src) {
  const t = readFileSync(f, 'utf8');
  for (const m of t.matchAll(/(?:import\s[^'"]*|import\()\s*['"]([^'"]+)['"]/g)) {
    const tgt = resolve(dirname(f), m[1].split('?')[0]);
    if (!tgt.startsWith(G)) fail(`${relative(G, f)} imports outside gbb6: ${m[1]}`);
    else if (!existsSync(tgt)) fail(`${relative(G, f)} imports missing ${m[1]}`);
  }
  if (/bovo11\/rd\/[^'"]*\.(js|html)|v5\/(engine|board|hud|popups|victory|rambo|audio)\.js|app_v5/.test(t)) fail(`${relative(G, f)} references legacy code`);
}
const html = readFileSync(join(G, 'index.html'), 'utf8');
for (const m of html.matchAll(/src="([^"]+)"/g)) { const tgt = resolve(G, m[1].split('?')[0]); if (!tgt.startsWith(G)) fail('index.html loads outside gbb6: ' + m[1]); }
console.log(`new source files: ${src.length} (${src.map((f) => relative(G, f)).join(', ')})`);
// 2. contract layer
const CONTRACT = { 'contract/keep.js': 'keep.js', 'contract/cloud.js': 'cloud.js', 'contract/store.js': 'store.js', 'contract/economy.js': 'v5/economy.js' };
for (const [c, o] of Object.entries(CONTRACT)) { const a = sha(join(G, c)), b = sha(join(ROOT, o)); console.log(`contract ${c} = ${o} ${a === b ? 'identical' : 'DIFFERENT'}`); if (a !== b) fail(c + ' differs from ' + o); }
const extra = readdirSync(join(G, 'contract')).filter((f) => !CONTRACT['contract/' + f]);
if (extra.length) fail('unexpected contract files: ' + extra);
// 3. assets: exactly the files the build lists, each matching its recorded hash, nothing extra
const rows = JSON.parse(readFileSync(join(G, 'assets.json'), 'utf8'));
let ok = 0;
for (const r of rows) { const p = join(G, 'assets', r.out); if (!existsSync(p)) fail('missing asset ' + r.out); else if (sha(p) !== r.sha256) fail('asset changed ' + r.out); else ok++; }
const onDisk = walk(join(G, 'assets')).length;
if (onDisk !== rows.length) fail(`assets on disk ${onDisk} vs build list ${rows.length}`);
const M = JSON.parse(readFileSync(join(G, 'src/manifest.json'), 'utf8'));
for (const [src, f] of Object.entries(M)) if (!existsSync(join(G, 'assets', f.split('?')[0]))) fail('manifest points at missing file ' + f);
console.log(`assets verified: ${ok}/${rows.length}, ${(rows.reduce((a, r) => a + r.bytes, 0) / 1e6).toFixed(1)} MB`);
// 4. the page loads only the hashed bundle, the hashed stylesheet and the contract files
const loaded = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
// ...plus the start-up pictures (studio card / loading screen), which must be hashed files from the build manifest
const MV = new Set(Object.values(M).map((f) => 'assets/' + f));
for (const u of loaded) if (!/^(app\.[0-9a-f]{10}\.(js|css)|contract\/(keep|cloud|economy|store)\.js\?h=[0-9a-f]{10})$/.test(u) && !MV.has(u)) fail('index.html loads unexpected file ' + u);
console.log('page loads: ' + loaded.join(', '));
console.log(bad ? `${bad} problem(s)` : 'clean: no legacy code loaded, contract files identical, all assets match the manifest');
process.exit(bad ? 1 : 0);
