// One shared top bar (lives | bones | gear) and one shared tab bar, identical and in the same spot on every screen that has them.
// Positions are in the approved Home canvas (1414 wide): bar art 34..1380 x 208..414, tab bar 0..1414 x 2628..3072.
import { A } from './assets.js';
import { detachMedia, attachMedia, el } from './screen.js';
import { paint, short } from './glyphs.js';
import { Audio } from './audio.js';
const BAR = { x: 34, y: 208, w: 1346, h: 206 }, TAB = { w: 1414, h: 444 };
const SL = { lives: [216, 253, 132, 110, 0.98], bones: [695, 253, 340, 110, 0.93] };
const HIT = { addLives: [340, 245, 125, 132], addBones: [1035, 240, 140, 142], settings: [1190, 208, 192, 206] };
const TABS = [['shop', 0, 283, 'Shop'], ['toys', 283, 283, 'Toy Box'], ['home', 566, 282, 'Home'], ['friends', 848, 283, 'Friends'], ['map', 1131, 283, 'Map']];
const TABART = { shop: 'phone2/bars/tab_shop', toys: 'phone2/bars/tab_toyBox', home: 'phone2/bars/tab_home', friends: 'phone2/bars/tab_friends', map: 'bars/tab_map', none: 'phone3/bars/tab_none' };
let root, top, tab, slots = {}, tabImgs = {}, App, G = {}, last = '', active = null;

function button(parent, label, fn) {
  const b = document.createElement('button');
  b.className = 'hit'; b.setAttribute('aria-label', label);
  b.addEventListener('pointerdown', () => Audio.tap());
  b.addEventListener('click', fn);
  parent.appendChild(b);
  return b;
}
export const Bars = {
  init(app) {
    App = app;
    root = document.createElement('div'); root.id = 'bars'; root.hidden = true;
    top = document.createElement('div'); top.className = 'top';
    top.appendChild(el('bovo11/rd/phone3/bars/top_bar.webp', 'left:0;top:0;width:100%;height:100%'));
    for (const n in SL) { const s = document.createElement('div'); s.style.cssText = 'position:absolute'; top.appendChild(s); slots[n] = s; }
    top._b = {
      addLives: button(top, 'Get more lives', () => App.go('shop')),
      addBones: button(top, 'Get more bones', () => App.go('shop')),
      settings: button(top, 'Settings', () => App.go('settings')),
    };
    tab = document.createElement('div'); tab.className = 'tab';
    for (const k in TABART) { const i = el('bovo11/rd/' + TABART[k] + '.webp', 'left:0;top:0;width:100%;height:100%;visibility:hidden'); tab.appendChild(i); tabImgs[k] = i; }
    tab._b = TABS.map(([id, x, w, lbl]) => { const b = button(tab, lbl, () => { if (id !== active) App.go(id); }); b._x = [x, w]; b._id = id; return b; });
    root.append(top, tab);
    document.body.appendChild(root);
    // numbers change only when the economy says so (it wakes itself for the next heart refill); no polling timer
    if (window.Eco) Eco.on(() => this.hud());
    detachMedia(root);
  },
  layout({ W, H, sat, sab }) {
    const k = W / 1414, bw = BAR.w * k, bh = BAR.h * k, bx = BAR.x * k, by = Math.max(sat, 0) + 2;
    Object.assign(top.style, { left: bx + 'px', top: by + 'px', width: bw + 'px', height: bh + 'px' });
    for (const n in SL) { const r = SL[n]; Object.assign(slots[n].style, { left: (r[0] - BAR.x) * k + 'px', top: (r[1] - BAR.y) * k + 'px', width: r[2] * k + 'px', height: r[3] * k + 'px' }); }
    for (const n in HIT) { const r = HIT[n]; Object.assign(top._b[n].style, { left: (r[0] - BAR.x) * k + 'px', top: (r[1] - BAR.y) * k + 'px', width: r[2] * k + 'px', height: r[3] * k + 'px' }); }
    const th = TAB.h * k;
    Object.assign(tab.style, { top: H - th + 'px', width: W + 'px', height: th + 'px' });
    tab._b.forEach((b) => Object.assign(b.style, { left: b._x[0] * k + 'px', top: '0px', width: b._x[1] * k + 'px', height: th + 'px' }));
    Object.assign(G, { W, H, sat, sab, k, barTop: by, barH: bh, barMid: by + bh / 2, barBottom: by + bh, tabTop: H - th, tabH: th });
    last = ''; this.hud();
    return G;
  },
  // a screen's art canvas: scale + offset so its bar line sits on the shared bar and its key content stays above the tab bar
  fitArt(Wc, artMid, artKeep, artBottom) {
    const g = G, margin = 6;
    let s = Math.min(g.W / Wc, (g.tabTop - margin - g.barMid) / Math.max(1, artKeep - artMid));
    if (artBottom) { const s2 = (g.tabTop + 1 - g.barMid) / (artBottom - artMid); if (s2 > s && s2 <= (g.W / Wc) * 1.06) s = s2; }
    return { s, ox: (g.W - Wc * s) / 2, oy: g.barMid - artMid * s };
  },
  set(tabId) {
    if (!tabId) { if (!root.hidden) { root.hidden = true; detachMedia(root); } active = null; return; }
    if (root.hidden) { root.hidden = false; attachMedia(top); }
    active = tabId;
    // only the current tab picture is attached
    for (const k in tabImgs) { const i = tabImgs[k]; if (k === tabId) { if (!i.getAttribute('src') && i.dataset.src) i.src = i.dataset.src; i.style.visibility = 'visible'; } else { if (i.getAttribute('src')) { i.dataset.src = i.getAttribute('src'); i.removeAttribute('src'); } i.style.visibility = 'hidden'; } }
    tab._b.forEach((b) => (b._id === tabId ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    this.hud();
  },
  hud() {
    if (!top || root.hidden) return;
    const hv = window.Eco ? Eco.hearts() : 5, bv = window.Eco ? Eco.bones() : 0, key = short(hv) + '|' + short(bv);
    if (key === last) return;
    last = key;
    const k = G.k || innerWidth / 1414;
    paint(slots.lives, short(hv), 'bar', SL.lives[2] * k, SL.lives[3] * k, SL.lives[4], 0.025);
    paint(slots.bones, short(bv), 'bar', SL.bones[2] * k, SL.bones[3] * k, SL.bones[4], 0.025);
  },
  get geo() { return G; },
};
