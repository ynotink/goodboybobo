// Shop (full catalog restored, Dec 31). The approved first page (Starter Pack, 600 and 1,300 bones) stays exactly where it
// was; below it the page scrolls into ChatGPT's catalog sections: Deals, Bundles, Bone Packs, Boosters (bought with
// bones) and Restore Purchases. Every card is fixed art with blank label and price areas: names and contents come from
// the store catalog (window.GBBStore, unchanged), prices are the App Store's live prices drawn in the painted digits,
// and deal timers are live. The background stays put while the cards scroll; cards below the first screen load their
// pictures only as they come near view.
import { Screen, paintTo, freeCanvas } from '../screen.js';
import { crop, paint } from '../glyphs.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { log } from '../diag.js';
import { A } from '../assets.js';
import { pic, slice3, words, hit, fitAll, NAVY } from '../ui.js';

const S = 'art26/shop/', K = S + 'catalog/';
const TOP = 291, CONTENT_H = 9996;
// first page (unchanged placements)
const PREMIUM = S + 'premium_shop/';
const FIRST = [
  { id: 'gbb.bundle.starter', name: 'Starter Pack', art: PREMIUM + 'starter_pack_price_blank.png', rect: [41, 756, 1205, 671], price: [829, 1195, 340, 128], btn: [804, 1185, 397, 151] },
  { id: 'gbb.bones.600', name: '600 bones', art: PREMIUM + 'bones_600_price_blank.png', rect: [67, 1624, 567, 727], price: [149.76, 2163.83, 400, 128], btn: [105.39, 2142.21, 488.74, 171.24] },
  { id: 'gbb.bones.1300', name: '1,300 bones', art: PREMIUM + 'bones_1300_price_blank.png', rect: [652, 1624, 567, 727], price: [738.47, 2164.58, 400, 128], btn: [693.56, 2143.71, 489.82, 169.73] },
];
// catalog sections (ChatGPT placement.json, content coordinates on the same Shop canvas)
const WIDE = { size: [815, 452], heading: [344, 35, 447, 100], desc: [351, 140, 431, 157], price: [545, 320, 220, 79], badge: [36, 347, 283, 82] };
const TALL = { size: [384, 484], heading: [17, 286, 350, 66], price: [39, 367, 306, 87] };
const SECTIONS = [
  ['Deals', 2412, [['gbb.deal.weekly', 'weekly_deal', [41, 2577]], ['gbb.deal.daily', 'daily_deal', [41, 3284]]]],
  ['Bundles', 4009, [['gbb.bundle.goodboy', 'good_boy_bundle', [41, 4174]], ['gbb.bundle.bestfriend', 'best_friend_bundle', [41, 4881]], ['gbb.bundle.topdog', 'top_dog_bundle', [41, 5588]]]],
  ['Bone Packs', 6313, [['gbb.bones.100', 'bones_100', [67, 6478]], ['gbb.bones.330', 'bones_330', [652, 6478]], ['gbb.bones.2800', 'bones_2800', [67, 7245]], ['gbb.bones.7500', 'bones_7500', [652, 7245]]]],
  ['Boosters', 8012, [[0, 'booster_paw_tap', [67, 8177]], [1, 'booster_free_swap', [652, 8177]], [2, 'booster_bomb', [67, 8944]], [3, 'booster_shuffle', [652, 8944]]]],
];
const BOOST_NAMES = ['Paw Tap', 'Free Swap', 'Bomb', 'Shuffle'];
const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const dur = (ms) => { const h = ms / 3600e3; return h >= 1 ? h + ' hr' : Math.round(ms / 60e3) + ' min'; };
const contents = (p) => [p.bones && num(p.bones) + ' bones', p.boost && p.boost + ' of each booster', p.hearts && dur(p.hearts) + ' unlimited lives'].filter(Boolean);

