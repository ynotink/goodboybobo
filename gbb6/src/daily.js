// Daily Gift (restored from the live game, Dec 31). Same rules and save as before: one gift a day, a 7-day streak,
// missing a day starts over at Day 1; rewards 20/25/30/40/50/60 bones and Day 7 = 100 bones + a free booster.
// State stays in 'gbb_daily' {n: days claimed in the streak, last: 'Y-M-D'} so existing players keep their streak.
// Art: Option C technical exports (frame, tile states, Day 7 bar, mystery badge, reused check / gift / bone); live values.
import { modal, pic, words, hit, slice3, NAVY, CREAM } from './ui.js';
import { emit } from './events.js';
import { crop } from './glyphs.js';
import { Audio } from './audio.js';
import { Bars } from './bars.js';
import { log } from './diag.js';

const D = 'art26/daily/', KEY = 'gbb_daily';
export const REWARDS = [[20], [25], [30], [40], [50], [60], [100, 1]];
const day = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const yesterday = () => { const x = new Date(); x.setDate(x.getDate() - 1); return day(x); };
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
// ready: today's gift not yet taken; idx: the day (0..6) that is ready, or the one taken today
export function state() {
  const g = read(), ready = g.last !== day();
  const streak = g.last === day() || g.last === yesterday() ? g.n || 0 : 0;
  return { ready, idx: ready ? streak % 7 : ((g.n || 1) - 1) % 7 };
}
const untilMidnight = () => { const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); return m - n; };
const fmt = (ms) => { const m = Math.max(1, Math.floor(ms / 60000)), h = Math.floor(m / 60); return h ? h + 'h ' + String(m % 60).padStart(2, '0') + 'm' : m + 'm'; };

// the grant itself: writes the streak first, then hands over the bones (and Day 7's booster) exactly once
export function claim() {
  const s = state();
  if (!s.ready) return null;
  const g = read(); g.n = s.idx + 1; g.last = day();
  try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) { return null; }
  const [bones, boost] = REWARDS[s.idx], E = window.Eco;
  let bk = -1;
  if (E) { E.addBones(bones); if (boost) { bk = Math.floor(Math.random() * 4); E.addBoost(bk, 1); } }
  log('daily gift', 'day', s.idx + 1, '+' + bones, boost ? 'booster ' + bk : '');
  emit('gift.claim', { day: s.idx + 1, bones, booster: bk });
  try { window.dispatchEvent(new Event('gbb-daily')); } catch (e) {}
  return { day: s.idx + 1, bones, boost: bk };
}

// Option C technical export layout (Jan 2 2027): exact approved frame (title, X and green Collect surface painted in),
// two rows of three day tiles, a full-width gold Day 7 bar with the gift, bones and the mystery booster badge (Day 7's
// booster is picked at claim time, so it stays a mystery), and live words in the Jewel lettering.
const TILE = [[111, 337], [428, 337], [745, 337], [111, 606], [428, 606], [745, 606]];
let open_ = null;
export function openDaily(App) {
  if (open_ && !open_.closed()) return open_;
  const s = state();
  const M = (open_ = modal(D + 'daily_gift_frame.png', { size: [1163, 1352], closeRect: [945, 90, 145, 140], label: 'Daily Gift', width: 0.94 }));
  const c = M.body, W = (t, r, pt, o = {}) => words(t, r, Object.assign({ color: CREAM, edge: NAVY, size: pt / r[3] }, o));
  const stOf = (i) => (i < s.idx || (!s.ready && i === s.idx) ? 'claimed' : i === s.idx ? 'available' : 'future');
  emit('gift.open', { day: s.idx + 1, ready: s.ready });
  c.appendChild(W(s.ready ? 'Day ' + (s.idx + 1) + ' is ready!' : 'Next gift in ' + fmt(untilMidnight()), [125, 247, 913, 86], 76));
  TILE.forEach(([x, y], i) => {
    const st = stOf(i);
    // available tile art is 298 x 264 (gold rim), the others 282 x 253: each fitted to the 300 x 263 tile box
    c.appendChild(pic(D + 'reward_tile_' + st + '.png', st === 'available' ? [x, y, 300, 263] : [x + 4, y + 2, 292, 259]));
    c.appendChild(W('Day ' + (i + 1), [x + 3, y + 10, 294, 67], 58));
    c.appendChild(crop(D + 'reward_bone_icon.png', [16, 16, 285, 224], [317, 256], [x + 55 + (190 - 140) / 2, y + 72, 140, 110]));
    c.appendChild(W(String(REWARDS[i][0]), [x, y + 180, 300, 76], 78));
    if (st === 'claimed') c.appendChild(crop(D + 'claimed_check.png', [8, 24, 240, 207], [256, 256], [x + 209, y + 166, 86, 86]));
  });
  // Day 7: gold bar, gift, live amount, mystery booster badge
  const st7 = stOf(6);
  c.appendChild(slice3(D + 'day7_surface.png', [901, 247], 110, 110, [112, 880, 934, 235]));
  c.appendChild(crop(D + 'day7_bonus.png', [32, 8, 448, 496], [512, 512], [124 + (245 - 209) / 2, 883, 209, 231]));
  c.appendChild(W('Day 7', [370, 886, 457, 69], 61));
  c.appendChild(crop(D + 'reward_bone_icon.png', [16, 16, 285, 224], [317, 256], [373, 977, 103, 81]));
  c.appendChild(W(REWARDS[6][0] + ' +', [478, 966, 243, 108], 73));
  c.appendChild(pic(D + 'booster_mystery_visible.png', [822, 940, 145, 113]));
  c.appendChild(W('1 Booster', [715, 1019, 310, 65], 54));
  if (st7 === 'claimed') c.appendChild(crop(D + 'claimed_check.png', [8, 24, 240, 207], [256, 256], [950, 1020, 86, 86]));
  // Collect: live label on the painted green surface
  let taken = false;
  const lab = W(s.ready ? 'Collect' : 'OK', [195, 1125, 773, 145], 100);
  c.appendChild(lab);
  const press = document.createElement('div'); press.style.cssText = 'position:absolute;left:0;top:0';
  const btn = hit([195, 1125, 773, 145], s.ready ? 'Collect ' + REWARDS[s.idx][0] + ' bones' : 'OK', () => {
    if (taken || !s.ready) { M.close(); return; }
    taken = true; btn.disabled = true;
    const r = claim();
    if (!r) { M.close(); return; }
    try { navigator.vibrate && navigator.vibrate(30); } catch (e) {}
    Audio.play('gift_claim');
    Bars.hud && Bars.hud();
    App && App.toast('+' + r.bones + ' bones' + (r.boost >= 0 ? ' and a free booster!' : '!'));
    setTimeout(() => M.close(), 350);
  }, lab);
  c.appendChild(btn);
  M.fit();
  return M;
}
// Home calls this once it is on screen: the gift opens by itself once per app session on a day it is ready
let shownFor = '';
export function maybeDaily(App) {
  if (App.soak || shownFor === day() || !state().ready) return;
  shownFor = day();
  openDaily(App);
}
