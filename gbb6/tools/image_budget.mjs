// Worst-case decoded board-picture memory of any level, from the actual shipped files (checks the 48 MB budget holds).
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { execSync } from 'node:child_process';
import { levelArt } from '../src/game/art.js';
const L = JSON.parse(gunzipSync(readFileSync(new URL('../../v5/campaign.bin', import.meta.url))).toString());
const M = JSON.parse(readFileSync(new URL('../src/manifest.json', import.meta.url)));
const files = [...new Set(L.flatMap(levelArt))];
const dims = JSON.parse(execSync(`python3 -c "import json,sys;from PIL import Image;print(json.dumps({p:Image.open(p).size for p in sys.argv[1:]}))" ${files.map((f) => 'assets/' + M[f].split('?')[0]).join(' ')}`, { cwd: new URL('..', import.meta.url).pathname, maxBuffer: 1e8 }).toString());
const bytes = (f) => { const [w, h] = dims['assets/' + M[f].split('?')[0]]; return w * h * 4; };
let worst = 0, wl = 0, tot = 0;
L.forEach((lv, i) => { const b = levelArt(lv).reduce((a, f) => a + bytes(f), 0); tot += b; if (b > worst) { worst = b; wl = i + 1; } });
// level change keeps shared pictures: worst pair of consecutive levels held at once
let pair = 0;
for (let i = 1; i < L.length; i++) { const s = new Set([...levelArt(L[i - 1]), ...levelArt(L[i])]); pair = Math.max(pair, [...s].reduce((a, f) => a + bytes(f), 0)); }
console.log(`board pictures per level: worst ${(worst / 1e6).toFixed(1)} MB (level ${wl}), average ${(tot / L.length / 1e6).toFixed(1)} MB; worst two consecutive levels together ${(pair / 1e6).toFixed(1)} MB; budget 48 MB`);
process.exit(worst <= 48e6 ? 0 : 1);
