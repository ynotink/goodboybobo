// Prints every asset B6 can use, with its largest on-screen size: screen art from src/ui_art.js plus everything the
// 500 levels can draw (src/game/art.js). The asset build ships exactly this list.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { UI_ART, BOARD_PX, SFX_IDS, SONGS } from '../src/ui_art.js';
import { levelArt, bgArt } from '../src/game/art.js';
// the 500 approved levels, straight from the approved campaign file
const L = JSON.parse(gunzipSync(readFileSync(new URL('../../v5/campaign.bin', import.meta.url))).toString());
const out = new Map();
const add = (src, px) => out.set(src, Math.max(out.get(src) ?? 0, px));
UI_ART.forEach(([s, px]) => add(s, px));
for (const lv of L) { levelArt(lv).forEach((s) => add(s, BOARD_PX)); add(bgArt(lv), 1864); }
SFX_IDS.forEach((id) => add('au/v5/' + id + (id === 'soft_rubber' ? '.wav' : '.mp3'), 0));
SONGS.forEach((s) => add('au/mus/' + s + '.mp3', 0));
add('au/mus/music.json', 0);
add('data/levels.json', 0);
process.stdout.write(JSON.stringify([...out].map(([src, px]) => ({ src, px }))));
