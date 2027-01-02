// Pop-up cards (Option C Premium Popup Master, approved Jan 2027): one value-blank panel per dialog, built at the panel's
// native pixel size and scaled as one piece to its approved width (design rect width on the 1290 canvas). Every value
// (level, goals, moves, prices, balances, timer, stars, reward, toggle states) is live, drawn from real game state before
// the card is revealed; buttons are accessible overlays on the approved painted buttons. No older popup art is used.
import { el } from './screen.js';
import { paint, crop } from './glyphs.js';
import { Audio } from './audio.js';

const P = 'art26/popups/option_c/GBB_', PC = 'art26/popups/clear/', SC = 'art26/settings/controls/GBB_Settings_';
// panel [file, native w, native h, design width on the 1290 canvas]; slots and hits in native panel pixels
export const CARDS = {
  ready: { frame: [P + 'Ready_Production_Candidate.png', 848, 1492, 1120], hits: { play: [108, 1078, 635, 205], map: [167, 1289, 530, 114] }, rambo: true },
  clear: { frame: [P + 'Level_Clear_Production_Candidate.png', 885, 1409, 1180], hits: { cont: [108, 1061, 668, 202] }, rambo: true },
  paused: { frame: [P + 'Pause_Corrected_Title_Blank_Candidate.png', 1060, 1405, 1160], hits: { resume: [112, 310, 837, 245], restart: [150, 576, 770, 164], quit: [144, 753, 780, 162], music: [640, 960, 267, 137], sound: [640, 1125, 267, 137] }, slots: { music: [656, 976, 235, 105], sound: [656, 1141, 235, 105] } },
  oom: { frame: [P + 'Out_of_Moves_Value_Blank_Candidate.png', 834, 1320, 1200], hits: { buy: [78, 898, 675, 239], give: [180, 1144, 474, 109] }, slots: { extra: [170, 929, 205, 86], price: [403, 1024, 180, 80] }, goals: [100, 674, 634, 217], rambo: true },
  nolives: { frame: [P + 'No_Lives_Left_Production_Candidate.png', 975, 1512, 1180], hits: { refill: [106, 1038, 765, 247], map: [188, 1296, 604, 136] }, slots: { timer: [305, 947, 340, 82], price: [461, 1174, 224, 78] }, rambo: true },
  soclose: { frame: [P + 'So_Close_Production_Candidate.png', 974, 1514, 1180], hits: { again: [110, 1050, 765, 235], map: [190, 1296, 600, 132] }, rambo: true },
  bones: { frame: [P + 'Need_More_Bones_Production_Candidate.png', 989, 1509, 1180], hits: { shop: [100, 1040, 784, 241], not: [187, 1293, 607, 137] }, slots: { have: [649, 726, 250, 112], need: [649, 882, 250, 112] }, rambo: true },
  // boosters (Paw Tap, Free Swap, Bomb, Shuffle): file picked per booster
  booster: [
    { frame: [P + 'Paw_Tap_Production_Candidate.png', 1087, 1280, 1190], hits: { x: [887, 48, 157, 157], buy: [109, 842, 861, 327] }, slots: { badge: [652, 586, 120, 111], qty: [351, 735, 111, 82], price: [526, 1022, 242, 104] } },
    { frame: [P + 'Free_Swap_Production_Candidate.png', 1062, 1233, 1190], hits: { x: [866, 43, 154, 151], buy: [110, 820, 842, 310] }, slots: { badge: [652, 568, 118, 111], qty: [319, 718, 96, 78], price: [510, 991, 244, 102] } },
    { frame: [P + 'Bomb_Production_Candidate.png', 1055, 1242, 1190], hits: { x: [860, 40, 158, 156], buy: [110, 820, 845, 314] }, slots: { badge: [650, 571, 112, 112], qty: [393, 718, 96, 81], price: [505, 994, 240, 99] } },
    { frame: [P + 'Shuffle_Production_Candidate.png', 1054, 1235, 1190], hits: { x: [861, 42, 154, 155], buy: [104, 822, 842, 312] }, slots: { badge: [644, 566, 118, 114], qty: [369, 717, 91, 81], price: [509, 992, 237, 101] } },
  ],
};
const img = (src, [x, y, w, h], css = '') => el(src, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${css}`);
const fitBox = (w, h, cx, cy, mw, mh) => { const k = Math.min(mw / w, mh / h); return [cx - (w * k) / 2, cy - (h * k) / 2, w * k, h * k]; };
const box = (parent, [x, y, w, h]) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;pointer-events:none`; parent.appendChild(d); return d; };
// a row of 1-5 goal icons with their live counts under them, centred in an area
function goalRow(nat, goals, centers, iconTop, icon, countH, font = 'white') {
  goals.forEach((g, i) => {
    const cx = centers[i];
    nat.appendChild(img(g.src, [cx - icon / 2, iconTop, icon, icon], 'object-fit:contain'));
    paint(box(nat, [cx - icon * 0.6, iconTop + icon + 6, icon * 1.2, countH]), String(g.n), font, icon * 1.2, countH, 0.96, 0.03);
  });
}
const spread = (n, mid, step) => Array.from({ length: n }, (_, i) => mid + (i - (n - 1) / 2) * step);

