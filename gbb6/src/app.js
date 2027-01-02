// Good Boy Bobo B6 — app shell.
// One page. Screens are created when opened. Only the screen on view has its pictures, videos, timers and live
// listeners attached; the previous screen is kept as an empty shell for a quick return, and anything older is destroyed.
import { BUILD } from './assets.js';
import { log, diagInit } from './diag.js';
import { Bars } from './bars.js';
import { Audio } from './audio.js';
import { Home } from './screens/home.js';
import { Level } from './screens/level.js';
import { Shop } from './screens/shop.js';
import { Friends } from './screens/friends.js';
import { Settings } from './screens/settings.js';
import { MapScreen } from './screens/map.js';
import { ToyBox } from './screens/toybox.js';
import { Soak } from './soak.js';
import { initSave, Save } from './save.js';
import { startPreload } from './preload.js';
import { runLoader } from './loader.js';

const app = document.getElementById('app');
const label = document.createElement('div');
label.id = 'label'; label.textContent = 'B6 ' + BUILD;
document.body.appendChild(label);

// ---------- safe area ----------
// iOS can report a 0 inset after a reload and never correct it; inside the iPhone app a 0 on a notched phone is never real.
const inApp = () => { try { return !!(window.webkit && webkit.messageHandlers && webkit.messageHandlers.iap); } catch (e) { return false; } };
function notchFallback(edge) {
  const w = innerWidth, h = innerHeight;
  if (!inApp() || w >= h || h < 800 || w > 500) return 0;
  if (edge === 'b') return 34;
  return h >= 950 ? 62 : h >= 930 ? 59 : h >= 920 ? 47 : h >= 905 ? 68 : h >= 870 ? 62 : h >= 850 ? 59 : h >= 840 ? 47 : 50;
}
const safe = {
  top() { const v = document.getElementById('sa').getBoundingClientRect().height; return v > 0 ? v : notchFallback('t'); },
  bottom() { const v = document.getElementById('sb').getBoundingClientRect().height; return v > 0 ? v : notchFallback('b'); },
};
let tt;
function toast(msg) {
  let e = document.getElementById('toast');
  if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
  e.textContent = msg; e.style.opacity = 1; clearTimeout(tt); tt = setTimeout(() => (e.style.opacity = 0), 1800);
}

// ---------- screens ----------
const DEFS = { home: Home, level: Level, shop: Shop, friends: Friends, settings: Settings, map: MapScreen, toys: ToyBox };
const KEEP = 2; // the screen on view + the one before it (as an empty shell)
const alive = new Map(); // name -> screen, most recent last
let cur = null, transitions = 0, goToken = 0, pending = null, shownFirst;
const firstShown = new Promise((r) => (shownFirst = r));
export const App = {
  get cur() { return cur; },
  get screens() { const o = Object.fromEntries(alive); if (pending) o[pending.key] = pending; return o; },
  get transitions() { return transitions; },
  safe, toast, geo: null, soak: null,
  // The destination is built and drawn while hidden (pictures fetched, decoded and painted) and shown only as a finished
  // picture; the current screen stays on view until then. A safety cap (900 ms) shows it anyway on a very slow load.
  go(name, arg) {
    const t0 = performance.now();
    if (!DEFS[name]) { toast('Coming in the next build'); return; }
    const token = ++goToken;
    const prev = cur ? alive.get(cur) : null;
    if (pending && pending !== alive.get(cur) && pending.key !== name) { pending.root.hidden = true; pending.detach(); }
    let s = alive.get(name);
    if (!s || s.dead) {
      const el = document.createElement('div');
      el.className = 'scr'; el.dataset.s = name; el.hidden = true;
      app.appendChild(el);
      s = new DEFS[name](el, App);
      s.layout && App.geo && s.layout(App.geo);
    }
    s.key = name;
    if (prev === s) { s.show && s.show(arg); return; }
    pending = s;
    s.root.style.visibility = 'hidden';
    s.root.hidden = false;
    s.attach();
    s.show && s.show(arg);
    const tab = s.bars === false ? null : s.tab || null;
    const ready = Promise.all([s.prepared(), tab ? Bars.warm() : null]);
    Promise.race([ready, new Promise((r) => setTimeout(r, 900))]).then(() => {
      if (token !== goToken) return; // a newer tap took over
      pending = null;
      alive.delete(name); alive.set(name, s);
      if (prev && prev !== s) { prev.hide && prev.hide(); prev.root.hidden = true; prev.detach(); }
      s.root.style.visibility = '';
      Bars.set(tab);
      cur = name; transitions++;
      // destroy anything beyond the screen on view and the one before it
      while (alive.size > KEEP) { const [n, old] = alive.entries().next().value; alive.delete(n); old.destroy(); log('destroy', n); }
      const dt = Math.round(performance.now() - t0);
      App.lastShow = { name, ms: dt, at: Math.round(performance.now()) };
      shownFirst();
      requestAnimationFrame(() => log('show', name, dt + 'ms (finished picture)'));
    });
  },
};
window.GBB6 = App;

// ---------- layout ----------
let lastKey = '', ready = false;
function layout() {
  if (!ready) return; // the bars exist only after boot
  const key = [innerWidth, innerHeight, safe.top(), safe.bottom()].join(',');
  if (key === lastKey) return;
  lastKey = key;
  App.geo = Bars.layout({ W: innerWidth, H: innerHeight, sat: safe.top(), sab: safe.bottom() });
  for (const s of alive.values()) s.layout && s.layout(App.geo);
  log('layout', key);
}
['resize', 'orientationchange', 'pageshow'].forEach((e) => addEventListener(e, () => requestAnimationFrame(layout)));
try { new ResizeObserver(() => layout()).observe(document.getElementById('sa')); } catch (e) {}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) layout();
  Audio.visibility(!document.hidden);
  const s = cur && alive.get(cur);
  s && s.visibility && s.visibility(!document.hidden);
});

// ---------- boot ----------
(async function boot() {
  const t0 = performance.now();
  diagInit(App);
  // B6 has its own service worker for this folder: it never serves stored copies, so an older cached game can't interfere
  try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { scope: './' }).catch((e) => log('sw', e && e.message)); } catch (e) {}
  // start-up downloads begin at once, under the studio card
  const pre = App.soak ? null : startPreload(App, Save);
  const ld = pre ? runLoader(pre, firstShown, safe) : null;
  try { document.fonts && document.fonts.load('48px "GBB Jewel"'); } catch (e) {} // register the Jewel Bold lettering once, early (canvas text needs it loaded)
  await initSave();
  Bars.init(App);
  Audio.init();
  ready = true;
  layout();
  if (ld) await ld.up; // Home starts building once the loading screen is showing, so it never delays it
  App.go('home');
  await (ld ? ld.done : firstShown);
  App.booted = true; (App._onBoot || []).splice(0).forEach((f) => { try { f(); } catch (e) {} });
  if (!pre) { const b = document.getElementById('boot'); b.classList.add('gone'); setTimeout(() => b.remove(), 250); }
  log('boot', Math.round(performance.now() - t0) + 'ms');
  Soak.init(App);
})();
