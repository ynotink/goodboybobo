// Toy Box (b6-6, PRIVATE PREVIEW): the reconstructed closer-composition plate (owner fit check pending) with the approved
// title, chapter selector and layered carousel on top, then the trimmed Rambo/Cardinal overlap foreground, as the
// placement JSON orders them. Toys, names, chapter, collected count and page dots are live from the game's existing toy
// catalog (same toys and unlock levels as the current Toy Box).
import { Screen, el, paintBand, freeCanvas } from '../screen.js';
import { paint } from '../glyphs.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { Save } from '../save.js';
import { log } from '../diag.js';
// Rambo Option C (owner approved Dec 31) background plate + corrected paw overlap; replaces the earlier closer plate/overlap
const T = 'art26/toybox/GBB_Toy_Box_', PLATE = 'art26/toybox/rambo_c/GBB_Toy_Box_Rambo_C_Background_Plate_Approved.png', FG = 'art26/toybox/rambo_c/GBB_Toy_Box_Rambo_C_Paw_Overlap_Corrected.png';
const V5T = 'bovo11/rd/phone2/toy3/toys/';
// existing toy catalog: [name, art, unlock level]; the three toys in the locked master use their approved sprites
const CHS = [
  { nm: 'The Backyard', label: T + 'Chapter_Backyard_Label_Approved.png', toys: [['Tennis Ball', 'tennis', 2], ['Rope Tug', 'rope', 4], ['Chew Ring', 'ring', 5], ['Frisbee', 'frisbee', 7], ['Rubber Duck', 'duck', 9], ['Chew Bone', 'bone', 10]] },
  { nm: 'The Neighborhood', toys: [['Rubber Ball', 'rubber_ball', 13], ['Squeaky Bone', 'squeaky_bone', 17], ['Leash', 'leash', 20]] },
];
const ART = {
  tennis: [T + 'Tennis_Ball_Toy_Approved.png', 680, 640], rope: [T + 'Blue_Rope_Toy_Approved.png', 463, 527], duck: [T + 'Rubber_Duck_Toy_Approved.png', 578, 581],
  ring: [V5T + 'chew_ring.webp', 1254, 1254, [96, 85, 1062, 1085]], frisbee: [V5T + 'frisbee.webp', 1254, 1254, [84, 162, 1086, 929]], bone: [V5T + 'chew_bone.webp', 1254, 1254, [84, 91, 1086, 1071]],
  rubber_ball: [V5T + 'rubber_ball.webp', 1254, 1254, [99, 84, 1056, 1086]], squeaky_bone: [V5T + 'squeaky_bone.webp', 1254, 1254, [84, 98, 1086, 1057]], leash: [V5T + 'leash.webp', 1254, 1254, [84, 86, 1086, 1082]],
};
const BOX = { center: [389, 1604, 510, 480], left: [88, 1660, 160, 320], right: [1054, 1660, 146, 320] };
// side toys sit inside their card faces and are clipped to them (the current Toy Box's side-card rule), so nothing hangs
// past the yellow / blue cards; the centre card covers the inner edges by layer order
const CLIP = { left: [66, 1512, 196, 610], right: [1040, 1512, 174, 610] };
const ALL = CHS.flatMap((c) => c.toys);
const fitIn = (a, [x, y, w, h]) => { const [src, nw, nh, r] = a, [rx, ry, rw, rh] = r || [0, 0, nw, nh], k = Math.min(w / rw, h / rh), dw = rw * k, dh = rh * k, l = x + (w - dw) / 2, t = y + (h - dh) / 2;
  const box = document.createElement('div'); box.style.cssText = `position:absolute;overflow:hidden;left:${l}px;top:${t}px;width:${dw}px;height:${dh}px`;
  box.appendChild(el(src, `left:${-rx * k}px;top:${-ry * k}px;width:${nw * k}px;height:${nh * k}px;max-width:none`)); return box; };
const pic = (src, [x, y, w, h], css = '') => el(src, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${css}`);
// live words in the approved Bobo lettering face (navy chapter name, white toy name), as the current Toy Box draws them
const word = (txt, [x, y, w, h], navy) => { const d = document.createElement('div'); d.textContent = txt; d.setAttribute('aria-label', txt);
  d.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;white-space:nowrap;font:${h * 0.78}px BoboBubble,system-ui,sans-serif;` +
    (navy ? 'color:#173a8c' : `color:#fff;text-shadow:0 ${h * 0.06}px 0 #0d2a6e,${h * 0.05}px 0 0 #0d2a6e,-${h * 0.05}px 0 0 #0d2a6e,0 -${h * 0.05}px 0 #0d2a6e`); return d; };