export class Cards {
  constructor(stage) {
    this.root = document.createElement('div');
    this.root.style.cssText = 'position:absolute;inset:0;z-index:30;display:none';
    this.dim = document.createElement('div');
    this.dim.style.cssText = 'position:absolute;inset:-200px;background:rgba(8,26,60,.55);opacity:0;transition:opacity .18s';
    this.card = document.createElement('div');
    this.card.style.cssText = 'position:absolute;transform:scale(.86);opacity:0;transition:transform .2s cubic-bezier(.2,1.4,.5,1),opacity .15s';
    this.root.append(this.dim, this.card);
    stage.appendChild(this.root);
    this.open = null;
  }
  layout(DH, k = 1) { this.DH = DH; this.k = k; }
  free() {}
  // show a card; returns a promise of the button name that was pressed. `variant` picks the booster panel (0-3).
  async show(kind, variant, fill) {
    const D = kind === 'booster' ? CARDS.booster[variant | 0] : CARDS[kind], token = (this.token = (this.token || 0) + 1);
    const same = this.open === kind && kind === 'paused'; // a Pause toggle redraws in place (no close / reopen)
    if (this._done) this._done(null);
    this.onRambo && this.onRambo(!!D.rambo);
    const [fsrc, FW, FH, DW] = D.frame, DH = this.DH || 760;
    // approved width (design rect width / 1290 of the 390-unit stage), shrunk only if it would not fit the height
    const sc = Math.min((390 * DW) / 1290 / FW, (DH - 16) / FH), w = FW * sc, h = FH * sc;
    Object.assign(this.card.style, { width: w + 'px', height: h + 'px', left: (390 - w) / 2 + 'px', top: (DH - h) / 2 + 'px' });
    const nat = document.createElement('div');
    nat.style.cssText = `position:absolute;left:0;top:0;width:${FW}px;height:${FH}px;transform:scale(${sc});transform-origin:0 0`;
    nat.appendChild(img(fsrc, [0, 0, FW, FH]));
    const slots = {};
    for (const n in D.slots || {}) slots[n] = box(nat, D.slots[n]);
    const api = { nat, slots, D, num: (n, txt, font = 'white', fl = 0.86) => { const r = D.slots[n]; slots[n] && paint(slots[n], String(txt), font, r[2], r[3], fl); } };
    fill && fill(api);
    await Promise.all([...nat.querySelectorAll('img')].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
    if (token !== this.token) return null; // closed or replaced while its pictures were decoding
    this.card.replaceChildren(nat);
    if (!same) {
      this.root.style.display = 'block';
      void this.root.offsetWidth;
      this.dim.style.opacity = 1; this.card.style.opacity = 1; this.card.style.transform = 'scale(1)';
      try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
    }
    if (this._done) this._done(null);
    return new Promise((resolve) => {
      let used = false;
      const done = (v) => { if (this._done === done) this._done = null; resolve(v); };
      this._done = done;
      for (const n in D.hits) {
        const r = D.hits[n], b = document.createElement('button');
        b.className = 'hit'; b.setAttribute('aria-label', n);
        b.style.cssText = `position:absolute;left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px;pointer-events:auto`;
        b.addEventListener('pointerdown', () => Audio.tap());
        b.addEventListener('click', () => { if (used) return; used = true; done(n); }); // one action per tap
        nat.appendChild(b);
      }
      this.open = kind;
      if (this.auto) { const pick = this.auto(kind); if (pick) setTimeout(() => this.open === kind && done(pick), 120); }
    });
  }
  // Ready: live level number, 1-5 goals with counts, moves (navy on the yellow pill)
  static ready(api, { level, goals, moves }) {
    const nat = api.nat, n = Math.min(5, goals.length);
    paint(box(nat, [470, 509, 235, 100]), String(level), 'white', 235, 100, 0.86, 0.02);
    const big = n <= 3, icon = big ? 138 : 108;
    goalRow(nat, goals.slice(0, 5), big ? spread(n, 424, 240) : spread(n, 424, 140), 681, icon, 72);
    paint(box(nat, [214, 957, 140, 90]), String(moves), 'navy', 140, 90, 0.86, 0.02);
  }
  // Level Clear: fixed star anchors, gold for each earned star (0-3), live reward
  static clear(api, { stars, bones }) {
    const nat = api.nat;
    [['left', [128, 722, 164, 178], 1, [224, 212], [223, 212]], ['center', [353, 722, 180, 178], 2, [274, 258], [274, 258]], ['right', [594, 722, 164, 178], 3, [227, 212], [227, 212]]].forEach(([n, r, need, gw, ew]) => {
      const gold = stars >= need, [sw, sh] = gold ? gw : ew;
      const s = img(PC + 'star_' + n + '_' + (gold ? 'gold' : 'empty') + '.png', fitBox(sw, sh, r[0] + r[2] / 2, r[1] + r[3] / 2, r[2], r[3]));
      s.dataset.star = gold ? 'gold' : 'empty'; nat.appendChild(s);
    });
    const rw = box(nat, [278, 944, 206, 90]); rw.setAttribute('role', 'status');
    paint(rw, '+' + bones, 'white', 206, 90, 0.86, 0.02);
    rw.setAttribute('aria-label', '+' + bones + ' bones');
  }
  // Out of Moves goals: 1-5 remaining goals in the goals area
  static goals(api, goals) {
    const [x, y, w, h] = api.D.goals, n = Math.min(5, goals.length), icon = Math.min(n <= 3 ? 128 : 100, (w / Math.max(1, n)) * 0.78), cnt = Math.min(64, h - icon - 14);
    goalRow(api.nat, goals.slice(0, 5), spread(n, x + w / 2, Math.min(w / Math.max(1, n), n <= 3 ? 210 : 126)), y + 4, icon, cnt);
  }
  // Pause toggles: the approved Settings on/off switches in the blank toggle wells
  static toggles(api, musicOn, soundOn) {
    for (const [k, on] of [['music', musicOn], ['sound', soundOn]]) {
      const r = api.D.slots[k], kk = Math.min(r[2] / 1120, r[3] / 480), w = 1120 * kk, h = 480 * kk;
      api.slots[k].appendChild(crop(SC + (on ? 'Toggle_On' : 'Toggle_Off') + '_Approved.png', [12, 12, 1120, 480], [1144, 504], [(r[2] - w) / 2, (r[3] - h) / 2, w, h]));
      api.slots[k].setAttribute('aria-label', (k === 'music' ? 'Music ' : 'Sound ') + (on ? 'on' : 'off'));
    }
  }
  hide(now) {
    if (now) { this.token = (this.token || 0) + 1; if (this._done) this._done(null); }
    this.open = null;
    this.onRambo && this.onRambo(false);
    this.dim.style.opacity = 0; this.card.style.opacity = 0; this.card.style.transform = 'scale(.9)';
    const clear = () => { if (!this.open) { this.root.style.display = 'none'; this.card.querySelectorAll('img').forEach((i) => i.removeAttribute('src')); this.card.replaceChildren(); } };
    if (now) { clear(); return Promise.resolve(); }
    return new Promise((r) => setTimeout(() => { clear(); r(); }, 180));
  }
}
