// Daily Gift (restored from the live game, Dec 31). Same rules and save as before: one gift a day, a 7-day streak,
// missing a day starts over at Day 1; rewards 20/25/30/40/50/60 bones and Day 7 = 100 bones + a free booster.
// State stays in 'gbb_daily' {n: days claimed in the streak, last: 'Y-M-D'} so existing players keep their streak.
// Art: ChatGPT's Daily Gift pieces (frame, tile states, check, Day 7 gift, Collect); days and amounts are live.
import { modal, pic, words, button, NAVY } from './ui.js';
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
  return { day: s.idx + 1, bones, boost: bk };
}

const TILES = [[125, 350], [418, 350], [711, 350], [125, 595], [418, 595], [711, 595], [418, 842]];
let open_ = null;
export function openDaily(App) {
  if (open_ && !open_.closed()) return open_;
  const s = state();
  const M = (open_ = modal(D + 'daily_gift_frame.png', 'Daily Gift'));
  const c = M.card;
  const stOf = (i) => (i < s.idx || (!s.ready && i === s.idx) ? 'claimed' : i === s.idx ? 'available' : 'future');
  TILES.forEach(([x, y], i) => {
    const st = stOf(i), t = document.createElement('div');
    t.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:244px;height:244px;pointer-events:none`;
    t.appendChild(pic(D + 'reward_tile_' + st + '.png', [0, 0, 244, 244]));
    const onDark = st !== 'future'; // today's tile is deep blue and claimed tiles are grey-blue: white lettering there
    t.appendChild(words('Day ' + (i + 1), [12, 11, 220, 50], { color: onDark ? '#fff' : NAVY, edge: onDark ? NAVY : null, size: 0.78 }));
    if (i === 6) t.appendChild(pic(D + 'day7_bonus.png', [54, 52, 136, 136]));
    else t.appendChild(crop(D + 'reward_bone_icon.png', [16, 16, 285, 224], [317, 256], [54, 72, 136, 107]));
    const [b, boost] = REWARDS[i];
    t.appendChild(words(boost ? b + ' + booster' : String(b), [12, 181, 220, 50], { color: onDark ? '#fff' : NAVY, edge: onDark ? NAVY : null, size: boost ? 0.62 : 0.82 }));
    if (st === 'claimed') t.appendChild(crop(D + 'claimed_check.png', [8, 24, 240, 207], [256, 256], [141, 144, 88, 76]));
    c.appendChild(t);
  });
  c.appendChild(words('Day 7\nbonus!', [680, 880, 270, 130], { color: '#fff', edge: NAVY, size: 0.78, lines: 2 }));
  const status = words(s.ready ? 'Day ' + (s.idx + 1) + ' gift is ready!' : 'Next gift in ' + fmt(untilMidnight()), [116, 300, 848, 48], { color: '#fff', edge: NAVY, size: 0.8 });
  c.appendChild(status);
  let taken = false;
  const btn = button(D + 'collect_button_blank.png', [259, 117], [58, 58], [260, 1099, 560, 150], s.ready ? 'Collect' : 'OK', () => {
    if (taken || !s.ready) { M.close(); return; }
    taken = true;
    const r = claim();
    if (!r) { M.close(); return; }
    try { navigator.vibrate && navigator.vibrate(30); } catch (e) {}
    Audio.play('gift_claim');
    Bars.hud && Bars.hud();
    App && App.toast('+' + r.bones + ' bones' + (r.boost >= 0 ? ' and a free booster!' : '!'));
    setTimeout(() => M.close(), 350);
  }, c);
  if (s.ready) btn.b.setAttribute('aria-label', 'Collect ' + REWARDS[s.idx][0] + ' bones');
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
