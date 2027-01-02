// Start-up downloads with true progress. Two lists:
//  - required: what Home and each menu page (Shop, Toy Box, Friends, Map incl. the player's current chapter, Settings)
//    need on their first visit, plus the shared bars. The loading screen's bar follows the real bytes of these files.
//  - later: level pop-ups, fetched quietly after Home is up (paused while a level is played).
// Files are downloaded into the app's HTTP cache only (nothing decoded or kept in memory), three at a time; a file that
// fails (offline) counts as finished so start-up can never hang. Nothing else of the campaign is fetched.
import { A, allListed } from './assets.js';
import { log } from './diag.js';
import DATA from './map_data.json';
import SIZES from './sizes.json';
const REQUIRED = [
  (p) => p.startsWith('art26/shared/') || p.startsWith('art26/home/') || p === 'bovo11/rd/v3/anim/home_v2_poster.webp',
  (p) => p.startsWith('art26/shop/') && !p.startsWith('art26/shop/catalog/'), // the first Shop page; the scrolling catalog loads later
  (p) => p.startsWith('art26/daily/') || p.startsWith('art26/home/gift/'), // Daily Gift can open on Home right after start-up
  (p) => p.startsWith('art26/toybox/') || p.includes('/toy3/toys/'),
  (p) => p.startsWith('art26/friends/'),
  (p) => p.startsWith('art26/map/ui/') || p.startsWith('art26/map/lettering/'),
  (p) => p.startsWith('art26/settings/'),
];
const LATER = [(p) => p.startsWith('art26/popups/'), (p) => p.startsWith('art26/shop/catalog/'), (p) => p.startsWith('art26/account/')];
const listFor = (tests, all) => { const out = []; for (const t of tests) for (const p of all) if (t(p) && !out.includes(p)) out.push(p); return out; };
export function startPreload(App, Save) {
  const all = allListed(), req = [];
  try { // the Map's weather painting and island for the player's current chapter (not all 50)
    const n = Save.nextLevel() + 1, d = DATA.dest.find((x) => n >= x.first && n <= x.first + 9) || DATA.dest[0];
    req.push(d.sky === 'Dawn' || d.sky === 'Sunset' ? 'bovo11/rd/map3/bglocked/Map_' + d.sky + '_Final_Locked.webp' : 'art26/map/weather/Map_' + d.sky + '_Locked.png', 'bovo11/rd/lite/phone2/map3/plateaus50/' + d.island);
  } catch (e) {}
  for (const p of listFor(REQUIRED, all)) if (!req.includes(p)) req.push(p);
  const later = listFor(LATER, all).filter((p) => !req.includes(p));
  const total = req.reduce((a, p) => a + (SIZES[p] || 20000), 0);
  const st = { total, done: 0, files: 0, failed: 0, requiredDone: false, t0: performance.now(), listeners: [] };
  const fetchOne = async (p, count) => {
    try { const r = await fetch(A(p), { priority: count ? 'high' : 'low' }); if (!r.ok) throw Error(r.status); await r.arrayBuffer(); } catch (e) { st.failed++; }
    if (count) { st.done += SIZES[p] || 20000; st.files++; st.listeners.forEach((f) => f()); }
  };
  const run = async (list, count) => { while (list.length) { if (!count && App.cur === 'level') { await new Promise((r) => setTimeout(r, 1500)); continue; } await fetchOne(list.shift(), count); } };
  const q = req.slice();
  let go; const gate = new Promise((r) => (go = r));
  st.start = () => go();
  st.required = gate.then(() => Promise.all([run(q, true), run(q, true), run(q, true)])).then(() => {
    st.requiredDone = true; st.listeners.forEach((f) => f());
    log('startup files ready', st.files + ' files', Math.round(st.done / 1e5) / 10 + ' MB', Math.round(performance.now() - st.t0) + 'ms', st.failed ? st.failed + ' failed' : '');
    const l = later.slice(); return Promise.all([run(l, false), run(l, false)]);
  });
  st.progress = () => Math.min(1, st.done / st.total);
  st.on = (f) => st.listeners.push(f);
  return st;
}
