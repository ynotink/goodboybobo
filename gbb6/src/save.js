// Player save: the same keys and formats the live game and V5 use, so every player keeps progress, bones, lives,
// boosters and purchases. 'gbb_play' = { stars: {levelIndex: 1..3}, boost: [paw, swap, bomb, shuffle], sound, tut }.
// Hearts and bones are handled by the unchanged contract file (window.Eco); the save keeper backs everything up.
import { log } from './diag.js';
const KEY = 'gbb_play';
let ready = false;
function read() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
// nothing is written until the backup restore has finished (see init)
function write(o) { if (!ready) { log('SAVE BLOCKED before restore finished'); return false; } try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }

// one-time check that an old save has the shape this build expects (nothing is ever removed or lowered)
function migrate() {
  const o = read();
  let changed = false;
  if (!o.stars || typeof o.stars !== 'object' || Array.isArray(o.stars)) {
    const st = {};
    if (Array.isArray(o.stars)) o.stars.forEach((v, i) => { if (+v > 0) st[i] = +v; });
    o.stars = st; changed = true;
  }
  if (!Array.isArray(o.boost) || o.boost.length < 4) { const b = Array.isArray(o.boost) ? o.boost.slice() : []; while (b.length < 4) b.push([3, 2, 1, 1][b.length]); o.boost = b; changed = true; }
  if (changed) write(o);
  return o;
}
// Startup: wait until the save keeper has finished restoring from the phone's backup (IndexedDB / the iPhone app), so
// the shape check and every later write work on the restored save, never on an empty or older one.
// GBB_KEEP.ready gives up after 1.5 s; if the restore is still going we run it to the end ourselves (it only merges:
// best stars, never lowers anything), with a hard limit so a broken backup can't block the game.
export async function initSave() {
  const t0 = performance.now();
  try { if (window.GBB_KEEP) { await GBB_KEEP.ready; await Promise.race([GBB_KEEP.restore(), new Promise((ok) => setTimeout(ok, 8000))]); } } catch (e) { log('restore error', e && e.message); }
  ready = true;
  migrate();
  log('save ready', Math.round(performance.now() - t0) + 'ms');
}
export const Save = {
  get ready() { return ready; },
  stars() { return read().stars || {}; },
  // highest level reached: the level after the furthest one beaten
  nextLevel(max = 500) { const s = this.stars(); let m = -1; for (const k in s) if (+s[k] > 0) m = Math.max(m, +k); return Math.min(max - 1, m + 1); },
  recordWin(li, stars) { const o = read(); o.stars = o.stars || {}; o.stars[li] = Math.max(+o.stars[li] || 0, stars); write(o); },
  boosts() { return window.Eco ? Eco.boosts() : read().boost || [3, 2, 1, 1]; },
  useBoost(k) { const o = read(); o.boost = o.boost || [3, 2, 1, 1]; if (!(o.boost[k] > 0)) return false; o.boost[k]--; if (!write(o)) return false; window.Eco && Eco.changed && Eco.changed(); return true; },
  tut(name) { return !!(read().tut || {})[name]; },
  setTut(name) { const o = read(); o.tut = o.tut || {}; o.tut[name] = 1; write(o); },
};
