// Home (Option C technical exports, Jan 2 2027): the recovered Home environment (1414 x 3072, cover-fitted once to the
// 1290 x 2796 screen canvas) under one separate static cast layer (Rambo centre, Bunny left, Buck right, Cardinal front),
// the approved premium logo and Play, and the restored Daily Gift entry (normal / ready sprite from true eligibility).
// Static until ChatGPT's motion production: the environment and cast stay separate layers so later motion can drive
// them, and Home reports show / idle / Play through the event hooks. The old Home loop video and poster are retired.
import { Screen, el, paintTo, freeCanvas } from '../screen.js';
import { crop } from '../glyphs.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { Save } from '../save.js';
import { log } from '../diag.js';
import { maybeDaily, openDaily, state as giftState } from '../daily.js';
import { emit } from '../events.js';
const CW = 1290, CH = 2796, H = 'art26/home/';

export class Home extends Screen {
  constructor(root, App) {
    super(root, App);
    this.tab = 'home';
    root.style.background = '#3a8fd8';
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer';
    st.style.cssText += `;width:${CW}px;height:${CH}px`;
    // environment: drawn into a screen-sized canvas (decoded copy dropped at once)
    const bg = (this.bg = document.createElement('canvas'));
    bg.style.cssText = `position:absolute;left:0;top:0;width:${CW}px;height:${CH}px`;
    st.appendChild(bg);
    // cast: one static RGBA group, contain-fitted into its placement rect (5,1050,1280,1120), top-aligned as in the proof
    const cw = 1280, chh = (1003 * cw) / 1255;
    this.cast = el(H + 'home_cast_static.png', `left:5px;top:1050px;width:${cw}px;height:${chh}px`);
    st.appendChild(this.cast);
    // premium logo and Play, contain-fitted into their placement rects
    const fit = (r, bx) => { const k = Math.min(bx[2] / r[2], bx[3] / r[3]), w2 = r[2] * k, h2 = r[3] * k; return [bx[0] + (bx[2] - w2) / 2, bx[1] + (bx[3] - h2) / 2, w2, h2]; };
    st.appendChild(crop(H + 'Good_Boy_Bobo_Premium_Logo.png', [16, 16, 1725, 863], [1757, 895], fit([0, 0, 1725, 863], [165, 457, 960, 500])));
    const play = crop(H + 'Good_Boy_Bobo_Premium_Play_Button.png', [16, 16, 2072, 695], [2104, 727], fit([0, 0, 2072, 695], [197, 2080, 896, 320]));
    play.style.transition = 'transform .08s'; play.style.transformOrigin = '50% 50%';
    st.appendChild(play);
    // Daily Gift entry: normal or ready sprite (never both) at the approved spot
    const gift = (this.gift = document.createElement('div'));
    gift.style.cssText = 'position:absolute;left:1080px;top:450px;width:185px;height:185px;transition:transform .08s;transform-origin:50% 50%';
    this.giftNormal = el(H + 'Daily_Gift_Button.png', 'left:0;top:0;width:185px;height:185px');
    this.giftReady = el(H + 'Daily_Gift_Button_Ready.png', 'left:0;top:0;width:185px;height:185px');
    gift.append(this.giftNormal, this.giftReady);
    st.appendChild(gift);
    root.appendChild(st);
    const hit = (r, label, press, fn) => {
      const b = document.createElement('button');
      b.className = 'hit'; b.setAttribute('aria-label', label);
      b.style.cssText = `position:absolute;left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px;pointer-events:auto`;
      this.listen(b, 'pointerdown', () => { press.style.transform = 'scale(.94)'; Audio.tap(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(b, e, () => (press.style.transform = '')));
      this.listen(b, 'click', fn);
      st.appendChild(b);
      return b;
    };
    hit([197, 2080, 896, 320], 'Play', play, () => { emit('home.play'); this.App.go('level', Save.nextLevel()); });
    this.giftHit = hit([1070, 440, 205, 205], 'Daily Gift', gift, () => openDaily(this.App));
    this.listen(window, 'gbb-daily', () => this.giftSprite());
    this.ready = Promise.resolve();
  }
  giftSprite() {
    const ready = giftState().ready;
    this.giftReady.style.visibility = ready ? 'visible' : 'hidden';
    this.giftNormal.style.visibility = ready ? 'hidden' : 'visible';
    this.giftHit.setAttribute('aria-label', ready ? 'Daily Gift ready' : 'Daily Gift');
  }
  layout() {
    const f = Bars.fitFull(291, 2480);
    this.stage.style.transform = `translate(${f.ox}px,${f.oy}px) scale(${f.s})`;
    this.k = f.s;
    if (this.attached) this.paintBg(); else freeCanvas(this.bg); // size changed while away: redraw on return
  }
  paintBg() { this._paint = this.ready = paintTo(this.bg, H + 'Home_01_Background.webp', CW, CH, 'cover', this.k || 0.3).catch((e) => log('home bg', e && e.message)); }
  onDestroy() { freeCanvas(this.bg); }
  show() {
    if (!this.bg.width) this.paintBg();
    this.giftSprite();
    Audio.theme();
    emit('home.show');
    // Daily Gift: opens by itself on Home once the start-up screen has gone, if today's gift is waiting
    const gift = () => this.after(700, () => { if (this.attached && !this.root.hidden && this.App.lastShow && this.App.lastShow.name === 'home') maybeDaily(this.App); });
    if (this.App.booted) gift(); else (this.App._onBoot ||= []).push(gift);
    this.after(8000, () => emit('home.idle'));
  }
  hide() { emit('home.hide'); }
}
