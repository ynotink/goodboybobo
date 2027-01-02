// Toy Box — approved B2 basket. Original catalog, chapter, unlock and swipe behavior retained.
import { Screen, el, paintBand, freeCanvas } from '../screen.js';
import { words, fitAll } from '../ui.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { Save } from '../save.js';
import { log } from '../diag.js';
const T = 'art26/toybox/GBB_Toy_Box_', PLATE = 'art26/toybox/basket_b2/scene_plate.png';
const V5T = 'bovo11/rd/phone2/toy3/toys/';
// existing toy catalog: [name, art, unlock level]; the three toys in the locked master use their approved sprites
const CHS = [
  { nm: 'The Backyard', toys: [['Tennis Ball', 'tennis', 2], ['Rope Tug', 'rope', 4], ['Chew Ring', 'ring', 5], ['Frisbee', 'frisbee', 7], ['Rubber Duck', 'duck', 9], ['Chew Bone', 'bone', 10]] },
  { nm: 'The Neighborhood', toys: [['Rubber Ball', 'rubber_ball', 13], ['Squeaky Bone', 'squeaky_bone', 17], ['Leash', 'leash', 20]] },
];
const ART = {
  tennis: [T + 'Tennis_Ball_Toy_Approved.png', 680, 640], rope: [T + 'Blue_Rope_Toy_Approved.png', 463, 527], duck: [T + 'Rubber_Duck_Toy_Approved.png', 578, 581],
  ring: [V5T + 'chew_ring.webp', 1254, 1254, [96, 85, 1062, 1085]], frisbee: [V5T + 'frisbee.webp', 1254, 1254, [84, 162, 1086, 929]], bone: [V5T + 'chew_bone.webp', 1254, 1254, [84, 91, 1086, 1071]],
  rubber_ball: [V5T + 'rubber_ball.webp', 1254, 1254, [99, 84, 1056, 1086]], squeaky_bone: [V5T + 'squeaky_bone.webp', 1254, 1254, [84, 98, 1086, 1057]], leash: [V5T + 'leash.webp', 1254, 1254, [84, 86, 1086, 1082]],
};
// Actual basket opening, floor slots and non-interactive lip clipping (scene design units).
const BOX = { center: [759, 1648, 365, 305], left: [260, 2070, 245, 170], right: [480, 2055, 190, 190] };
const RIM = 'polygon(0 0,100% 0,100% 88%,90% 90%,75% 92%,50% 93%,25% 92%,10% 90%,0 88%)';
const TOP = 291, BOTTOM = 2480;
const ALL = CHS.flatMap((c) => c.toys);
const fitIn = (a, [x, y, w, h]) => { const [src, nw, nh, r] = a, [rx, ry, rw, rh] = r || [0, 0, nw, nh], k = Math.min(w / rw, h / rh), dw = rw * k, dh = rh * k, l = x + (w - dw) / 2, t = y + (h - dh) / 2;
  const box = document.createElement('div'); box.style.cssText = `position:absolute;overflow:hidden;left:${l}px;top:${t}px;width:${dw}px;height:${dh}px`;
  box.appendChild(el(src, `left:${-rx * k}px;top:${-ry * k}px;width:${nw * k}px;height:${nh * k}px;max-width:none`)); return box; };
