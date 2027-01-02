// Home: approved tall Home composition (1414 x 3072) with Home Animation V2, premium logo and premium Play (Dec 31).
// The video sits at the measured match to the still (scale 1.41441, offset -38.4, 40.15), which lines its characters up
// with the approved still; it is never enlarged or cover-cropped.
import { A, loaded } from '../assets.js';
import { Screen, el, paintTo, freeCanvas } from '../screen.js';
import { crop } from '../glyphs.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { Save } from '../save.js';
import { log } from '../diag.js';
import { maybeDaily } from '../daily.js';
// full-quality Home Animation V2 (1260 x 2240) and its poster (1620 x 2880), Jan 2 2027; replaces the 720 x 1280 lite copy
const CW = 1414, CH = 3072, MOVIE = 'bovo11/rd/v3/anim/home_v2_loop.mp4';

export class Home extends Screen {
  constructor(root, App) {
    super(root, App);
    this.tab = 'home';
    root.style.background = '#3a8fd8';
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer';
    st.style.cssText += `;width:${CW}px;height:${CH}px`;
    const L = (p, css) => { const i = el(p, 'left:0;top:0;width:' + CW + 'px;height:' + CH + 'px;' + (css || '')); st.appendChild(i); return i; };
    // the tall still is drawn into a canvas sized to the screen and its decoded copy dropped at once (no browser image cache)
    const bg = (this.bg = document.createElement('canvas'));
    bg.style.cssText = `position:absolute;left:0;top:0;width:${CW}px;height:${CH}px`;
    st.appendChild(bg);
    const s = 1.41441, w = 1080 * s, h = 1920 * s, l = -38.4, t = 40.15;
    const box = document.createElement('div');
    box.style.cssText = `position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;overflow:hidden`;
    const pos = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
    box.appendChild(el('bovo11/rd/v3/anim/home_v2_poster.webp', pos));
    const v = (this.video = document.createElement('video'));
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    ['muted', 'playsinline', 'webkit-playsinline'].forEach((a) => v.setAttribute(a, ''));
    v.disableRemotePlayback = true;
    v.style.cssText = pos + ';opacity:0;transition:opacity .2s';
    this.listen(v, 'playing', () => (v.style.opacity = 1));
    box.appendChild(v);
    st.appendChild(box);
    // premium logo and Play: content boxes fitted into the approved V3 logo / Play regions, centred
    const fit = (r, bx) => { const k = Math.min(bx[2] / r[2], bx[3] / r[3]), w2 = r[2] * k, h2 = r[3] * k; return [bx[0] + (bx[2] - w2) / 2, bx[1] + (bx[3] - h2) / 2, w2, h2]; };
    st.appendChild(crop('art26/home/Good_Boy_Bobo_Premium_Logo.png', [16, 16, 1725, 863], [1757, 895], fit([0, 0, 1725, 863], [142, 560, 1138, 564])));
    const play = crop('art26/home/Good_Boy_Bobo_Premium_Play_Button.png', [16, 16, 2072, 695], [2104, 727], fit([0, 0, 2072, 695], [228, 2290, 956, 318]));
    play.style.transition = 'transform .08s'; play.style.transformOrigin = '50% 50%';
    st.appendChild(play);
    root.appendChild(st);
    const hit = document.createElement('button');
    hit.className = 'hit'; hit.setAttribute('aria-label', 'Play');
    hit.style.cssText = 'position:absolute;left:228px;top:2290px;width:956px;height:318px;pointer-events:auto';
    this.listen(hit, 'pointerdown', () => { play.style.transform = 'scale(.96)'; Audio.tap(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(hit, e, () => (play.style.transform = '')));
    this.listen(hit, 'click', () => this.App.go('level', Save.nextLevel()));
    st.appendChild(hit);
    this.ready = Promise.resolve();
  }
  layout() {
    const f = Bars.fitArt(CW, 311, 2608);
    this.stage.style.transform = `translate(${f.ox}px,${f.oy}px) scale(${f.s})`;
    this.k = f.s;
    if (this.attached) this.paintBg(); else freeCanvas(this.bg); // size changed while away: redraw on return
  }
  paintBg() { this._paint = this.ready = paintTo(this.bg, 'art26/home/Home_01_Background.png', CW, CH, 'fill', this.k || 0.3).catch((e) => log('home bg', e && e.message)); }
  // the drawn canvas is kept while this screen is the one before the current (instant return); freed when destroyed
  onDestroy() { freeCanvas(this.bg); }
  play() {
    const v = this.video;
    try {
      if (!this.attached || document.hidden) return;
      if (!v.getAttribute('src')) { v.style.opacity = 0; v.src = A(MOVIE); }
      const p = v.play(); if (p && p.catch) p.catch((e) => log('home-video', e && e.name));
    } catch (e) {}
  }
  show() {
    if (!this.bg.width) this.paintBg();
    this.play();
    Audio.theme();
    // iPhone may refuse to start a video on its own (Low Power Mode): any touch on Home starts it
    this.listen(window, 'pointerdown', () => this.video.paused && this.play(), { capture: true, passive: true }, true);
    this.listen(this.video, 'error', () => this.after(1500, () => this.play()), undefined, true);
    // Daily Gift: opens by itself on Home once the start-up screen has gone, if today's gift is waiting
    const gift = () => this.after(700, () => { if (this.attached && !this.root.hidden && this.App.lastShow && this.App.lastShow.name === 'home') maybeDaily(this.App); });
    if (this.App.booted) gift(); else (this.App._onBoot ||= []).push(gift);
  }
  visibility(on) { if (on) this.play(); else this.video.pause(); }
}
