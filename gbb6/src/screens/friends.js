// Friends (simplified, owner-approved Dec 31): clubhouse background, title, Paw Crest group portrait and Invite Friends.
// Invite uses the phone's own share sheet with the real App Store listing; no fake friends, no inactive social controls.
import { Screen, el, paintTo, freeCanvas } from '../screen.js';
import { crop } from '../glyphs.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { log } from '../diag.js';
import { emit } from '../events.js';
const F = 'art26/friends/', STORE_URL = 'https://apps.apple.com/us/app/good-boy-bobo/id6838098391';
export class Friends extends Screen {
  constructor(root, App) {
    super(root, App);
    this.tab = 'friends';
    root.style.background = '#3c7fc0';
    this.bg = document.createElement('canvas');
    this.bg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    root.appendChild(this.bg);
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer'; st.style.cssText += ';width:1290px;height:2796px';
    root.appendChild(st);
    st.appendChild(crop(F + 'GBB_Friends_Title_Approved.png', [17, 18, 1784, 736], [1834, 788], [232, 303, 825, 345]));
    st.appendChild(el(F + 'GBB_Friends_Paw_Crest_Assembled_Approved.png', 'left:85px;top:666px;width:1120px;height:1260px'));
    const btn = el(F + 'GBB_Friends_Invite_Friends_Button_Approved.png', 'left:125px;top:1960px;width:1040px;height:317px;transform-origin:50% 50%;transition:transform .08s');
    st.appendChild(btn);
    const hit = document.createElement('button');
    hit.className = 'hit'; hit.setAttribute('aria-label', 'Invite Friends');
    hit.style.cssText = 'position:absolute;left:125px;top:1960px;width:1040px;height:317px;pointer-events:auto';
    this.listen(hit, 'pointerdown', () => { Audio.tap(); btn.style.transform = 'scale(.96)'; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(hit, e, () => (btn.style.transform = '')));
    this.listen(hit, 'click', () => this.invite());
    st.appendChild(hit);
    this.ready = Promise.resolve();
  }
  layout() {
    const f = Bars.fitPage();
    this.stage.style.transform = `translate(${f.ox}px,${f.oy}px) scale(${f.s})`;
    if (this.attached) this.paintBg(); else freeCanvas(this.bg); // size changed while away: redraw on return
  }
  paintBg() { const g = Bars.geo; this._paint = paintTo(this.bg, F + 'GBB_Friends_Clubhouse_Clean_Background_Approved.png', g.W, g.H, 'cover').catch((e) => log('friends bg', e && e.message)); }
  show() { Audio.theme(); if (!this.bg.width) this.paintBg(); }
  // the drawn canvas is kept while this screen is the one before the current (instant return); freed when destroyed
  onDestroy() { freeCanvas(this.bg); }
  async invite() {
    emit('friends.invite');
    const data = { title: 'Good Boy Bobo', text: 'Come play Good Boy Bobo with me!', url: STORE_URL };
    try { const w = window.webkit; if (w && w.messageHandlers && w.messageHandlers.share) { w.messageHandlers.share.postMessage(data); log('invite shared (native)'); return; } } catch (e) {}
    try {
      if (navigator.share) { await navigator.share(data); log('invite shared'); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; log('share failed', e && e.name); }
    try { await navigator.clipboard.writeText(STORE_URL); this.App.toast('Link copied! Send it to a friend.'); log('invite copied'); }
    catch (e) { this.App.toast(STORE_URL); }
  }
}