export class ToyBox extends Screen {
  constructor(root, App) {
    super(root, App);
    this.tab = 'toys';
    root.style.background = '#6a4a2e';
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer'; st.style.cssText += ';width:1290px;height:2796px';
    root.appendChild(st);
    this.plate = document.createElement('canvas'); this.plate.style.cssText = 'position:absolute;left:0;top:-300px;width:1290px;height:3396px';
    st.appendChild(this.plate);
    st.appendChild(pic(T + 'Title_Approved.png', [236, 372, 818, 333]));
    st.appendChild(pic(T + 'Chapter_Selector_Base_Approved.png', [300, 702, 701, 132]));
    this.chap = document.createElement('div'); this.chap.style.cssText = 'position:absolute;left:0;top:0'; st.appendChild(this.chap);
    // carousel, back to front
    st.appendChild(pic(T + 'Carousel_Pedestal_Approved.png', [44, 2070, 1202, 356]));
    st.appendChild(pic(T + 'Carousel_Top_Housing_Approved.png', [68, 1377, 1155, 219]));
    st.appendChild(pic(T + 'Carousel_Side_Yellow_Approved.png', [62, 1559, 213, 597]));
    st.appendChild(pic(T + 'Carousel_Side_Blue_Approved.png', [1013, 1559, 215, 597]));
    this.left = document.createElement('div'); this.left.style.cssText = 'position:absolute;left:0;top:0'; st.appendChild(this.left);
    st.appendChild(pic(T + 'Carousel_Panel_Approved.png', [245, 1448, 801, 770]));
    this.right = document.createElement('div'); this.right.style.cssText = 'position:absolute;left:0;top:0'; st.appendChild(this.right);
    this.center = document.createElement('div'); this.center.style.cssText = 'position:absolute;left:0;top:0'; st.appendChild(this.center);
    this.count = document.createElement('div'); this.count.style.cssText = 'position:absolute;left:390px;top:1482px;width:152px;height:81px'; this.count.setAttribute('role', 'status'); st.appendChild(this.count);
    st.appendChild(pic(T + 'Collected_Label_Approved.png', [548, 1482, 369, 77]));
    this.name = document.createElement('div'); this.name.style.cssText = 'position:absolute;left:0;top:0'; st.appendChild(this.name);
    st.appendChild(pic(T + 'Indicator_Base_Approved.png', [432, 2223, 425, 72]));
    this.dots = document.createElement('div'); this.dots.style.cssText = 'position:absolute;left:0;top:0'; st.appendChild(this.dots);
    // Rambo's paws resting on the cabinet top (drawn after the carousel, same scene transform)
    st.appendChild(pic(FG, [252, 1310, 470, 142], 'pointer-events:none'));
    // controls (independent targets, at least 44 pt)
    const ctl = (src, r, label, fn) => { const a = pic(src, r, 'transition:transform .08s;transform-origin:50% 50%'); st.appendChild(a);
      const b = document.createElement('button'); b.className = 'hit'; b.setAttribute('aria-label', label); const p = 40;
      b.style.cssText = `position:absolute;left:${r[0] - p}px;top:${r[1] - p}px;width:${r[2] + 2 * p}px;height:${r[3] + 2 * p}px;pointer-events:auto`;
      this.listen(b, 'pointerdown', () => { a.style.transform = 'scale(.96)'; Audio.tap(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(b, e, () => (a.style.transform = '')));
      this.listen(b, 'click', fn); st.appendChild(b); return a; };
    this.pc = ctl(T + 'Chapter_Arrow_left_Approved.png', [329, 723, 65, 78], 'Previous chapter', () => this.chapter(-1));
    this.nc = ctl(T + 'Chapter_Arrow_right_Approved.png', [914, 723, 62, 78], 'Next chapter', () => this.chapter(1));
    ctl(T + 'Arrow_left_Approved.png', [329, 2078, 68, 86], 'Previous toy', () => this.toy(-1));
    ctl(T + 'Arrow_right_Approved.png', [893, 2078, 68, 86], 'Next toy', () => this.toy(1));
    let sp = null;
    this.listen(root, 'pointerdown', (e) => { sp = e.target.closest('button') ? null : [e.clientX, e.clientY]; });
    this.listen(root, 'pointerup', (e) => { if (!sp) return; const dx = e.clientX - sp[0], dy = e.clientY - sp[1]; sp = null; if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) >= Math.max(28, innerWidth * 0.08)) this.toy(dx < 0 ? 1 : -1); });
    this.ci = 0; this.feat = 0; this.ready = Promise.resolve();
  }
  layout() {
    const f = Bars.fitFull(360, 2430);
    this.stage.style.transform = `translate(${f.ox}px,${f.oy}px) scale(${f.s})`;
    this.k = f.s;
    if (this.attached) this.paintPlate(); else freeCanvas(this.plate); // size changed while away: redraw on return
  }
  paintPlate() { const t0 = performance.now(); return (this._paint = paintBand(this.plate, PLATE, 1290, 2796, 0, 1, 300, this.k || 0.33)).then(() => log('toybox art ready', Math.round(performance.now() - t0) + 'ms')).catch((e) => log('toybox plate', e && e.message)); }
  // the drawn canvas is kept while this screen is the one before the current (instant return); freed when destroyed
  onDestroy() { freeCanvas(this.plate); }
  beat() { const s = Save.stars(); let b = 0; for (const k in s) if (+s[k] > 0) b = Math.max(b, +k + 1); return b; }
  show() {
    Audio.theme();
    if (!this.plate.width) this.paintPlate();
    this.b = this.beat();
    this.ci = this.b >= 10 ? 1 : 0; this.feat = 0;
    this.render();
  }
  chapter(d) { const j = this.ci + d; if (j < 0 || j >= CHS.length) return; this.ci = j; this.feat = 0; this.render(); }
  toy(d) { const n = CHS[this.ci].toys.length; this.feat = (this.feat + d + n) % n; this.render(); }
  render() {
    const C = CHS[this.ci], toys = C.toys, n = toys.length, have = (t) => this.b >= t[2];
    // chapter name: the approved Backyard lettering; other chapters in the matching navy lettering face
    this.chap.replaceChildren(C.label ? pic(C.label, [432, 731, 444, 71]) : word(C.nm, [432, 731, 444, 71], true));
    this.pc.style.opacity = this.ci <= 0 ? 0.45 : 1; this.nc.style.opacity = this.ci >= CHS.length - 1 ? 0.45 : 1;
    const put = (slot, t, box, clip) => { slot.replaceChildren(); if (!t) return; let a = fitIn(ART[t[1]], box);
      if (clip) { const c = document.createElement('div'); c.style.cssText = `position:absolute;overflow:hidden;left:${clip[0]}px;top:${clip[1]}px;width:${clip[2]}px;height:${clip[3]}px;border-radius:28px`;
        a.style.left = parseFloat(a.style.left) - clip[0] + 'px'; a.style.top = parseFloat(a.style.top) - clip[1] + 'px'; c.appendChild(a); a = c; } if (!have(t)) a.style.filter = 'brightness(0) opacity(.32)'; a.setAttribute('aria-label', have(t) ? t[0] : t[0] + ' (locked until level ' + t[2] + ')'); slot.appendChild(a); };
    put(this.center, toys[this.feat], BOX.center);
    put(this.left, n > 1 ? toys[(this.feat - 1 + n) % n] : null, BOX.left, CLIP.left);
    put(this.right, n > 2 ? toys[(this.feat + 1) % n] : null, BOX.right, CLIP.right);
    const cur = toys[this.feat], nm = have(cur) ? cur[0] : 'Level ' + cur[2];
    this.name.replaceChildren(nm === 'Tennis Ball' ? pic(T + 'Tennis_Ball_Label_Approved.png', [423, 2079, 441, 86]) : word(nm, [423, 2079, 441, 86], false));
    paint(this.count, ALL.filter(have).length + '/' + ALL.length, 'white', 152, 81, 0.92, 0.02);
    // page dots: one per toy in this chapter, centred on the indicator base; gold = shown toy
    this.dots.replaceChildren();
    const gap = 51, x0 = 644.5 - ((n - 1) * gap) / 2;
    for (let i = 0; i < n; i++) { const cx = x0 + i * gap, on = i === this.feat, s = on ? 33 : 24; this.dots.appendChild(pic(T + (on ? 'Indicator_Active_Approved.png' : 'Indicator_Inactive_Approved.png'), [cx - s / 2, 2258 - s / 2, s, s])); }
  }
}
