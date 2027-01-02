// Map (b6-5): 50 chapters on the approved 1414 x 3072 Map canvas.
// - Background: the Option C cleaned weather plate for the chapter (no characters painted in) under ONE shared cast
//   layer that stays mounted and untinted through every weather; the plate covers the whole screen and is crossfaded 1250 ms (smoothstep) when the weather changes. Chapter ->
//   weather schedule and the rain / snow / firefly effect are the RC9 map's, ported unchanged.
// - Chapter island: the approved 50-chapter plateau art, fitted into the centred slot (never stretched), as RC9.
// - New Dec 31 components at their approved placements: Back, chapter arrows, the blank Level plaque with the live
//   "Level N" in the existing painted lettering; chapter title in the same painted lettering; premium Play.
import { Screen, el, paintTo, freeCanvas } from '../screen.js';
import { crop } from '../glyphs.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { Save } from '../save.js';
import { log } from '../diag.js';
import { emit } from '../events.js';
import DATA from '../map_data.json';
import LET from '../map_letters.json';
const W = 1414, H = 3072, U = 'art26/map/ui/GBB_Map_', LT = 'art26/map/lettering/', ISL = 'bovo11/rd/lite/phone2/map3/plateaus50/';
// Dawn and Sunset use the RC9 Final Sky renders; the other five the approved V2 paintings
// Option C (Jan 2 2027): the seven cleaned weather plates (941 x 2039, no characters painted in) and one shared cast layer
const sky = (sc) => 'art26/map/weather/Map_' + sc + (sc === 'Dawn' || sc === 'Sunset' ? '_Final_Locked.png' : '_Locked.png');
const CAST = 'art26/map/cast/Map_Option_C_Cast.png', BG = [941, 2039], CAST_RECT = [-7.879, 968.327, 962.729, 855.598];
const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
const rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return v - Math.floor(v); }, md = (v, n) => ((v % n) + n) % n;
// RC9 map weather particles (rain streaks, snowflakes, night fireflies), unchanged
function parts(t, w) {
  const out = [];
  if (w === 'Rain') for (let i = 0; i < 238; i++) { const n = i + 701, near = rnd(n + 0.1), speed = 0.43 + near * 0.52, h = 0.018 + near * 0.017, tr = t * speed + rnd(n + 0.3), y = md(tr, 1.1) - 0.055, x = md(rnd(n + 0.8) - tr * 0.25, 1.1) - 0.05; out.push({ k: 'r', x, y, x2: x - 0.012 - near * 0.014, y2: y + h, o: 0.26 + 0.31 * near, r: 0.0009 + near * 0.0011 }); }
  if (w === 'Snow') for (let i = 0; i < 162; i++) { const n = i + 2039, near = rnd(n + 0.1), y = md(rnd(n + 0.2) + t * (0.025 + near * 0.057), 1.1) - 0.05, x = md(rnd(n + 0.7) + Math.sin(t * 0.6 + n) * (0.013 + near * 0.018) + t * 0.008, 1.1) - 0.05; out.push({ k: 's', x, y, o: 0.39 + 0.48 * near, r: 0.0018 + 0.0044 * near }); }
  if (w === 'Night') for (let i = 0; i < 12; i++) { const n = i + 901, near = rnd(n + 0.1), x = 0.05 + 0.9 * rnd(n + 0.3) + Math.sin(t * 0.66 + n) * 0.012, y = 0.881 + 0.104 * rnd(n + 0.4) + Math.sin(t * 0.46 + n) * 0.006, pl = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + near * 0.7) + n)); out.push({ k: 'f', x, y, o: pl * (0.55 + 0.35 * near), r: 0.0017 + 0.0014 * near }); }
  return out;
}
// painted lettering (approved Map glyphs; shared baseline 416 on a 520-tall canvas, cap height 400)
function letters(box, text, cap, cx, cy, maxW) {
  box.textContent = '';
  const k0 = cap / LET.cap, chars = [...text.replace(/’/g, "'")];
  // glyph canvases carry 16 px clear padding each side; the approved title sets the outlines nearly touching
  const adv = (c) => (c === ' ' ? LET.space * 0.8 : LET.g[c] ? LET.g[c].a - 30 : 0);
  let tot = 0; chars.forEach((c, i) => (tot += i === chars.length - 1 && LET.g[c] ? LET.g[c].w : adv(c)));
  const k = Math.min(k0, maxW / tot), h = LET.h * k;
  let x = cx - (tot * k) / 2;
  const top = cy - (LET.base - LET.cap / 2) * k;
  for (const c of chars) {
    const g = LET.g[c];
    // Jewel Bold digits (Option C) carry their own canvas height and baseline offset (hh, dy); letters use the shared 520 canvas
    if (g) { const i = el(LT + g.f, `left:${x}px;top:${top + (g.dy || 0) * k}px;width:${g.w * k}px;height:${(g.hh || LET.h) * k}px`); box.appendChild(i); }
    x += adv(c) * k;
  }
  box.setAttribute('aria-label', text);
}
export class MapScreen extends Screen {
  constructor(root, App) {
    super(root, App);
    this.tab = 'map';
    root.style.background = '#3f8ee0';
    // weather: two screen-sized canvases (current + incoming) behind the stage, and the particle canvas
    this.skyA = document.createElement('canvas'); this.skyB = document.createElement('canvas'); this.wx = document.createElement('canvas');
    for (const c of [this.skyA, this.skyB, this.wx]) { c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none'; root.appendChild(c); }
    this.skyB.style.opacity = 0;
    // Option C cast: one RGBA layer on the same cover transform as the weather plate; never crossfaded or tinted
    this.cast = el(CAST, 'position:absolute;left:0;top:0;width:1px;height:1px;pointer-events:none');
    root.insertBefore(this.cast, this.wx);
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer'; st.style.cssText += `;width:${W}px;height:${H}px`;
    root.appendChild(st);
    // island
    this.plat = document.createElement('div'); this.plat.style.cssText = 'position:absolute;overflow:visible';
    st.appendChild(this.plat);
    // title, plaque + live level
    this.title = document.createElement('div'); this.title.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none`;
    st.appendChild(this.title);
    st.appendChild(crop(U + 'Level_Plaque_Blank_Approved.png', [3, 3, 2249, 575], [2255, 581], [447, 650, 520, 134]));
    this.lvl = document.createElement('div'); this.lvl.style.cssText = this.title.style.cssText; this.lvl.setAttribute('role', 'status');
    st.appendChild(this.lvl);
    // controls
    const ctl = (src, r, size, label, fn) => {
      const art = crop(src, [3, 3, size[0] - 6, size[1] - 6], size, r);
      art.style.transition = 'transform .08s,opacity .15s'; art.style.transformOrigin = '50% 50%';
      st.appendChild(art);
      const b = document.createElement('button'); b.className = 'hit'; b.setAttribute('aria-label', label);
      const p = 20; b.style.cssText = `position:absolute;left:${r[0] - p}px;top:${r[1] - p}px;width:${r[2] + 2 * p}px;height:${r[3] + 2 * p}px;pointer-events:auto`;
      this.listen(b, 'pointerdown', () => { art.style.transform = 'scale(.96)'; Audio.tap(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(b, e, () => (art.style.transform = '')));
      this.listen(b, 'click', fn);
      st.appendChild(b);
      return art;
    };
    ctl(U + 'Back_Button_Approved.png', [43, 481, 146, 146], [1090, 1111], 'Back to Home', () => this.App.go('home'));
    this.prev = ctl(U + 'Chapter_Arrow_Left_Approved.png', [47, 1129, 116, 156], [913, 1210], 'Previous chapter', () => this.move(-1));
    this.next = ctl(U + 'Chapter_Arrow_Right_Approved.png', [1250, 1129, 117, 154], [913, 1210], 'Next chapter', () => this.move(1));
    // Play: the premium Play component fitted into the Map's Play box
    const PB = [229, 2700, 955, 315], pr = [0, 0, 2072, 695], kp = Math.min(PB[2] / pr[2], PB[3] / pr[3]), pw = pr[2] * kp, ph = pr[3] * kp;
    const pbox = [PB[0] + (PB[2] - pw) / 2, PB[1] + (PB[3] - ph) / 2, pw, ph];
    const play = crop('art26/home/Good_Boy_Bobo_Premium_Play_Button.png', [16, 16, 2072, 695], [2104, 727], pbox);
    play.style.transition = 'transform .08s'; play.style.transformOrigin = '50% 50%';
    st.appendChild(play);
    const pb = (this.playBtn = document.createElement('button')); pb.className = 'hit';
    pb.style.cssText = `position:absolute;left:${PB[0]}px;top:${PB[1]}px;width:${PB[2]}px;height:${PB[3]}px;pointer-events:auto`;
    this.listen(pb, 'pointerdown', () => { play.style.transform = 'scale(.96)'; Audio.tap(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(pb, e, () => (play.style.transform = '')));
    this.listen(pb, 'click', () => this.play());
    st.appendChild(pb);
    // swipe left / right anywhere off the buttons (same as RC9)
    let sp = null;
    this.listen(root, 'pointerdown', (e) => { sp = e.target.closest('button') ? null : [e.clientX, e.clientY]; });
    this.listen(root, 'pointerup', (e) => { if (!sp) return; const dx = e.clientX - sp[0], dy = e.clientY - sp[1]; sp = null; if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) >= Math.max(28, innerWidth * 0.08)) this.move(dx < 0 ? 1 : -1); });
    this.listen(root, 'pointercancel', () => (sp = null));
    this.idx = 0; this.scene = null; this.ready = Promise.resolve();
  }
  layout() {
    // everything from the top of the title / Back button (canvas y 440) to the bottom of Play (3015) sits between the
    // bottom edge of the shared top bar and the top of the tab bar; the painted sky alone covers the whole screen
    const g = Bars.geo, TOP = 440, BOT = 3015, gap = 8;
    const s = Math.min(g.W / W, (g.tabTop - g.barBottom - gap) / (BOT - TOP));
    const f = { s, ox: (g.W - W * s) / 2, oy: g.barBottom + gap - TOP * s };
    this.stage.style.transform = `translate(${f.ox}px,${f.oy}px) scale(${f.s})`;
    this.f = f;
    // cast on the weather plate's own cover transform (same fit paintTo 'cover' uses), so paws stay on the painted ground
    const c = Math.max(g.W / BG[0], g.H / BG[1]), cx = (g.W - BG[0] * c) / 2, cy = (g.H - BG[1] * c) / 2;
    Object.assign(this.cast.style, { left: cx + CAST_RECT[0] * c + 'px', top: cy + CAST_RECT[1] * c + 'px', width: CAST_RECT[2] * c + 'px', height: CAST_RECT[3] * c + 'px' });
    if (this.attached && this.scene) { const sc = this.scene; this.scene = null; this.setSky(sc, false); }
  }
  next_() { return Save.nextLevel() + 1; } // 1-based level number (Save counts from 0)
  levelFor(d) { const n = this.next_(); return n > d.first + 9 ? d.first : n < d.first ? null : n; }
  show(arg) {
    Audio.theme();
    emit('map.show');
    const n = this.next_(), D = DATA.dest;
    let i = typeof arg === 'number' ? arg : D.findIndex((d) => n >= d.first && n <= d.first + 9);
    if (i < 0) i = n > D[D.length - 1].first + 9 ? D.length - 1 : 0;
    this.idx = i; this.scene = null;
    this.render(0);
    this.kick();
  }
  onDetach() { cancelAnimationFrame(this.raf); this.raf = 0; for (const c of [this.skyA, this.skyB, this.wx]) freeCanvas(c); this.scene = null; this.platImg = null; this.plat.textContent = ''; }
  visibility(on) { if (on) this.kick(); else { cancelAnimationFrame(this.raf); this.raf = 0; } }
  move(dir) {
    emit('map.chapter', { chapter: this.idx + 1 + dir });
    const j = this.idx + dir;
    if (j < 0 || j >= DATA.dest.length) return;
    this.idx = j; this.render(dir);
  }
  render(anim) {
    const d = DATA.dest[this.idx];
    this.root.dataset.chapter = String(this.idx + 1); this.root.dataset.weather = d.sky;
    this.setSky(d.sky, !!anim);
    // island fitted into the slot by its visible bounds, never stretched
    // the island stays clear of the Level plaque (plaque bottom 784 + 26 gap): its slot starts at 810, bottom unchanged
    const S0 = DATA.slot, s = { x: S0.x, y: Math.max(S0.y, 810), width: S0.width, height: S0.y + S0.height - Math.max(S0.y, 810) }, [x, y, X, Y] = d.vb, [sw, sh] = d.ss, z = Math.min(s.width / (X - x), s.height / (Y - y)), w = (X - x) * z, h = (Y - y) * z;
    this.plat.textContent = '';
    Object.assign(this.plat.style, { left: s.x + (s.width - w) / 2 + 'px', top: s.y + (s.height - h) / 2 + 'px', width: w + 'px', height: h + 'px' });
    const im = el(ISL + d.island, `left:${-x * z}px;top:${-y * z}px;width:${sw * z}px;height:${sh * z}px`); im.alt = d.name;
    this.plat.appendChild(im);
    if (anim && !RM) this.plat.animate([{ opacity: 0, transform: `translateX(${anim * 120}px) scale(.87)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.75,.25,1)' });
    // title in the painted lettering (centred in the approved title box, max width 950), live level on the plaque
    const T = DATA.title;
    letters(this.title, d.name, 128, T.x + T.width / 2, T.y + T.height / 2 + 6, 950);
    this.lv = this.levelFor(d);
    letters(this.lvl, 'Level ' + (this.lv || d.first), 79 * 0.82, 707, 717, 470);
    this.prev.style.opacity = this.idx <= 0 ? 0.45 : 1; this.next.style.opacity = this.idx >= DATA.dest.length - 1 ? 0.45 : 1;
    this.playBtn.setAttribute('aria-label', this.lv == null ? 'Locked: reach level ' + d.first : (this.next_() > d.first + 9 ? 'Replay level ' : 'Play level ') + this.lv);
  }
  play() {
    const d = DATA.dest[this.idx];
    if (this.lv) { emit('map.play', { level: this.lv }); this.App.go('level', this.lv - 1); }
    else this.App.toast('Beat level ' + (d.first - 1) + ' to unlock ' + d.name.replace(/’/g, "'") + '!');
  }
  // the weather painting covers the whole screen; crossfade 1250 ms smoothstep when it changes
  setSky(sc, fade) {
    if (this.scene !== sc) emit('map.weather', { weather: sc });
    if (sc === this.scene) return;
    const g = Bars.geo, first = !this.scene;
    this.scene = sc;
    const tok = (this._tok = (this._tok || 0) + 1);
    const into = first || !fade || RM ? this.skyA : this.skyB;
    const pr = paintTo(into, sky(sc), g.W, g.H, 'cover');
    if (first || !fade) this._paint = pr;
    pr.then((ok) => {
      if (!ok || tok !== this._tok) return;
      log('map sky', sc);
      if (into === this.skyA) { freeCanvas(this.skyB); this.skyB.style.opacity = 0; return; }
      const t0 = performance.now(), D = 1250;
      const step = (now) => {
        if (tok !== this._tok) return;
        const q = Math.min(1, (now - t0) / D), e = q * q * (3 - 2 * q);
        this.skyB.style.opacity = e;
        if (q < 1) requestAnimationFrame(step);
        else { [this.skyA, this.skyB] = [this.skyB, this.skyA]; this.skyB.style.opacity = 0; this.root.insertBefore(this.skyA, this.skyB); this.root.insertBefore(this.skyB, this.cast); freeCanvas(this.skyB); }
      };
      requestAnimationFrame(step);
    }).catch((e) => log('map sky', e && e.message));
    this.kick();
  }
  kick() { if (!this.raf && this.attached) this.raf = requestAnimationFrame((t) => this.frame(t)); }
  frame(now) {
    this.raf = 0;
    const w = this.scene, on = w === 'Rain' || w === 'Snow' || w === 'Night', g = Bars.geo, cv = this.wx;
    if (!on || !this.attached) { if (cv.width) freeCanvas(cv); return; }
    const cw = Math.min(1180, Math.ceil(g.W * Math.min(devicePixelRatio || 1, 2))), ch = Math.round((cw * g.H) / g.W);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    const x = cv.getContext('2d'); x.clearRect(0, 0, cw, ch); x.lineCap = 'round';
    const t = RM ? 0 : now / 1000;
    for (const p of parts(t, w)) {
      if (p.k === 'r') { const gr = x.createLinearGradient(p.x * cw, p.y * ch, p.x2 * cw, p.y2 * ch); gr.addColorStop(0, 'rgba(215,232,255,0)'); gr.addColorStop(1, 'rgba(225,238,255,' + p.o.toFixed(3) + ')'); x.strokeStyle = gr; x.lineWidth = Math.max(1, p.r * cw * 2); x.beginPath(); x.moveTo(p.x * cw, p.y * ch); x.lineTo(p.x2 * cw, p.y2 * ch); x.stroke(); }
      else if (p.k === 's') { const r = p.r * cw, gr = x.createRadialGradient(p.x * cw, p.y * ch, 0, p.x * cw, p.y * ch, r); gr.addColorStop(0, 'rgba(255,255,255,' + p.o.toFixed(3) + ')'); gr.addColorStop(0.55, 'rgba(255,255,255,' + (p.o * 0.75).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.beginPath(); x.arc(p.x * cw, p.y * ch, r, 0, 7); x.fill(); }
      else { const r = p.r * cw * 4, gr = x.createRadialGradient(p.x * cw, p.y * ch, 0, p.x * cw, p.y * ch, r); gr.addColorStop(0, 'rgba(255,240,170,' + p.o.toFixed(3) + ')'); gr.addColorStop(0.25, 'rgba(255,214,90,' + (p.o * 0.7).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,190,60,0)'); x.fillStyle = gr; x.beginPath(); x.arc(p.x * cw, p.y * ch, r, 0, 7); x.fill(); }
    }
    if (!RM && !document.hidden) this.kick();
  }
}
