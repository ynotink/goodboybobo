// Home: approved Home V3 canvas (1414 x 3072) with Home Animation V2, logo and Play.
import { A, loaded } from '../assets.js';
import { Screen, el } from '../screen.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { Save } from '../save.js';
import { log } from '../diag.js';
const CW = 1414, CH = 3072, MOVIE = 'bovo11/rd/lite/v3/anim/home_v2_loop.mp4';

export class Home extends Screen {
  constructor(root, App) {
    super(root, App);
    this.tab = 'home';
    root.style.background = '#3a8fd8';
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer';
    st.style.cssText += `;width:${CW}px;height:${CH}px`;
    const L = (p, css) => { const i = el(p, 'left:0;top:0;width:' + CW + 'px;height:' + CH + 'px;' + (css || '')); st.appendChild(i); return i; };
    const bg = L('bovo11/rd/lite/phone3/v3/Home_01_Background.webp');
    L('bovo11/rd/lite/phone3/v3/Home_01_Base.webp', 'top:2820px;height:252px');
    // Home Animation V2 over the background at the measured match (scale 1.4144, offset -38,40), enlarged 5% about y=1000
    const k = 1.05, s = 1.41441 * k, w = 1080 * s, h = 1920 * s, cx = -38.4 + (1080 * 1.41441) / 2, l = cx - w / 2, t = 1000 - (1000 - 40.15) * k;
    const box = document.createElement('div');
    box.style.cssText = `position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;overflow:hidden`;
    const pos = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
    box.appendChild(el('bovo11/rd/lite/v3/anim/home_v2_poster.webp', pos));
    const v = (this.video = document.createElement('video'));
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    ['muted', 'playsinline', 'webkit-playsinline'].forEach((a) => v.setAttribute(a, ''));
    v.disableRemotePlayback = true;
    v.style.cssText = pos + ';opacity:0;transition:opacity .2s';
    this.listen(v, 'playing', () => (v.style.opacity = 1));
    box.appendChild(v);
    st.appendChild(box);
    L('bovo11/rd/lite/phone2/v3/Home_02_Logo_trim.webp', 'left:142px;top:560px;width:1138px;height:564px');
    const play = L('bovo11/rd/phone3/map3/controls/Play.webp', 'left:228px;top:2290px;width:956px;height:315px;transform-origin:50% 50%;transition:transform .08s');
    root.appendChild(st);
    const hit = document.createElement('button');
    hit.className = 'hit'; hit.setAttribute('aria-label', 'Play');
    hit.style.cssText = 'position:absolute;left:228px;top:2290px;width:956px;height:315px;pointer-events:auto';
    this.listen(hit, 'pointerdown', () => { play.style.transform = 'scale(.96)'; Audio.tap(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(hit, e, () => (play.style.transform = '')));
    this.listen(hit, 'click', () => this.App.go('level', Save.nextLevel()));
    st.appendChild(hit);
    // Convert the approved 1414x3072 design to actual CSS-pixel geometry.
    // Keeping a huge transformed design layer can create oversized compositor
    // surfaces on mobile WebKit. All images/hit boxes retain the same positions.
    this.parts = [...st.querySelectorAll('*')].map(e => {
      const dims = {};
      for (const k of ['left','top','width','height']) {
        const raw=e.style[k];
        if (raw.endsWith('px')) dims[k]=parseFloat(raw);
      }
      return [e,dims];
    });
    this.ready = loaded(bg);
  }
  layout() {
    const f = Bars.fitArt(CW, 311, 2608);
    Object.assign(this.stage.style,{left:f.ox+'px',top:f.oy+'px',width:(CW*f.s)+'px',height:(CH*f.s)+'px',transform:'none'});
    for (const [e,dims] of this.parts) for (const [k,v] of Object.entries(dims)) e.style[k]=(v*f.s)+'px';
  }
  play() {
    const v = this.video;
    try {
      if (!this.attached || document.hidden) return;
      if (!v.getAttribute('src')) { v.style.opacity = 0; v.src = A(MOVIE); }
      const p = v.play(); if (p && p.catch) p.catch((e) => log('home-video', e && e.name));
    } catch (e) {}
  }
  show() {
    // Video is the most expensive Home layer. Show the approved poster instantly, then
    // start the decoder only if Home remains on screen; rapid navigation never opens it.
    if (!this._visited) { this._visited = true; this.play(); }
    else this.after(450, () => this.play());
    Audio.theme();
    // iPhone may refuse to start a video on its own (Low Power Mode): any touch on Home starts it
    this.listen(window, 'pointerdown', () => this.video.getAttribute('src') && this.video.paused && this.play(), { capture: true, passive: true }, true);
    this.listen(this.video, 'error', () => this.after(1500, () => this.play()), undefined, true);
  }
  visibility(on) { if (on) this.play(); else this.video.pause(); }
}
