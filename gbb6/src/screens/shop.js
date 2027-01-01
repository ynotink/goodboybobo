// Shop (Premium UI, Dec 31): the approved native Shop art on the 1290 x 2796 proof canvas. Each card is the fixed-art
// card with its blank purchase surface; the price is drawn live with the painted lettering over the measured price box,
// and the whole button region buys through the unchanged purchase contract (window.GBBStore).
import { Screen, el, paintTo, freeCanvas } from '../screen.js';
import { crop, paint } from '../glyphs.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { log } from '../diag.js';
const S = 'art26/shop/';
// card -> existing real App Store product (no new SKUs). NOTE: the painted card contents differ from these products
// (see the release report); prices shown are always the store's live price.
const CARDS = [
  { id: 'gbb.bundle.starter', name: 'Starter Pack', art: S + 'starter_pack_card_price_blank.png', size: [815, 452], rect: [41, 756, 1205, 671], price: [887.46, 1242.24, 243.96, 97.98], btn: [529, 310, 252, 104] }, // Option C card (Dec 31)
  { id: 'gbb.bones.600', name: '600 bones', art: S + 'bones_600_card_price_blank.png', size: [384, 484], rect: [67, 1624, 567, 727], price: [220.56, 2170.75, 273.16, 100.64], btn: [26, 345, 331, 114] },
  { id: 'gbb.bones.1300', name: '1,300 bones', art: S + 'bones_1300_card_price_blank.png', size: [382, 484], rect: [652, 1624, 567, 727], price: [809.34, 2172.25, 268.66, 99.14], btn: [28, 346, 330, 113] },
];
export class Shop extends Screen {
  constructor(root, App) {
    super(root, App);
    this.tab = 'shop';
    root.style.background = '#5a3a22';
    this.bg = document.createElement('canvas');
    this.bg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    root.appendChild(this.bg);
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer'; st.style.cssText += ';width:1290px;height:2796px';
    root.appendChild(st);
    st.appendChild(crop(S + 'shop_title.png', [16, 16, 1641, 754], [1673, 786], [189, 304, 912, 419]));
    st.appendChild(el(S + 'more_offers_divider.png', 'left:104px;top:1455px;width:1082px;height:135px'));
    this.cards = CARDS.map((c) => {
      const [x, y, w, h] = c.rect, k = w / c.size[0];
      const card = document.createElement('div');
      card.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transition:filter .1s`;
      card.appendChild(el(c.art, `left:0;top:0;width:${w}px;height:${h}px`));
      const pr = document.createElement('div');
      pr.style.cssText = `position:absolute;left:${c.price[0] - x}px;top:${c.price[1] - y}px;width:${c.price[2]}px;height:${c.price[3]}px`;
      card.appendChild(pr);
      st.appendChild(card);
      // the whole purchase button is the touch target (at least the button's own painted area)
      const [bx, by, bw, bh] = c.btn.map((v) => v * k);
      const b = document.createElement('button');
      b.className = 'hit';
      b.style.cssText = `position:absolute;left:${x + bx}px;top:${y + by}px;width:${bw}px;height:${bh}px;pointer-events:auto`;
      this.listen(b, 'pointerdown', () => { Audio.tap(); card.style.filter = 'brightness(.92)'; });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(b, e, () => { if (!card.classList.contains('busy')) card.style.filter = ''; }));
      this.listen(b, 'click', () => this.buy(c, card));
      st.appendChild(b);
      return { c, card, pr, b };
    });
    this.ready = Promise.resolve();
  }
  layout() {
    const f = Bars.fitPage();
    this.stage.style.transform = `translate(${f.ox}px,${f.oy}px) scale(${f.s})`;
    this.f = f;
    if (this.attached) this.paintBg(); else freeCanvas(this.bg); // size changed while away: redraw on return
  }
  paintBg() { const g = Bars.geo; this._paint = paintTo(this.bg, S + 'shop_background.png', g.W, g.H, 'cover').catch((e) => log('shop bg', e && e.message)); }
  prices() {
    const P = window.GBBStore;
    for (const x of this.cards) {
      const p = P && P.byId(x.c.id), txt = (p && p.price) || '';
      x.b.setAttribute('aria-label', 'Buy ' + x.c.name + (txt ? ' for ' + txt : ''));
      // painted lettering for $d.dd prices; any other currency format falls back to plain text in the same box
      if (!paint(x.pr, txt, 'white', x.c.price[2], x.c.price[3], 0.66, 0.02)) { x.pr.textContent = txt; x.pr.style.cssText += ';display:flex;align-items:center;justify-content:center;font:900 52px BoboBubble,system-ui;color:#fff;text-shadow:0 3px 0 #0c5a12'; }
    }
  }
  show() {
    Audio.theme();
    if (!this.bg.width) this.paintBg();
    this.prices();
    if (window.GBBStore) { this._prevChange = GBBStore.onChange; GBBStore.onChange = () => { this.prices(); this._prevChange && this._prevChange(); }; }
  }
  hide() { if (window.GBBStore && GBBStore.onChange) GBBStore.onChange = this._prevChange || null; }
  // the drawn canvas is kept while this screen is the one before the current (instant return); freed when destroyed
  onDestroy() { freeCanvas(this.bg); }
  buy(c, card) {
    const P = window.GBBStore;
    if (!P || P.busy) return;
    card.classList.add('busy'); card.style.filter = 'brightness(.85)';
    P.buy(c.id, (ok, p, msg) => {
      card.classList.remove('busy'); card.style.filter = '';
      if (ok) { Audio.play('purchase_confirm'); this.App.toast('Thank you! Your items were added.'); Bars.hud(); }
      else if (msg) this.App.toast(msg);
    });
    // buy() ignores repeat taps while a purchase is open; if it refused to start, clear the pressed look
    if (!P.busy) { card.classList.remove('busy'); card.style.filter = ''; }
  }
}