export class Shop extends Screen {
  constructor(root, App) {
    super(root, App);
    this.tab = 'shop';
    root.style.background = '#8a6a48';
    this.bg = document.createElement('canvas');
    this.bg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    root.appendChild(this.bg);
    // scrolling area between the top bar and the tab bar; the stage keeps the approved 1290-wide canvas
    const sc = (this.sc = document.createElement('div'));
    sc.className = 'shop-scroll';
    sc.style.cssText = 'position:absolute;left:0;width:100%;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y';
    const sizer = (this.sizer = document.createElement('div'));
    sizer.style.cssText = 'position:relative;width:100%;overflow:hidden';
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer'; st.style.cssText += `;width:1290px;height:${CONTENT_H}px;transform-origin:0 0`;
    sizer.appendChild(st); sc.appendChild(sizer); root.appendChild(sc);

    st.appendChild(crop(S + 'shop_title.png', [16, 16, 1641, 754], [1673, 786], [189, 304, 912, 419]));
    const offers = pic(PREMIUM + 'more_offers.png', [262, 1449, 766, 151]);
    offers.style.filter = 'drop-shadow(0px 5px 7px #43280c55)';
    offers.setAttribute('role', 'img'); offers.alt = 'More Offers';
    st.appendChild(offers);
    this.items = [];
    // first page: approved premium cards; all prices remain live
    for (const c of FIRST) {
      const [x, y, w, h] = c.rect;
      const card = document.createElement('div');
      card.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transition:filter .1s`;
      const art = pic(c.art, [0, 0, w, h]);
      art.style.filter = 'drop-shadow(0px 9px 14px #06192964)';
      card.appendChild(art);
      const pr = document.createElement('div');
      pr.style.cssText = `position:absolute;left:${c.price[0] - x}px;top:${c.price[1] - y}px;width:${c.price[2]}px;height:${c.price[3]}px;pointer-events:none`;
      card.appendChild(pr); st.appendChild(card);
      const b = hit(c.btn, 'Buy ' + c.name, () => this.buy(c.id, card, c.name), card);
      st.appendChild(b);
      this.items.push({ id: c.id, name: c.name, card, pr, prBox: [c.price[2], c.price[3]], b, firstPremium: true });
    }
    // catalog
    this.lazy = [];
    for (const [title, hy, cards] of SECTIONS) {
      const head = slice3(K + 'section_header_blank.png', [2255, 581], 300, 300, [195, hy, 900, 124], true);
      st.appendChild(head); this.lazy.push(head);
      st.appendChild(words(title, [245, hy + 10, 800, 100], { color: '#fff', edge: NAVY, size: 0.72 }));
      for (const [id, art, [x, y]] of cards) this.catalogCard(id, art, x, y, title === 'Boosters');
    }
    // Restore Purchases
    const rr = [295, 9741, 700, 210], rg = document.createElement('div');
    rg.style.cssText = `position:absolute;left:${rr[0]}px;top:${rr[1]}px;width:${rr[2]}px;height:${rr[3]}px;transition:transform .08s`;
    const rs = slice3(K + 'restore_purchases_button_blank.png', [600, 260], 125, 125, [0, 0, 700, 210], true); rg.appendChild(rs); this.lazy.push(rs);
    rg.appendChild(words('Restore Purchases', [40, 35, 620, 130], { color: '#fff', edge: NAVY, size: 0.5 }));
    st.appendChild(rg); st.appendChild(hit(rr, 'Restore Purchases', () => this.restore(), rg));
    this.ready = Promise.resolve();
  }
  catalogCard(id, art, x, y, booster) {
    const L = booster || /^gbb\.bones/.test(id) ? TALL : WIDE, w = L === WIDE ? 1205 : 567, h = L === WIDE ? 671 : 727, k = w / L.size[0];
    const r = (b) => [b[0] * k, b[1] * k, b[2] * k, b[3] * k];
    const card = document.createElement('div');
    card.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transition:filter .1s`;
    const im = pic(K + art + '_card_price_blank.png', [0, 0, w, h], true); card.appendChild(im); this.lazy.push(im);
    const p = booster ? null : window.GBBStore && GBBStore.byId(id);
    const name = booster ? BOOST_NAMES[id] : p ? p.name || num(p.bones) + ' bones' : id;
    const two = L === WIDE && / Bundle$/.test(name); // bundle names on two lines like the approved proof (Good Boy / Bundle)
    card.appendChild(words(two ? name.replace(/ Bundle$/, '\nBundle') : name, r(L.heading), { size: two ? 0.78 : L === WIDE ? 0.6 : 0.62, lines: two ? 2 : 1 }));
    if (L === WIDE && p) card.appendChild(words(contents(p).join('\n'), r(L.desc), { size: 0.66, lines: 3 }));
    const pr = document.createElement('div'); const pb = r(L.price);
    pr.style.cssText = `position:absolute;left:${pb[0] + pb[2] * 0.06}px;top:${pb[1] + pb[3] * 0.1}px;width:${pb[2] * 0.88}px;height:${pb[3] * 0.8}px;pointer-events:none`;
    card.appendChild(pr);
    let badge = null;
    if (p && (p.kind === 'daily' || p.kind === 'weekly')) {
      const bb = r(L.badge), bd = slice3(K + 'countdown_badge.png', [520, 200], 205, 80, bb, true); card.appendChild(bd); this.lazy.push(bd);
      badge = document.createElement('div'); place0(badge, [bb[0] + bb[2] * 0.29, bb[1] + bb[3] * 0.14, bb[2] * 0.66, bb[3] * 0.72]); card.appendChild(badge);
    }
    this.stage.appendChild(card);
    const b = hit(pb.map((v, i) => v + (i === 0 ? x : i === 1 ? y : 0)), booster ? 'Buy ' + name : 'Buy ' + name, () => (booster ? this.buyBooster(id, card) : this.buy(id, card, name)), card);
    this.stage.appendChild(b);
    this.items.push({ id, name, card, pr, prBox: [pb[2] * 0.88, pb[3] * 0.8], b, badge, booster, kind: p && p.kind });
  }
  layout() {
    const g = Bars.geo, s = g.W / 1290;
    this.s = s;
    Object.assign(this.sc.style, { top: g.barBottom + 'px', height: Math.max(0, g.tabTop - g.barBottom) + 'px' });
    this.sizer.style.height = (CONTENT_H - TOP + 40) * s + 'px';
    this.stage.style.transform = `translate(0px,${-TOP * s}px) scale(${s})`;
    if (this.attached) this.paintBg(); else freeCanvas(this.bg);
    this.watch();
  }
  // catalog pictures get their source as they come within about one screen of view (and keep it afterwards)
  watch() {
    if (this.io) this.io.disconnect();
    const load = (e) => { if (e.dataset.lazy) { e.src = e.dataset.lazy; delete e.dataset.lazy; } if (e.dataset.lazyBg) { e.style.borderImageSource = e.dataset.lazyBg; delete e.dataset.lazyBg; } };
    if (!('IntersectionObserver' in window)) { this.lazy.forEach(load); return; }
    this.io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { load(en.target); this.io.unobserve(en.target); } }), { root: this.sc, rootMargin: '0px 0px 110% 0px' });
    this.lazy.forEach((e) => (e.dataset.lazy || e.dataset.lazyBg) && this.io.observe(e));
  }
  paintBg() { const g = Bars.geo; this._paint = paintTo(this.bg, S + 'shop_background.png', g.W, g.H, 'cover').catch((e) => log('shop bg', e && e.message)); }
  prices() {
    const P = window.GBBStore, E = window.Eco;
    for (const x of this.items) {
      let txt = '', lbl = '';
      if (x.booster != null && x.booster !== false && typeof x.id === 'number') {
        const cost = E ? E.PRICE.boost[x.id] : [120, 150, 200, 130][x.id];
        txt = String(cost); lbl = 'Buy 1 ' + x.name + ' for ' + cost + ' bones';
        if (x._k !== txt) { x._k = txt; boneLabel(x.pr, cost, x.prBox); }
        x.b.setAttribute('aria-label', lbl); continue;
      }
      const p = P && P.byId(x.id);
      const bought = p && P.bought(p.id), left = p && (p.kind === 'daily' ? P.dailyLeft() : p.kind === 'weekly' ? P.weeklyLeft() : 0);
      txt = bought ? (p.kind === 'daily' ? 'New in ' : 'Back in ') + P.fmt(left) : (p && p.price) || '';
      x.b.setAttribute('aria-label', bought ? x.name + ': ' + txt : 'Buy ' + x.name + (txt ? ' for ' + txt : ''));
      if (x.badge) { const bt = bought ? 'Bought' : 'Ends in ' + P.fmt(left); if (x._b !== bt) { x._b = bt; x.badge.replaceChildren(words(bt, [0, 0, parseFloat(x.badge.style.width), parseFloat(x.badge.style.height)], { color: '#fff', size: 0.62 })); fitAll(x.badge); } }
      x.card.style.filter = bought ? 'saturate(.6)' : '';
      if (x._k === txt) continue;
      x._k = txt;
      const [w, h] = x.prBox;
      // The owner-approved first-screen proof uses local BoboBubble cream/navy price lettering.
      // Keep the live localized string; do not install a global font or paint sample prices.
      if (x.firstPremium) {
        x.pr.replaceChildren(words(txt, [0, 0, w, h], { color: '#fff2cf', edge: '#102449', size: 0.72 }));
        fitAll(x.pr);
        continue;
      }
      // painted lettering for $d.dd prices; other currencies and timers in the same lettering as live words
      if (bought || !paint(x.pr, txt, 'white', w, h, 0.66, 0.02)) { x.pr.replaceChildren(words(txt, [0, 0, w, h], { color: '#fff', edge: '#0c5a12', size: 0.62 })); fitAll(x.pr); }
    }
  }
  show() {
    Audio.theme();
    if (!this.bg.width) this.paintBg();
    this.prices();
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => fitAll(this.stage));
    if (window.GBBStore) { this._prevChange = GBBStore.onChange; GBBStore.onChange = () => { this.prices(); this._prevChange && this._prevChange(); }; }
    this.every(30000, () => this.prices()); // deal timers
  }
  hide() { if (window.GBBStore && GBBStore.onChange) GBBStore.onChange = this._prevChange || null; }
  onDestroy() { freeCanvas(this.bg); if (this.io) this.io.disconnect(); }
  // scroll to the catalog (the top bar's + on bones opens the Shop; a second tap while here shows the bone packs)
  toBones() { this.sc.scrollTo({ top: (6313 - TOP - 40) * this.s, behavior: 'smooth' }); }
  buy(id, card, name) {
    const P = window.GBBStore;
    if (!P || P.busy) return;
    if (P.bought(id)) { const p = P.byId(id); this.App.toast((p.kind === 'daily' ? 'A new Daily Deal in ' : 'The Weekly Deal is back in ') + P.fmt(p.kind === 'daily' ? P.dailyLeft() : P.weeklyLeft())); return; }
    card.classList.add('busy'); card.style.filter = 'brightness(.85)';
    P.buy(id, (ok, p, msg) => {
      card.classList.remove('busy'); card.style.filter = '';
      if (ok) { Audio.play('purchase_confirm'); this.App.toast('Thank you! Your items were added.'); Bars.hud(); this.prices(); }
      else if (msg) this.App.toast(msg);
    });
    if (!P.busy) { card.classList.remove('busy'); card.style.filter = ''; }
  }
  buyBooster(k, card) {
    const E = window.Eco; if (!E) return;
    const cost = E.PRICE.boost[k];
    if (!E.spend(cost)) { this.App.toast('You need ' + (cost - E.bones()) + ' more bones for a ' + BOOST_NAMES[k] + '.'); return; }
    E.addBoost(k, 1);
    Audio.play('purchase_confirm'); Bars.hud();
    card.style.filter = 'brightness(1.12)'; this.after(160, () => (card.style.filter = ''));
    this.App.toast('+1 ' + BOOST_NAMES[k] + '! You have ' + E.boosts()[k] + '.');
    log('shop booster', k, '-' + cost);
  }
  restore() {
    const P = window.GBBStore;
    if (!P) return;
    if (!P.native()) { this.App.toast('Restore Purchases works in the App Store version.'); return; }
    P.restore();
    this.App.toast('Checking your purchases…');
  }
}
function place0(e, [x, y, w, h]) { e.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;pointer-events:none`; }
// bone icon + painted digits on the green button (boosters are bought with bones)
function boneLabel(box, cost, [w, h]) {
  box.replaceChildren();
  const ih = h * 0.78, iw = (ih * 285) / 224, gap = w * 0.04, dw = Math.min(w - iw - gap, h * 1.55);
  const tot = iw + gap + dw, x0 = (w - tot) / 2;
  box.appendChild(crop('art26/shared/top_hud/bone_icon.png', [16, 16, 285, 224], [317, 256], [x0, (h - ih) / 2, iw, ih]));
  const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${x0 + iw + gap}px;top:0;width:${dw}px;height:${h}px`;
  paint(d, String(cost), 'white', dw, h, 0.78, 0.02); box.appendChild(d);
}
