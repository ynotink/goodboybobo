// Pop-up cards: each is one complete approved picture (1122 x 1402) shown 372 design units wide, with the painted
// buttons made tappable and live painted numbers / goal pieces placed in the empty spots.
import { A } from './assets.js';
import { el, paintTo, freeCanvas } from './screen.js';
import { paint } from './glyphs.js';
import { Audio } from './audio.js';
const CW = 1122, CH = 1402, W = 372, K = W / CW;
export const CARDS = {
  ready: {}, // layered (LAYERED.ready)
  paused: { hits: { resume: [120, 380, 875, 269], restart: [206, 656, 703, 171], quit: [196, 826, 723, 171], music: [606, 1034, 257, 99], sound: [606, 1180, 257, 99] } },
  clear: {}, // layered (LAYERED.clear)
  oom: { file: '10_Out_of_Moves', hits: { buy: [166, 950, 783, 297], give: [290, 1248, 531, 135] }, icons: [[212, 674, 181, 171], [458, 672, 187, 177], [712, 671, 199, 180]], slots: { goal0: [252, 848, 106, 100], goal1: [502, 848, 102, 100], goal2: [762, 848, 102, 100], price: [552, 1104, 138, 94], extra: [305, 988, 165, 108] } },
  nolives: { file: '11_No_Lives_Left', hits: { refill: [202, 998, 709, 265], map: [292, 1256, 521, 131] }, slots: { timer: [366, 896, 388, 106], price: [538, 1130, 166, 84] } },
  booster: { hits: { x: [922, 54, 186, 191], buy: [140, 958, 835, 359] }, slots: { qty: [370, 830, 94, 114], badge: [668, 644, 118, 130], price: [550, 1166, 225, 98] } },
  soclose: { file: '16_So_Close', hits: { again: [200, 1004, 721, 216], map: [301, 1255, 520, 131] } },
  bones: { file: '17_Need_More_Bones', hits: { shop: [222, 1058, 672, 195], not: [300, 1272, 505, 125] }, slots: { have: [748, 683, 222, 105], need: [748, 845, 222, 105] } },
};
const px = (v) => v * K + 'px';
// Option B Ready and Level Clear (approved independent layers; latest approval register, Dec 2026). Built at the frame's
// native size and scaled as one piece; title, goals, counts, moves, stars and reward are live.
const PR = 'art26/popups/ready/', PC = 'art26/popups/clear/', PT = 'art26/popups/type/';
export const LAYERED = {
  ready: {
    frame: [PR + 'ready_modal_frame.png', 1038, 1516],
    hits: { play: [194, 1115, 650, 174], map: [264, 1288, 510, 111] },
  },
  clear: {
    frame: [PC + 'level_clear_frame.png', 1089, 1359],
    hits: { cont: [220, 1087, 650, 188] },
  },
};
// fit a sprite (native w x h, optional trim box) centred in a box
const fitBox = (w, h, cx, cy, mw, mh) => { const k = Math.min(mw / w, mh / h); return [cx - (w * k) / 2, cy - (h * k) / 2, w * k, h * k]; };
const img = (src, [x, y, w, h], css = '') => el(src, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${css}`);
// painted word + painted digits in one centred run (e.g. "Level 224", "+50 bones")
function run(parent, parts, cx, cy, digitH, maxW) {
  const box = document.createElement('div'); parent.appendChild(box);
  const meas = parts.map((p) => (p.word ? { ...p, w: (p.word[1] / p.word[2]) * p.h } : p));
  const lay = (scale) => {
    box.replaceChildren(); box.style.cssText = 'position:absolute;left:0;top:0';
    let tot = 0; const gap = digitH * 0.12 * scale;
    meas.forEach((p, i) => { p.W = p.word ? p.w * scale : p.chars * digitH * 0.74 * scale; tot += p.W + (i ? gap : 0); });
    let x = cx - tot / 2;
    meas.forEach((p, i) => {
      if (i) x += gap;
      if (p.word) box.appendChild(img(p.word[0], [x, cy - (p.h * scale) / 2 + (p.dy || 0) * scale, p.W, p.h * scale]));
      else { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${x}px;top:${cy - (digitH * scale) / 2}px;width:${p.W}px;height:${digitH * scale}px`; box.appendChild(d); paint(d, p.text, p.font || 'white', p.W, digitH * scale, 0.98, 0.02); }
      x += p.W;
    });
    return tot;
  };
  const t = lay(1); if (t > maxW) lay(maxW / t);
}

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
  layout(DH, k = 1) { this.DH = DH; this.card.style.top = (DH - CH * K) / 2 + 'px'; this.k = k; }
  free() { if (this.pic) freeCanvas(this.pic); }
  // show a card; returns a promise of the button name that was pressed
  async show(kind, file, fill) {
    const D = CARDS[kind], token = (this.token = (this.token || 0) + 1);
    if (this._done) this._done(null);
    // cards whose picture already shows Rambo: the doghouse Rambo steps out of view so only one shows
    this.onRambo && this.onRambo(['ready', 'clear', 'oom', 'nolives', 'soclose', 'bones'].includes(kind));
    this.card.innerHTML = '';
    if (LAYERED[kind]) return this.showLayered(kind, fill, token);
    this.card.style.width = W + 'px'; this.card.style.height = CH * K + 'px'; this.card.style.left = (390 - W) / 2 + 'px'; this.card.style.top = (this.DH - CH * K) / 2 + 'px';
    // every card picture is drawn into one reused canvas; the decoded picture is destroyed right after drawing
    if (!this.pic) { this.pic = document.createElement('canvas'); this.pic.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; }
    const painted = paintTo(this.pic, 'bovo11/rd/pop3/' + (file || D.file) + '.webp', W, CH * K, 'fill', this.k || 1);
    this.card.appendChild(this.pic);
    const slots = {};
    for (const n in D.slots || {}) { const r = D.slots[n], s = document.createElement('div'); s.style.cssText = `position:absolute;left:${px(r[0])};top:${px(r[1])};width:${px(r[2])};height:${px(r[3])}`; this.card.appendChild(s); slots[n] = s; }
    const icons = (D.icons || []).map((r) => { const s = document.createElement('div'); s.style.cssText = `position:absolute;left:${px(r[0])};top:${px(r[1])};width:${px(r[2])};height:${px(r[3])}`; this.card.appendChild(s); return s; });
    const api = { slots, icons, num: (n, txt, font = 'white', fill2 = 0.86) => { const r = D.slots[n]; slots[n] && paint(slots[n], txt, font, r[2] * K, r[3] * K, fill2); }, icon: (i, src) => icons[i] && icons[i].appendChild(el(src, 'left:0;top:0;width:100%;height:100%;object-fit:contain')) };
    fill && fill(api);
    try { await painted; } catch (e) {}
    if (token !== this.token) return null; // closed or replaced while its picture was being drawn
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
  async showLayered(kind, fill, token) {
    const L = LAYERED[kind], [fsrc, FW, FH] = L.frame;
    // same visible width as the other cards; shrunk only if the frame would not fit the height
    const sc = Math.min(368 / FW, ((this.DH || 760) - 24) / FH), w = FW * sc, h = FH * sc;
    Object.assign(this.card.style, { width: w + 'px', height: h + 'px', left: (390 - w) / 2 + 'px', top: ((this.DH || 760) - h) / 2 + 'px' });
    const nat = document.createElement('div');
    nat.style.cssText = `position:absolute;left:0;top:0;width:${FW}px;height:${FH}px;transform:scale(${sc});transform-origin:0 0`;
    this.card.appendChild(nat);
    const frame = img(fsrc, [0, 0, FW, FH]); nat.appendChild(frame);
    fill && fill(nat);
    await Promise.all([...nat.querySelectorAll('img')].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
    if (token !== this.token) return null;
    this.root.style.display = 'block';
    void this.root.offsetWidth;
    this.dim.style.opacity = 1; this.card.style.opacity = 1; this.card.style.transform = 'scale(1)';
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
    if (this._done) this._done(null);
    return new Promise((resolve) => {
      let used = false;
      const done = (v) => { if (this._done === done) this._done = null; resolve(v); };
      this._done = done;
      for (const n in L.hits) {
        const r = L.hits[n], b = document.createElement('button');
        b.className = 'hit'; b.setAttribute('aria-label', n);
        b.style.cssText = `position:absolute;left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px;pointer-events:auto`;
        const art = nat.querySelector(`[data-btn=${n}]`);
        b.addEventListener('pointerdown', () => { Audio.tap(); if (art) art.style.transform = 'scale(.96)'; });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => b.addEventListener(e, () => art && (art.style.transform = '')));
        b.addEventListener('click', () => { if (used) return; used = true; done(n); }); // one action per tap
        nat.appendChild(b);
      }
      this.open = kind;
      if (this.auto) { const pick = this.auto(kind); if (pick) setTimeout(() => this.open === kind && done(pick), 120); }
    });
  }
  // Ready: frame, Rambo clipped to the portrait window, live "Level N", 1-5 live goals in one row, Moves pill, Play, Back
  static ready(nat, { level, goals, moves }) {
    const rb = document.createElement('div');
    rb.style.cssText = "position:absolute;left:0;top:0;width:1038px;height:1516px;clip-path:path('M 303,263 C 303,158 397,82 515,82 C 632,82 727,158 727,263 L 727,420 Q 727,493 659,493 L 369,493 Q 303,493 303,420 Z')";
    // trimmed art 55..1118 x 88..1402 (1063 x 1314) at 470 wide, top-left at 282,102
    const k = 470 / 1063; rb.appendChild(img(PR + 'rambo_ready_approved.png', [282 - 55 * k, 102 - 88 * k, 1122 * k, 1402 * k]));
    nat.appendChild(rb);
    run(nat, [{ word: [PT + 'word_Level.png', 537, 214], h: 100 * 214 / 186 * 0.93 }, { text: String(level), chars: String(level).length }], 519, 603, 100, 760);
    const n = Math.min(5, goals.length), P = { 1: [[519], 195, 220, 91], 2: [[389, 649], 195, 220, 91], 3: [[259, 519, 779], 195, 220, 91], 4: [[222, 420, 618, 816], 170, 177, 88], 5: [[211, 365, 519, 673, 827], 145, 142, 70] }[n] || [[], 0, 0, 0];
    goals.slice(0, 5).forEach((g, i) => {
      const cx = P[0][i];
      nat.appendChild(img(g.src, [cx - P[1] / 2, 804 - P[1] / 2, P[1], P[1]], 'object-fit:contain'));
      const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${cx - P[2] / 2}px;top:${945 - P[3] / 2}px;width:${P[2]}px;height:${P[3]}px`; nat.appendChild(d);
      paint(d, String(g.n), 'white', P[2], P[3], 0.98, 0.03);
    });
    nat.appendChild(img(PR + 'ready_moves_pill.png', [519 - 489 / 2, 1057 - 121 / 2, 489, 121]));
    const mv = document.createElement('div'); mv.style.cssText = 'position:absolute;left:330px;top:1017px;width:130px;height:80px'; nat.appendChild(mv);
    paint(mv, String(moves), 'navy', 130, 80, 0.86, 0.02);
    const play = img(PR + 'ready_play_button_approved.png', fitBox(693, 219, 519, 1202, 650, 174), 'transition:transform .08s;transform-origin:50% 50%'); play.dataset.btn = 'play'; nat.appendChild(play);
    const back = img(PR + 'ready_back_button_approved.png', fitBox(520, 131, 519, 1344, 510, 111), 'transition:transform .08s;transform-origin:50% 50%'); back.dataset.btn = 'map'; nat.appendChild(back);
  }
  // Level Clear: frame, corrected leaping Rambo, lettering, live gold/empty stars, live "+N bones", Continue
  static clear(nat, { stars, bones }) {
    nat.appendChild(img(PC + 'level_clear_rambo_approved.png', fitBox(610, 504, 545, 326, 570, 480)));
    nat.appendChild(img(PC + 'level_clear_lettering.png', fitBox(2024, 451, 545, 660, 805, 185)));
    [['left', 280, 865, 214, 210, 1, [223, 212], [224, 212]], ['center', 545, 845, 252, 243, 2, [274, 258], [274, 258]], ['right', 810, 865, 214, 210, 3, [227, 212], [227, 212]]].forEach(([n, cx, cy, mw, mh, need, ew, gw]) => {
      const gold = stars >= need, [w, h] = gold ? gw : ew;
      const s = img(PC + 'star_' + n + '_' + (gold ? 'gold' : 'empty') + '.png', fitBox(w, h, cx, cy, mw, mh)); s.dataset.star = gold ? 'gold' : 'empty'; nat.appendChild(s);
    });
    // reward row: bone icon, live +N in painted digits, painted "bones"
    const row = document.createElement('div'); row.setAttribute('role', 'status'); row.setAttribute('aria-label', '+' + bones + ' bones'); nat.appendChild(row);
    run(row, [{ word: [PC + 'bone_icon_approved.png', 184, 140], h: 110 }, { text: '+' + bones, chars: String(bones).length + 0.8 }, { word: [PT + 'word_bones.png', 596, 203], h: 92 * 203 / 175, dy: 4 }], 545, 1027, 88, 710);
    const c = img(PC + 'continue_button_approved.png', fitBox(781, 229, 545, 1181, 650, 188), 'transition:transform .08s;transform-origin:50% 50%'); c.dataset.btn = 'cont'; nat.appendChild(c);
  }
  hide(now) {
    // a card closed from outside (leaving the screen) answers nothing, so nothing waiting on it is left behind
    if (now) { this.token = (this.token || 0) + 1; if (this._done) this._done(null); }
    this.open = null;
    this.onRambo && this.onRambo(false);
    this.dim.style.opacity = 0; this.card.style.opacity = 0; this.card.style.transform = 'scale(.9)';
    const clear = () => { if (!this.open) { this.root.style.display = 'none'; this.card.querySelectorAll('img').forEach((i) => i.removeAttribute('src')); this.card.replaceChildren(); } };
    // the card canvas keeps its size for the next card; it is freed when gameplay is left (free())
    if (now) { clear(); return Promise.resolve(); }
    return new Promise((r) => setTimeout(() => { clear(); r(); }, 180));
  }
}
