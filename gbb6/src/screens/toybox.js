// Toy Box (Option C Refined A, approved Jan 1 2027): full-bleed clubhouse plate with Rambo standing at the left, the
// active toy on the blue rug to his right over its own contact shadow, blank count and name plaques with live lettering,
// and the approved title, chapter selector and arrows. Toys are the existing runtime sprites, fitted by their visible
// alpha into the approved slot (max 541 x 572, centre x 909, lowest pixel on y 2037 = the approved 85% size); they are
// never repainted or stretched. Switching toys swaps only the sprite, its shadow and the name (160 ms fade + short
// slide; instant with reduced motion); the plate and Rambo stay mounted. The old cabinet, paw overlay and dots are gone.
// Catalog and unlock levels are unchanged: 2 chapters, 9 toys.
import { Screen, el, paintTo, freeCanvas } from '../screen.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { Save } from '../save.js';
import { log } from '../diag.js';
import { words, fitAll, NAVY } from '../ui.js';
import { emit, reducedMotion } from '../events.js';

const T = 'art26/toybox/GBB_Toy_Box_', RA = 'art26/toybox/refined_a/GBB_Toy_Box_A_', V5T = 'bovo11/rd/phone2/toy3/toys/';
const PLATE = RA + 'Clubhouse_Background.png';
const CHS = [
  { nm: 'The Backyard', toys: [['Tennis Ball', 'tennis', 2], ['Rope Tug', 'rope', 4], ['Chew Ring', 'ring', 5], ['Frisbee', 'frisbee', 7], ['Rubber Duck', 'duck', 9], ['Chew Bone', 'bone', 10]] },
  { nm: 'The Neighborhood', toys: [['Rubber Ball', 'rubber_ball', 13], ['Squeaky Bone', 'squeaky_bone', 17], ['Leash', 'leash', 20]] },
];
// [source, canvas w, canvas h, visible alpha bounds [x,y,w,h] (measured), contact shadow]. Chew Ring, Frisbee and Chew Bone
// have no dedicated shadow in the Refined A kit; each uses the supplied shadow of the closest footprint.
const ART = {
  tennis: [T + 'Tennis_Ball_Toy_Approved.png', 680, 640, [2, 0, 676, 638], 'tennis_ball'],
  rope: [T + 'Blue_Rope_Toy_Approved.png', 463, 527, [2, 2, 458, 523], 'rope_knot'],
  duck: [T + 'Rubber_Duck_Toy_Approved.png', 578, 581, [0, 0, 578, 581], 'rubber_duck'],
  ring: [V5T + 'chew_ring.webp', 640, 640, [50, 44, 540, 552], 'rubber_ball'],
  frisbee: [V5T + 'frisbee.webp', 640, 640, [43, 83, 554, 473], 'tennis_ball'],
  bone: [V5T + 'chew_bone.webp', 640, 640, [44, 47, 552, 545], 'squeaky_bone'],
  rubber_ball: [V5T + 'rubber_ball.webp', 640, 640, [52, 43, 536, 553], 'rubber_ball'],
  squeaky_bone: [V5T + 'squeaky_bone.webp', 640, 640, [43, 51, 553, 538], 'squeaky_bone'],
  leash: [V5T + 'leash.webp', 640, 640, [43, 44, 554, 552], 'leash'],
};
const SLOT = { cx: 909, bottom: 2037, w: 541, h: 572 }, SHADOW = [576, 1998, 666, 124];
const ALL = CHS.flatMap((c) => c.toys);
const pic = (src, [x, y, w, h], css = '') => el(src, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${css}`);
// the toy's visible shape contain-fitted into the slot, anchored bottom-centre on the rug
function toyEl(a) {
  const [src, nw, nh, [rx, ry, rw, rh]] = a, k = Math.min(SLOT.w / rw, SLOT.h / rh), dw = rw * k, dh = rh * k;
  const box = document.createElement('div');
  box.style.cssText = `position:absolute;overflow:visible;left:${SLOT.cx - dw / 2}px;top:${SLOT.bottom - dh}px;width:${dw}px;height:${dh}px`;
  box.appendChild(el(src, `left:${-rx * k}px;top:${-ry * k}px;width:${nw * k}px;height:${nh * k}px;max-width:none`));
  return box;
}

export class ToyBox extends Screen {
  constructor(root, App) {
    super(root, App);
    this.tab = 'toys';
    root.style.background = '#2f8a9a';
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer'; st.style.cssText += ';width:1290px;height:2796px';
    root.appendChild(st);
    this.plate = document.createElement('canvas'); this.plate.style.cssText = 'position:absolute;left:0;top:0;width:1290px;height:2796px';
    st.appendChild(this.plate);
    // z-order from the placement: shadow, toy, plaques, title + selector, arrows, live words
    this.toyLayer = document.createElement('div'); this.toyLayer.style.cssText = 'position:absolute;left:0;top:0;width:1290px;height:2796px;pointer-events:none';
    st.appendChild(this.toyLayer);
    st.appendChild(pic(RA + 'Count_Plaque.png', [255, 985, 780, 155]));
    st.appendChild(pic(RA + 'Name_Plaque.png', [246, 2208, 798, 170]));
    st.appendChild(pic(T + 'Title_Approved.png', [170, 448, 950, 340]));
    st.appendChild(pic(T + 'Chapter_Selector_Base_Approved.png', [185, 798, 920, 156]));
    const ctl = (src, r, label, fn) => { const a = pic(src, r, 'transition:transform .08s;transform-origin:50% 50%'); st.appendChild(a);
      const b = document.createElement('button'); b.className = 'hit'; b.setAttribute('aria-label', label); const p = 40;
      b.style.cssText = `position:absolute;left:${r[0] - p}px;top:${r[1] - p}px;width:${r[2] + 2 * p}px;height:${r[3] + 2 * p}px;pointer-events:auto`;
      this.listen(b, 'pointerdown', () => { a.style.transform = 'scale(.94)'; Audio.tap(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(b, e, () => (a.style.transform = '')));
      this.listen(b, 'click', fn); st.appendChild(b); return a; };
    this.pc = ctl(T + 'Chapter_Arrow_left_Approved.png', [218, 827, 82, 104], 'Previous chapter', () => this.chapter(-1));
    this.nc = ctl(T + 'Chapter_Arrow_right_Approved.png', [992, 827, 82, 104], 'Next chapter', () => this.chapter(1));
    ctl(T + 'Arrow_left_Approved.png', [58, 2215, 134, 176], 'Previous toy', () => this.toy(-1));
    ctl(T + 'Arrow_right_Approved.png', [1098, 2215, 134, 176], 'Next toy', () => this.toy(1));
    this.chap = document.createElement('div'); this.chap.style.cssText = 'position:absolute;left:0;top:0'; st.appendChild(this.chap);
    this.count = document.createElement('div'); this.count.style.cssText = 'position:absolute;left:0;top:0'; this.count.setAttribute('role', 'status'); st.appendChild(this.count);
    this.name = document.createElement('div'); this.name.style.cssText = 'position:absolute;left:0;top:0'; this.name.setAttribute('aria-live', 'polite'); st.appendChild(this.name);
    let sp = null;
    this.listen(root, 'pointerdown', (e) => { sp = e.target.closest('button') ? null : [e.clientX, e.clientY]; });
    this.listen(root, 'pointerup', (e) => { if (!sp) return; const dx = e.clientX - sp[0], dy = e.clientY - sp[1]; sp = null; if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) >= Math.max(28, innerWidth * 0.08)) this.toy(dx < 0 ? 1 : -1); });
    this.ci = 0; this.feat = 0; this.tok = 0; this.ready = Promise.resolve();
  }
  layout() {
    const f = Bars.fitFull(440, 2400);
    this.stage.style.transform = `translate(${f.ox}px,${f.oy}px) scale(${f.s})`;
    this.k = f.s;
    if (this.attached) this.paintPlate(); else freeCanvas(this.plate);
  }
  paintPlate() { const t0 = performance.now(); return (this._paint = paintTo(this.plate, PLATE, 1290, 2796, 'fill', this.k || 0.33)).then(() => log('toybox art ready', Math.round(performance.now() - t0) + 'ms')).catch((e) => log('toybox plate', e && e.message)); }
  onDestroy() { freeCanvas(this.plate); }
  beat() { const s = Save.stars(); let b = 0; for (const k in s) if (+s[k] > 0) b = Math.max(b, +k + 1); return b; }
  show() {
    Audio.theme();
    if (!this.plate.width) this.paintPlate();
    this.b = this.beat();
    this.ci = this.b >= 10 ? 1 : 0; this.feat = 0;
    this.render(false);
  }
  chapter(d) { const j = this.ci + d; if (j < 0 || j >= CHS.length) return; this.ci = j; this.feat = 0; this.render(true); emit('toybox.chapter', { chapter: j }); }
  toy(d) { const n = CHS[this.ci].toys.length; this.feat = (this.feat + d + n) % n; this.render(true, d); }
  render(anim, dir = 1) {
    const C = CHS[this.ci], toys = C.toys, have = (t) => this.b >= t[2], cur = toys[this.feat], a = ART[cur[1]], got = have(cur);
    this.chap.replaceChildren(words(C.nm, [342, 822, 606, 110], { color: NAVY, size: 0.72 }));
    this.pc.style.opacity = this.ci <= 0 ? 0.45 : 1; this.nc.style.opacity = this.ci >= CHS.length - 1 ? 0.45 : 1;
    this.count.replaceChildren(words(ALL.filter(have).length + '/' + ALL.length + ' Collected', [330, 1008, 630, 112], { color: '#fff', edge: NAVY, size: 0.68 }));
    // the toy, its shadow and its name change together; a newer tap cancels an unfinished swap
    const tok = ++this.tok, grp = document.createElement('div');
    grp.style.cssText = 'position:absolute;left:0;top:0;width:1290px;height:2796px';
    grp.appendChild(pic(RA + 'Shadow_' + a[4] + '.png', SHADOW));
    const t = toyEl(a);
    if (!got) t.style.filter = 'brightness(0) opacity(.32)';
    t.setAttribute('aria-label', got ? cur[0] : cur[0] + ' (locked until level ' + cur[2] + ')');
    grp.appendChild(t);
    const nm = got ? cur[0] : 'Level ' + cur[2];
    const name = words(nm, [329, 2235, 632, 116], { color: '#fff', edge: NAVY, size: 0.72 });
    const old = [...this.toyLayer.children];
    const still = !anim || reducedMotion();
    if (still) { this.toyLayer.replaceChildren(grp); this.name.replaceChildren(name); }
    else {
      grp.style.cssText += `;opacity:0;transform:translateX(${dir * 40}px);transition:opacity .16s ease-out,transform .16s ease-out`;
      this.toyLayer.appendChild(grp); this.name.replaceChildren(name);
      old.forEach((o) => { o.style.transition = 'opacity .12s'; o.style.opacity = 0; });
      requestAnimationFrame(() => { if (tok !== this.tok) return; grp.style.opacity = 1; grp.style.transform = 'none'; });
      this.after(180, () => { if (tok === this.tok) old.forEach((o) => o.remove()); else old.forEach((o) => o.isConnected && o.remove()); });
    }
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fitAll(this.chap); fitAll(this.count); fitAll(this.name); });
    // warm the neighbouring toys only (active + adjacent), so a swap never waits on a download
    const n = toys.length;
    for (const j of [(this.feat + 1) % n, (this.feat - 1 + n) % n]) { const im = new Image(); im.decoding = 'async'; im.src = el(ART[toys[j][1]][0], '').src; }
    emit('toybox.select', { chapter: this.ci, toy: cur[0], unlocked: got });
  }
}
