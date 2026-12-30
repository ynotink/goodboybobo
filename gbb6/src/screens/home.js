// Home: approved Home V3 canvas (1414 x 3072) with Home Animation V2, logo and Play.
import { el, loaded, A } from '../assets.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { Save } from '../save.js';
import { log } from '../diag.js';
const CW = 1414, CH = 3072;

export class Home {
  constructor(root, App) {
    this.App = App; this.tab = 'home';
    root.style.background = '#3a8fd8';
    const side = el('bovo11/rd/lite/phone3/v3/Home_01_Background.webp', 'position:absolute;left:-6%;top:-6%;width:112%;height:112%;object-fit:cover;filter:blur(18px)');
    this.side = side;
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer';
    st.style.cssText += `;width:${CW}px;height:${CH}px`;
    const L = (p, css) => { const i = el(p, 'left:0;top:0;width:' + CW + 'px;height:' + CH + 'px;' + (css || '')); st.appendChild(i); return i; };
    const bg = L('bovo11/rd/lite/phone3/v3/Home_01_Background.webp');
    L('bovo11/rd/lite/phone3/v3/Home_01_Base.webp', 'top:2820px;height:252px');
    // Home Animation V2: placed over the background at the measured match (scale 1.4144, offset -38,40), enlarged 5% about y=1000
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
    v.addEventListener('playing', () => (v.style.opacity = 1));
    v.addEventListener('error', () => setTimeout(() => this.syncVideo(), 1500));
    box.appendChild(v);
    st.appendChild(box);
    L('bovo11/rd/lite/phone2/v3/Home_02_Logo_trim.webp', 'left:142px;top:560px;width:1138px;height:564px');
    const play = L('bovo11/rd/phone3/map3/controls/Play.webp', 'left:228px;top:2290px;width:956px;height:315px;transform-origin:50% 50%;transition:transform .08s');
    root.append(side, st);
    const hit = document.createElement('button');
    hit.className = 'hit'; hit.setAttribute('aria-label', 'Play');
    hit.style.cssText = `position:absolute;left:228px;top:2290px;width:956px;height:315px;pointer-events:auto`;
    st.style.pointerEvents = 'none';
    hit.addEventListener('pointerdown', () => { play.style.transform = 'scale(.96)'; Audio.tap(); });
    const up = () => (play.style.transform = '');
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => hit.addEventListener(e, up));
    hit.addEventListener('click', () => this.App.go('level', Save.nextLevel()));
    st.appendChild(hit);
    this.ready = loaded(bg);
    addEventListener('pointerdown', () => { if (this.on && this.video.paused) this.syncVideo(); }, { capture: true, passive: true });
  }
  layout() {
    const f = Bars.fitArt(CW, 311, 2608);
    this.stage.style.transform = `translate(${f.ox}px,${f.oy}px) scale(${f.s})`;
    const g = Bars.geo;
    this.side.hidden = f.ox <= 0 && f.oy <= 0 && f.oy + CH * f.s >= g.H;
  }
  syncVideo() {
    const v = this.video;
    try {
      if (!this.on || document.hidden) { v.pause(); return; }
      if (!v.getAttribute('src')) v.src = A('bovo11/rd/lite/v3/anim/home_v2_loop.mp4');
      const p = v.play(); if (p && p.catch) p.catch((e) => log('home-video', e && e.name));
    } catch (e) {}
  }
  show() { this.on = true; this.syncVideo(); Audio.theme(); }
  hide() { this.on = false; this.video.pause(); }
  visibility(on) { this.on = on && this.App.cur === 'home'; this.syncVideo(); }
}
