// Pop-up cards: each is one complete approved picture (1122 x 1402) shown 372 design units wide, with the painted
// buttons made tappable and live painted numbers / goal pieces placed in the empty spots.
import { A } from './assets.js';
import { el, paintTo, freeCanvas } from './screen.js';
import { paint } from './glyphs.js';
import { Audio } from './audio.js';
import { log } from './diag.js';
const CW = 1122, CH = 1402, W = 372, K = W / CW;
export const CARDS = {
  ready: { file: '01_Ready', hits: { play: [212, 1052, 693, 219], map: [296, 1266, 509, 131] }, icons: [[182, 630, 205, 199], [446, 632, 211, 201], [706, 629, 222, 202]], slots: { level: [672, 428, 242, 178], goal0: [230, 830, 112, 104], goal1: [472, 828, 158, 108], goal2: [742, 830, 160, 106], moves: [370, 960, 150, 66] } },
  paused: { hits: { resume: [120, 380, 875, 269], restart: [206, 656, 703, 171], quit: [196, 826, 723, 171], music: [606, 1034, 257, 99], sound: [606, 1180, 257, 99] } },
  clear: { hits: { cont: [170, 1088, 781, 229] }, slots: { bones: [458, 950, 154, 122] } },
  oom: { file: '10_Out_of_Moves', hits: { buy: [166, 950, 783, 297], give: [290, 1248, 531, 135] }, icons: [[212, 674, 181, 171], [458, 672, 187, 177], [712, 671, 199, 180]], slots: { goal0: [252, 848, 106, 100], goal1: [502, 848, 102, 100], goal2: [762, 848, 102, 100], price: [552, 1104, 138, 94], extra: [305, 988, 165, 108] } },
  nolives: { file: '11_No_Lives_Left', hits: { refill: [202, 998, 709, 265], map: [292, 1256, 521, 131] }, slots: { timer: [366, 896, 388, 106], price: [538, 1130, 166, 84] } },
  booster: { hits: { x: [922, 54, 186, 191], buy: [140, 958, 835, 359] }, slots: { qty: [370, 830, 94, 114], badge: [668, 644, 118, 130], price: [550, 1166, 225, 98] } },
  soclose: { file: '16_So_Close', hits: { again: [200, 1004, 721, 216], map: [301, 1255, 520, 131] } },
  bones: { file: '17_Need_More_Bones', hits: { shop: [222, 1058, 672, 195], not: [300, 1272, 505, 125] }, slots: { have: [748, 683, 222, 105], need: [748, 845, 222, 105] } },
};
const px = (v) => v * K + 'px';

export class Cards {
  constructor(stage) {
    this.root = document.createElement('div');
    this.root.style.cssText = 'position:absolute;inset:0;z-index:30;display:none';
    this.dim = document.createElement('div');
    this.dim.style.cssText = 'position:absolute;inset:-200px;background:rgba(8,26,60,.55);opacity:0;transition:opacity .18s';
    this.card = document.createElement('div');
    this.card.style.cssText = `position:absolute;left:${(390 - W) / 2}px;width:${W}px;height:${CH * K}px;transform:scale(.86);opacity:0;transition:transform .2s cubic-bezier(.2,1.4,.5,1),opacity .15s`;
    this.root.append(this.dim, this.card);
    stage.appendChild(this.root);
    this.open = null;
  }
  layout(DH, k = 1) { this.card.style.top = (DH - CH * K) / 2 + 'px'; this.k = k; }
  free(keepBuffer = false) { if (this.pic) freeCanvas(this.pic, keepBuffer); }
  // show a card; returns a promise of the button name that was pressed
  async show(kind, file, fill) {
    const D = CARDS[kind], token = (this.token = (this.token || 0) + 1);
    if (this._done) this._done(null);
    // cards whose picture already shows Rambo: the doghouse Rambo steps out of view so only one shows
    this.onRambo && this.onRambo(['ready', 'clear', 'oom', 'nolives', 'soclose', 'bones'].includes(kind));
    this.card.innerHTML = '';
    // every card picture is drawn into one reused canvas; the decoded picture is destroyed right after drawing
    if (!this.pic) { this.pic = document.createElement('canvas'); this.pic.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; }
    const painted = paintTo(this.pic, 'bovo11/rd/pop3/' + (file || D.file) + '.webp', W, CH * K, 'fill', this.k || 1, 2);
    this.card.appendChild(this.pic);
    const slots = {};
    for (const n in D.slots || {}) { const r = D.slots[n], s = document.createElement('div'); s.style.cssText = `position:absolute;left:${px(r[0])};top:${px(r[1])};width:${px(r[2])};height:${px(r[3])}`; this.card.appendChild(s); slots[n] = s; }
    const icons = (D.icons || []).map((r) => { const s = document.createElement('div'); s.style.cssText = `position:absolute;left:${px(r[0])};top:${px(r[1])};width:${px(r[2])};height:${px(r[3])}`; this.card.appendChild(s); return s; });
    const api = { slots, icons, num: (n, txt, font = 'white', fill2 = 0.86) => { const r = D.slots[n]; slots[n] && paint(slots[n], txt, font, r[2] * K, r[3] * K, fill2); }, icon: (i, src) => icons[i] && icons[i].appendChild(el(src, 'left:0;top:0;width:100%;height:100%;object-fit:contain')) };
    fill && fill(api);
    let ok=false;try {ok=await painted;}catch(e){if(token===this.token)log('ART LOAD FAIL','card',kind,e.message);}
    if (token !== this.token) return null;
    if(!ok){ log('ART LOAD FAIL','card',kind);this.onFail?.();return null;} // closed or replaced while its picture was being drawn
    this.root.style.display = 'block';
    void this.root.offsetWidth;
    this.dim.style.opacity = 1; this.card.style.opacity = 1; this.card.style.transform = 'scale(1)';
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
    if (this._done) this._done(null);
    return new Promise((resolve) => {
      const done = (v) => { if (this._done === done) this._done = null; resolve(v); };
      this._done = done;
      for (const n in D.hits) {
        const r = D.hits[n], b = document.createElement('button');
        b.className = 'hit'; b.setAttribute('aria-label', n);
        b.style.cssText = `position:absolute;left:${px(r[0])};top:${px(r[1])};width:${px(r[2])};height:${px(r[3])};pointer-events:auto`;
        b.addEventListener('pointerdown', () => Audio.tap());
        b.addEventListener('click', () => done(n));
        this.card.appendChild(b);
      }
      this.open = kind;
      // soak test: the test answers each card itself
      if (this.auto) { const pick = this.auto(kind); if (pick) setTimeout(() => this.open === kind && done(pick), 120); }
    });
  }
  hide(now) {
    // a card closed from outside (leaving the screen) answers nothing, so nothing waiting on it is left behind
    if (now) { this.token = (this.token || 0) + 1; if (this._done) this._done(null); }
    this.open = null;
    this.onRambo && this.onRambo(false);
    this.dim.style.opacity = 0; this.card.style.opacity = 0; this.card.style.transform = 'scale(.9)';
    const token=this.token;const clear = () => { if (!this.open && this.token===token) { this.root.style.display = 'none'; this.card.querySelectorAll('img').forEach((i) => i.removeAttribute('src')); this.card.replaceChildren(); this.free(true); } };
    // the card canvas keeps its size for the next card; it is freed when gameplay is left (free())
    if (now) { clear(); return Promise.resolve(); }
    return new Promise((r) => setTimeout(() => { clear(); r(); }, 180));
  }
}
