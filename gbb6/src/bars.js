// Shared top bar and tab bar (Premium UI, Dec 31 2026), identical on every screen that has them.
// Built from the individual approved components, placed at the positions measured from the approved page proofs
// (1290 x 2796 logical canvas, shown full width). Lives, bones and the tab labels are live; nothing is a screenshot.
// The pill, tab-bar base and selected tile stretch with fixed corners (nine-slice) so their rounded ends never distort.
import { emit } from './events.js';
import { A } from './assets.js';
import { detachMedia, attachMedia, el } from './screen.js';
import { crop, paint, short } from './glyphs.js';
import { Audio } from './audio.js';
const T = 'art26/shared/top_hud/', N = 'art26/shared/nav/';
// proof positions (content boxes, transparent padding excluded)
const HUD = {
  heart: [T + 'heart_icon.png', [16, 16, 261, 221], [293, 253], [88, 73, 105, 88]],
  bone: [T + 'bone_icon.png', [16, 16, 285, 224], [317, 256], [499, 66, 118, 92]],
  plusL: [T + 'plus_button.png', [16, 16, 230, 230], [262, 262], [314, 67, 95, 95]],
  plusB: [T + 'plus_button.png', [16, 16, 230, 230], [262, 262], [904, 67, 95, 95]],
  gear: [T + 'settings_button.png', [16, 16, 285, 275], [317, 307], [1081, 35, 169, 164]],
};
const PILL = [28.7, 32.4, 1026.6, 164.9], SEP = [453, 75, 5, 76], LIVES = [203, 75, 104, 80], BONES = [622, 75, 276, 80];
const HITS = { addLives: [296, 49, 131, 131, 'Get more lives', 'shop'], addBones: [886, 49, 131, 131, 'Get more bones', 'shop'], settings: [1070, 30, 190, 175, 'Settings', 'settings'] };
const PLATE_BOTTOM = 291; // the plate's bottom edge in the approved page proofs (lip outline at the screen edges ~ y 245)
const TABS = [['shop', 'Shop', 'shop_icon', [292, 308]], ['toys', 'Toy Box', 'toy_box_icon', [318, 294]], ['home', 'Home', 'home_icon', [312, 299]], ['friends', 'Friends', 'friends_icon', [306, 302]], ['map', 'Map', 'map_icon', [311, 307]]];
const NAV_H = 316, ICON_Y = 115, ICON_K = 0.64, ICON_ACTIVE = 0.694, LABEL_Y = 250, LABEL_PX = 56, TILE = [244, 296, 7];
let root, top, plate, fill, nav, tile, slots = {}, tabs = [], App, G = {}, last = '', active = null;

