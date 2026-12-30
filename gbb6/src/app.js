// Good Boy Bobo — app shell (new project).
// One page. Every screen is built the first time it is opened and then kept; switching hides one and shows another,
// so nothing is rebuilt, re-downloaded or re-decoded on a tab tap (memory stays flat no matter how often you switch).
import { BUILD, A, img } from './assets.js';
import { log, diagInit } from './diag.js';
import { Bars } from './bars.js';
import { Audio } from './audio.js';
import { Home } from './screens/home.js';
import { Level } from './screens/level.js';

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
export const safe = {
  top() { const v = document.getElementById('sa').getBoundingClientRect().height; return v > 0 ? v : notchFallback('t'); },
  bottom() { const v = document.getElementById('sb').getBoundingClientRect().height; return v > 0 ? v : notchFallback('b'); },
};

// ---------- toast ----------
let tt;
export function toast(msg) {
  let e = document.getElementById('toast');
  if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
  e.textContent = msg; e.style.opacity = 1; clearTimeout(tt); tt = setTimeout(() => (e.style.opacity = 0), 1800);
}

// ---------- screens ----------
const DEFS = { home: Home, level: Level };
const screens = {};
let cur = null;
export const App = {
  get cur() { return cur; },
  screens,
  safe, toast,
  geo: null,
  go(name, arg) {
    const t0 = performance.now();
    if (!DEFS[name]) { toast('Coming in the next build'); return; }
    let s = screens[name];
    if (!s) {
      const el = document.createElement('div');
      el.className = 'scr'; el.dataset.s = name; el.hidden = true;
      app.appendChild(el);
      s = screens[name] = new DEFS[name](el, App);
      s.el = el;
      s.layout && s.layout(App.geo);
      log('build', name, Math.round(performance.now() - t0) + 'ms');
    }
    const prev = cur ? screens[cur] : null;
    if (prev && prev !== s) { prev.el.hidden = true; prev.hide && prev.hide(); }
    cur = name;
    s.el.hidden = false;
    s.show && s.show(arg);
    Bars.set(s.bars === false ? null : s.tab || null);
    requestAnimationFrame(() => log('show', name, Math.round(performance.now() - t0) + 'ms'));
  },
};
window.GBB6 = App;

// ---------- layout ----------
let lastKey = '';
function layout() {
  const key = [innerWidth, innerHeight, safe.top(), safe.bottom()].join(',');
  if (key === lastKey) return;
  lastKey = key;
  App.geo = Bars.layout({ W: innerWidth, H: innerHeight, sat: safe.top(), sab: safe.bottom() });
  for (const k in screens) screens[k].layout && screens[k].layout(App.geo);
  log('layout', key);
}
['resize', 'orientationchange', 'pageshow'].forEach((e) => addEventListener(e, () => requestAnimationFrame(layout)));
try { new ResizeObserver(() => layout()).observe(document.getElementById('sa')); } catch (e) {}
document.addEventListener('visibilitychange', () => { if (!document.hidden) layout(); Audio.visibility(!document.hidden); for (const k in screens) screens[k].visibility && screens[k].visibility(!document.hidden && cur === k); });

// ---------- boot ----------
(async function boot() {
  const t0 = performance.now();
  diagInit(App);
  const bar = document.querySelector('#bootbar i');
  bar.style.width = '20%';
  try { await (window.GBB_KEEP && GBB_KEEP.ready); } catch (e) {}
  bar.style.width = '45%';
  Bars.init(App);
  Audio.init();
  layout();
  // first screen: Home art must be on screen before the loading cover goes away
  App.go('home');
  try { await screens.home.ready; } catch (e) {}
  bar.style.width = '100%';
  const boot = document.getElementById('boot');
  boot.classList.add('gone');
  setTimeout(() => boot.remove(), 300);
  log('boot', Math.round(performance.now() - t0) + 'ms');
  // warm the level screen in the background so the first Play is instant
  setTimeout(() => { try { Level.warm(); } catch (e) {} }, 1200);
})();
