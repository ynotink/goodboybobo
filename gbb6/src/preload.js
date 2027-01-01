// Warm-up after startup: the first visit to each page used to wait for its pictures to download over the network.
// Once Home is on screen, this quietly downloads (compressed bytes only, into the app's HTTP cache; nothing is decoded
// or kept in memory) the pictures each menu page needs on its first visit, three at a time, most-likely pages first.
// It pauses while a level is being played so gameplay never competes for the connection, and stops when done.
import { A, allListed } from './assets.js';
import { log } from './diag.js';
import DATA from './map_data.json';
const GROUPS = [
  ['shop', (p) => p.startsWith('art26/shop/')],
  ['toys', (p) => p.startsWith('art26/toybox/') || p.includes('/toy3/toys/')],
  ['friends', (p) => p.startsWith('art26/friends/')],
  ['map', (p) => p.startsWith('art26/map/ui/') || p.startsWith('art26/map/lettering/')],
  ['settings', (p) => p.startsWith('art26/settings/')],
  ['popups', (p) => p.startsWith('art26/popups/')],
];
let started = false;
export function startPreload(App, Save) {
  if (started || App.soak) return; started = true;
  const all = allListed(), seen = new Set(), queue = [];
  // the Map's weather painting and island for the player's current chapter (not all 50)
  try {
    const n = Save.nextLevel() + 1, d = DATA.dest.find((x) => n >= x.first && n <= x.first + 9) || DATA.dest[0];
    const sky = d.sky === 'Dawn' || d.sky === 'Sunset' ? 'bovo11/rd/map3/bglocked/Map_' + d.sky + '_Final_Locked.webp' : 'art26/map/weather/Map_' + d.sky + '_Locked.png';
    queue.push(sky, 'bovo11/rd/lite/phone2/map3/plateaus50/' + d.island);
  } catch (e) {}
  for (const [, test] of GROUPS) for (const p of all) if (test(p)) queue.push(p);
  const t0 = performance.now(); let bytes = 0, files = 0;
  const next = async () => {
    while (queue.length) {
      if (App.cur === 'level') { await new Promise((r) => setTimeout(r, 1500)); continue; }
      const p = queue.shift();
      if (seen.has(p)) continue; seen.add(p);
      try { const r = await fetch(A(p), { priority: 'low' }); const b = await r.arrayBuffer(); bytes += b.byteLength; files++; } catch (e) {}
    }
  };
  Promise.all([next(), next(), next()]).then(() => log('preload done', files + ' files', Math.round(bytes / 1e5) / 10 + ' MB', Math.round(performance.now() - t0) + 'ms'));
}