const pic = (src, [x, y, w, h], css = '') => el(src, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${css}`);
// Premium live Bobo lettering: no raster toy-name labels, no enclosing name bar.
const label = (txt, rect, size, navy = false) => words(txt, rect, { color: navy ? '#102b63' : '#fff4dc', edge: navy ? null : '#10244d', size });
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
    st.appendChild(pic(T + 'Title_Approved.png', [265, 314, 760, 309]));
    st.appendChild(pic(T + 'Chapter_Selector_Base_Approved.png', [310, 620, 670, 126]));
    this.chap = document.createElement('div'); this.chap.style.cssText = 'position:absolute;left:0;top:0'; st.appendChild(this.chap);
    // Empty basket is part of the plate. Center toy is clipped to the actual red front rim.
    this.center = document.createElement('div');
    const [cx, cy, cw, ch] = BOX.center;
    this.center.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px;clip-path:${RIM};pointer-events:none`;
    st.appendChild(this.center);
    this.left = document.createElement('div'); this.left.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; st.appendChild(this.left);
    this.right = document.createElement('div'); this.right.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; st.appendChild(this.right);
    this.name = document.createElement('div'); this.name.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; st.appendChild(this.name);
    this.count = document.createElement('div'); this.count.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; this.count.setAttribute('role','status'); st.appendChild(this.count);
    this.dots = document.createElement('div'); this.dots.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; st.appendChild(this.dots);
    // Independent visible arrows, generous invisible hit areas recalculated for short devices.
    this.controls = [];
    const ctl = (src, r, title, fn) => {
      const a = pic(src, r, 'transition:transform .08s;transform-origin:50% 50%;pointer-events:none'); st.appendChild(a);
      const b = document.createElement('button'); b.className = 'hit'; b.type = 'button'; b.setAttribute('aria-label', title);
      this.controls.push({ b, r });
      this.listen(b, 'pointerdown', () => { if (b.disabled) return; a.style.transform = 'scale(.96)'; Audio.tap(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(b, e, () => (a.style.transform = '')));
      this.listen(b, 'click', () => { if (!b.disabled) fn(); }); st.appendChild(b); return a;
    };
    this.pc = ctl(T + 'Chapter_Arrow_left_Approved.png', [339, 644, 62, 74], 'Previous chapter', () => this.chapter(-1));
    this.nc = ctl(T + 'Chapter_Arrow_right_Approved.png', [895, 644, 59, 74], 'Next chapter', () => this.chapter(1));
    ctl(T + 'Arrow_left_Approved.png', [78, 2254, 106, 139], 'Previous toy', () => this.toy(-1));
    ctl(T + 'Arrow_right_Approved.png', [1106, 2254, 106, 139], 'Next toy', () => this.toy(1));
    let sp = null;
    this.listen(root, 'pointerdown', (e) => { sp = e.target.closest('button') ? null : [e.clientX, e.clientY]; });
    this.listen(root, 'pointerup', (e) => { if (!sp) return; const dx = e.clientX - sp[0], dy = e.clientY - sp[1]; sp = null; if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) >= Math.max(28, innerWidth * 0.08)) this.toy(dx < 0 ? 1 : -1); });
    this.ci = 0; this.feat = 0; this.ready = Promise.resolve();
  }
  layout() {
    const g = Bars.geo, avail = Math.max(1, g.tabTop - g.barBottom);
    const s = Math.min(g.W / 1290, avail / (BOTTOM - TOP));
    const ox = (g.W - 1290 * s) / 2, oy = g.barBottom + (avail - (BOTTOM - TOP) * s) / 2 - TOP * s;
    this.stage.style.transform = `translate(${ox}px,${oy}px) scale(${s})`;
    this.k = s;
    this.extX = Math.max(0, Math.ceil((g.W / s - 1290) / 2));
    this.plate.style.left = -this.extX + 'px'; this.plate.style.width = (1290 + 2 * this.extX) + 'px';
    for (const { b, r } of this.controls) {
      const [x,y,w,h] = r, tw = Math.max(w + 30, 44/s), th = Math.max(h + 20, 44/s);
      b.style.cssText = `position:absolute;left:${x+(w-tw)/2}px;top:${y+(h-th)/2}px;width:${tw}px;height:${th}px;pointer-events:auto`;
    }
    if (this.attached) this.paintPlate(); else freeCanvas(this.plate);
  }
  paintPlate() {
    const t0 = performance.now();
    return (this._paint = paintBand(this.plate, PLATE, 1290, 2796, 0, 1, 300, this.k || 0.33, this.extX || 0))
      .then(() => log('toybox art ready', Math.round(performance.now() - t0) + 'ms'))
      .catch((e) => log('toybox plate', e && e.message));
  }
  onDetach() { freeCanvas(this.plate); }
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
    this.chap.replaceChildren(label(C.nm, [440, 635, 410, 96], 0.75, true));
    this.pc.style.opacity = this.ci <= 0 ? 0.45 : 1; this.nc.style.opacity = this.ci >= CHS.length - 1 ? 0.45 : 1;
    this.controls[0].b.disabled = this.ci <= 0; this.controls[1].b.disabled = this.ci >= CHS.length - 1;
    const put = (slot, t, box, isCenter = false) => {
      slot.replaceChildren(); if (!t) return;
      const r = isCenter ? [0,0,box[2],box[3]] : box;
      const a = fitIn(ART[t[1]], r);
      if (!have(t)) a.style.filter = 'brightness(0) opacity(.55)';
      else if (!isCenter) a.style.filter = 'drop-shadow(0 9px 14px #42230c80)';
      a.setAttribute('role','img');
      a.setAttribute('aria-label', have(t) ? t[0] : t[0] + ' (locked until level ' + t[2] + ')');
      slot.appendChild(a);
    };
    put(this.center, toys[this.feat], BOX.center, true);
    put(this.left, n > 1 ? toys[(this.feat-1+n)%n] : null, BOX.left);
    put(this.right, n > 2 ? toys[(this.feat+1)%n] : null, BOX.right);
    const cur = toys[this.feat], nm = have(cur) ? cur[0] : 'Level ' + cur[2];
    this.name.replaceChildren(label(nm, [275,2259,740,126], 0.89));
    this.count.replaceChildren(label(ALL.filter(have).length + '/' + ALL.length + ' Collected', [141,2387,510,74], 0.81));
    this.dots.replaceChildren();
    const gap = 53, x0 = 883.5-((n-1)*gap)/2;
    for(let i=0;i<n;i++){
      const cx=x0+i*gap, on=i===this.feat, sz=on?39:29;
      this.dots.appendChild(pic(T+(on?'Indicator_Active_Approved.png':'Indicator_Inactive_Approved.png'),[cx-sz/2,2424-sz/2,sz,sz]));
    }
    const ready = document.fonts ? document.fonts.ready : Promise.resolve();
    ready.then(() => { if (!this.dead) fitAll(this.stage); });

  }
}