const box = (e, [x, y, w, h], s) => Object.assign(e.style, { position: 'absolute', left: x * s + 'px', top: y * s + 'px', width: w * s + 'px', height: h * s + 'px' });
// nine-slice: `cut` slice sizes in source px (top right bottom left), `k` corner scale; the 16 px transparent padding sits inside the slices
// cut in ORIGINAL source px; written as percentages so it stays right after the build resizes the file
function slice(src, cut, k, [sw, sh]) {
  const d = document.createElement('div');
  d.style.cssText = `position:absolute;box-sizing:border-box;border-style:solid;border-color:transparent;border-image-source:url("${A(src)}");border-image-slice:${cut.map((c, i) => ((c / (i % 2 ? sw : sh)) * 100).toFixed(3) + '%').join(' ')} fill;border-image-repeat:stretch`;
  d._cut = cut; d._k = k;
  return d;
}
// k = source px -> proof units; s = proof units -> CSS px. The 16 px transparent padding sits inside the slices.
function placeSlice(d, [x, y, w, h], s) {
  const p = 16 * d._k, bw = d._cut.map((c) => c * d._k * s + 'px').join(' ');
  d.style.borderWidth = bw; d.style.borderImageWidth = bw;
  box(d, [x - p, y - p, w + 2 * p, h + 2 * p], s);
}
function button(parent, label, fn) {
  const b = document.createElement('button');
  b.className = 'hit'; b.setAttribute('aria-label', label);
  b.addEventListener('pointerdown', () => { Audio.tap(); if (b._art) b._art.style.transform = 'scale(.96)'; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => b.addEventListener(e, () => { if (b._art) b._art.style.transform = ''; }));
  b.addEventListener('click', fn);
  parent.appendChild(b);
  return b;
}
export const Bars = {
  init(app) {
    App = app;
    root = document.createElement('div'); root.id = 'bars'; root.hidden = true;
    // ---- top bar ----
    top = document.createElement('div'); top.className = 'top';
    fill = document.createElement('div'); fill.style.cssText = 'position:absolute;left:0;top:0;background:#00f8fc'; // Option C header's flat top colour (sampled from the installed plate), continued under the status bar
    plate = el(T + 'curved_header_panel.png', 'position:absolute;max-width:none');
    top.append(fill, plate);
    this.pill = slice(T + 'resource_pill_empty.png', [0, 117, 0, 117], 0.8123, [1616, 235]); top.appendChild(this.pill);
    this.sep = document.createElement('div'); this.sep.style.cssText = 'position:absolute;background:rgb(7,173,229);border-radius:3px'; top.appendChild(this.sep);
    this.art = {};
    for (const k in HUD) { const [src, r, i] = HUD[k]; const c = crop(src, r, i, [0, 0, 1, 1]); c.style.transition = 'transform .08s'; top.appendChild(c); this.art[k] = c; }
    for (const n of ['lives', 'bones']) { const s = document.createElement('div'); s.style.position = 'absolute'; s.setAttribute('role', 'status'); top.appendChild(s); slots[n] = s; }
    this.hits = {};
    for (const n in HITS) this.hits[n] = button(top, HITS[n][4], () => App.go(n === 'settings' && active === 'settings' ? 'home' : HITS[n][5]));
    // ---- tab bar ----
    nav = document.createElement('nav'); nav.className = 'tab'; nav.setAttribute('aria-label', 'Main');
    this.base = slice(N + 'navigation_base.png', [76, 86, 76, 86], 1.285, [1650, 278]); nav.appendChild(this.base);
    tile = slice(N + 'selected_tab_tile.png', [61, 61, 61, 61], 0.85, [363, 302]); nav.appendChild(tile);
    tabs = TABS.map(([id, label, icon, dims], i) => {
      const ic = el(N + icon + '.png', 'position:absolute;max-width:none;transition:transform .08s');
      const lb = document.createElement('div');
      lb.textContent = label;
      lb.style.cssText = 'position:absolute;text-align:center;white-space:nowrap;font-family:"GBB Jewel",system-ui,sans-serif;color:#fff;pointer-events:none';
      nav.append(ic, lb);
      const b = button(nav, label, () => { emit('nav.tap', { tab: id }); if (id !== active) App.go(id); });
      b._art = ic;
      return { id, i, ic, lb, b, dims };
    });
    root.append(top, nav);
    document.body.appendChild(root);
    // numbers change only when the economy says so (it wakes itself for the next heart refill); no polling timer
    if (window.Eco) Eco.on(() => this.hud());
    detachMedia(root);
  },
  layout({ W, H, sat, sab }) {
    const s = W / 1290;
    // the pill sits just below the status bar / camera; the plate's flat top continues up to the screen edge
    const y0 = Math.max(0, sat + 4 - PILL[1] * s);
    Object.assign(top.style, { left: '0px', top: y0 + 'px', width: W + 'px', height: PLATE_BOTTOM * s + 'px' });
    const pk = 1290 / 1868, ptop = PLATE_BOTTOM - (16 + 232) * pk;
    box(plate, [-16 * pk, ptop, 1900 * pk, 264 * pk], s);
    Object.assign(fill.style, { top: -y0 + 'px', width: W + 'px', height: y0 + (ptop + 40 * pk) * s + 'px' });
    placeSlice(this.pill, PILL, s);
    box(this.sep, SEP, s);
    for (const k in HUD) {
      const [src, r, i, [x, y, w, h]] = HUD[k], c = crop(src, r, i, [x * s, y * s, w * s, h * s]);
      c.style.transition = 'transform .08s'; c.style.transformOrigin = '50% 50%';
      this.art[k].replaceWith(c); this.art[k] = c;
    }
    this.hits.addLives._art = this.art.plusL; this.hits.addBones._art = this.art.plusB; this.hits.settings._art = this.art.gear;
    box(slots.lives, LIVES, s); box(slots.bones, BONES, s);
    for (const n in HITS) box(this.hits[n], HITS[n], s);
    // tab bar: the bottom 316 proof units, anchored to the screen bottom
    const nh = NAV_H * s, slotW = 1290 / 5;
    Object.assign(nav.style, { left: '0px', top: H - nh + 'px', width: W + 'px', height: nh + 'px' });
    placeSlice(this.base, [0, 0, 1290, NAV_H + 8], s);
    const outline = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `${(Math.cos((a * Math.PI) / 180) * 5 * s).toFixed(2)}px ${(Math.sin((a * Math.PI) / 180) * 5 * s).toFixed(2)}px 0 #0d2a6e`);
    tabs.forEach((t) => {
      t.cx = slotW * (t.i + 0.5);
      box(t.b, [slotW * t.i, 0, slotW, NAV_H], s);
      Object.assign(t.lb.style, { left: slotW * t.i * s + 'px', width: slotW * s + 'px', top: (LABEL_Y - LABEL_PX * 0.62) * s + 'px', fontSize: LABEL_PX * s + 'px', lineHeight: LABEL_PX * 1.2 * s + 'px', textShadow: outline.concat(`0 ${6 * s}px ${2 * s}px rgba(5,20,70,.6)`).join(',') });
    });
    Object.assign(G, { W, H, sat, sab, k: s, s, barTop: y0 + PILL[1] * s, barH: PILL[3] * s, barMid: y0 + (PILL[1] + PILL[3] / 2) * s, barBottom: y0 + PLATE_BOTTOM * s, tabTop: H - nh, tabH: nh });
    this.place();
    last = ''; this.hud();
    return G;
  },
  // selected tile + active icon/label for the current tab
  place() {
    const s = G.s || innerWidth / 1290;
    tabs.forEach((t) => {
      const on = t.id === active, k = on ? ICON_ACTIVE : ICON_K, fw = (t.dims[0] + 32) * k, fh = (t.dims[1] + 32) * k;
      box(t.ic, [t.cx - fw / 2, ICON_Y - fh / 2, fw, fh], s);
      t.lb.style.color = on ? '#ffe23b' : '#fff';
      if (on) t.b.setAttribute('aria-current', 'page'); else t.b.removeAttribute('aria-current');
    });
    const a = tabs.find((t) => t.id === active);
    tile.style.visibility = a ? 'visible' : 'hidden';
    if (a) placeSlice(tile, [a.cx - TILE[0] / 2, TILE[2], TILE[0], TILE[1]], s);
  },
  // a screen's art canvas: scale + offset so its bar line sits on the shared bar and its key content stays above the tab bar
  fitArt(Wc, artMid, artKeep, artBottom) {
    const g = G, margin = 6;
    let s = Math.min(g.W / Wc, (g.tabTop - margin - g.barMid) / Math.max(1, artKeep - artMid));
    if (artBottom) { const s2 = (g.tabTop + 1 - g.barMid) / (artBottom - artMid); if (s2 > s && s2 <= (g.W / Wc) * 1.06) s = s2; }
    return { s, ox: (g.W - Wc * s) / 2, oy: g.barMid - artMid * s };
  },
  // a 1290 x 2796 proof page (Shop, Friends...): full width, the proof's bar line on the shared bar; on short phones the part
  // between the bars is fitted and centred
  fitPage(contentTop = 298, contentBottom = 2480) {
    const g = G, s0 = g.W / 1290, avail = g.tabTop - g.barBottom, need = (contentBottom - PLATE_BOTTOM) * s0;
    if (need <= avail) return { s: s0, ox: 0, oy: g.barBottom - PLATE_BOTTOM * s0 + (avail - need) / 2 };
    const s = avail / (contentBottom - contentTop);
    return { s, ox: (g.W - 1290 * s) / 2, oy: g.barBottom - contentTop * s };
  },
  // a full-page scene (1290 x 2796 proof) whose painted band [top, bottom) must fill the space between the bars: full width,
  // zoomed up to maxZoom on taller phones (sides trim slightly), any remaining slack split above and below
  fitScene(top, bottom, maxZoom = 1.08) {
    const g = G, s0 = g.W / 1290, avail = g.tabTop - g.barBottom, band = bottom - top;
    let s = s0;
    if (band * s0 < avail) s = Math.min(avail / band, s0 * maxZoom);
    else if (band * s0 > avail) s = avail / band;
    const oy = g.barBottom - top * s + (avail - band * s) / 2;
    return { s, ox: (g.W - 1290 * s) / 2, oy };
  },
  // a full-page scene shown at full screen width (never narrowed, so no side bands): the part [top, bottom) that holds
  // the page's content is centred between the bars; on short phones the scene's outer edges tuck under the bars
  fitFull(top, bottom) {
    const g = G, s = g.W / 1290, avail = g.tabTop - g.barBottom;
    return { s, ox: 0, oy: g.barBottom - top * s + (avail - (bottom - top) * s) / 2 };
  },
  // bring the bar pictures back (still hidden) and resolve when they are decoded
  warm() {
    if (root.hidden) attachMedia(root);
    return Promise.all([...root.querySelectorAll('img')].filter((i) => i.getAttribute('src')).map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
  },
  set(tabId) {
    if (!tabId) { if (!root.hidden) { root.hidden = true; detachMedia(root); } active = null; return; }
    if (root.hidden) { attachMedia(root); root.hidden = false; }
    active = tabId;
    this.place();
    this.hud();
  },
  hud() {
    if (!top || root.hidden) return;
    const hv = window.Eco ? Eco.hearts() : 5, bv = window.Eco ? Eco.bones() : 0, key = hv + '|' + bv;
    if (key === last) return;
    last = key;
    const s = G.s || innerWidth / 1290, fmt = (n) => (n >= 100000 ? short(n) : n.toLocaleString('en-US'));
    paint(slots.lives, String(hv), 'white', LIVES[2] * s, LIVES[3] * s, 0.95, 0.02);
    paint(slots.bones, fmt(bv), 'white', BONES[2] * s, BONES[3] * s, 0.95, 0.02);
    slots.lives.setAttribute('aria-label', hv + ' lives'); slots.bones.setAttribute('aria-label', bv + ' bones');
  },
  get geo() { return G; },
};
