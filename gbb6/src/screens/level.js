// Gameplay screen: approved V5 layout (852 x 1847 design units, shown 390 wide) with the canvas board.
import { el, A, img } from '../assets.js';
import { crop, paint } from '../glyphs.js';
import { Audio, CH_MUSIC } from '../audio.js';
import { Save } from '../save.js';
import { log } from '../diag.js';
import { Game } from '../game/rules.js';
import { BoardView, TOK } from '../game/board.js';
import { Cards } from '../cards.js';
const KA = 390 / 852, RA = (r) => r.map((v) => v * KA), DH0 = 845;
const G2 = 'bovo11/rd/phone2/game/', GB = 'bovo11/rd/game/gb2/';
const BOOST = [['paw_tap', -5, [50, 40, 1100, 1120]], ['free_swap', 3, [56, 40, 1088, 1120]], ['bomb', -5, [49, 40, 1102, 1120]], ['shuffle', 3, [57, 40, 1085, 1120]]];
const BOOST_X = [28, 228, 428, 628], BOOST_Y = 1548;
const goalArt = (g) => 'a/v5/' + (g.img ? g.img : g.k === 'piece' ? TOK[g.t] : g.k === 'cushion' ? 'pilot_cushion_full' : g.k === 'mud' ? 'pilot_mud_floor_full' : g.k === 'crate' ? 'crate_intact' : g.k === 'ice' ? 'ice_overlay_intact' : g.k === 'dirt' ? 'treat_blocker' : g.k === 'tied' ? 'leash_tangled' : g.k === 'obj' ? (g.tok === 'buried_ball' ? 'buried_ball_revealed' : 'toy_chest_open') : 'red_ball') + '.webp';
let LEVELS = null;
export function levels() { return (LEVELS ||= fetch(new URL('../../data/levels.json', import.meta.url)).then((r) => r.json())); }

export class Level {
  static warm() { levels(); ['bovo11/rd/pop3/01_Ready.webp', G2 + 'arch_backyard.webp', G2 + 'Rambo_Happy.webp', G2 + 'goals.webp'].forEach((p) => img(p).catch(() => {})); }
  constructor(root, App) {
    this.App = App; this.bars = false; this.root = root;
    root.style.background = '#1d5fae';
    this.bg = el('a/bg15/Backyard_Turquoise.webp', 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover');
    root.appendChild(this.bg);
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer'; st.style.width = '390px';
    root.appendChild(st);
    // header: arch, Rambo, goals panel, moves panel, pause
    st.appendChild(el(G2 + 'arch_backyard.webp', 'left:0;top:0;width:390px;height:325.46px'));
    this.rambo = crop(G2 + 'Rambo_Happy.webp', [26, 32, 982, 1495], [1024, 1536], RA([252.009, 181.358, 324.312, 493.722]));
    st.appendChild(this.rambo);
    st.appendChild(crop(G2 + 'goals.webp', [0, 0, 604, 742], [604, 742], RA([20, 341, 205, 252])));
    this.goalsEl = document.createElement('div'); this.goalsEl.style.cssText = 'position:absolute;inset:0';
    st.appendChild(this.goalsEl);
    const MB = [626, 330, 214, 208], ar = 1303 / 1207;
    let pw = MB[2], ph = pw / ar; if (ph > MB[3]) { ph = MB[3]; pw = ph * ar; }
    const pxx = MB[0] + (MB[2] - pw) / 2, pyy = MB[1] + (MB[3] - ph) / 2, P = RA([pxx, pyy, pw, ph]);
    st.appendChild(el(G2 + 'moves_panel_bolt_free.webp', `left:${P[0]}px;top:${P[1]}px;width:${P[2]}px;height:${P[3]}px`));
    const cw = pw * 0.7, chh = ph * 0.46;
    this.MV = RA([pxx + pw / 2 - cw / 2, pyy + ph * 0.37 - chh / 2, cw, chh]);
    this.movesEl = document.createElement('div'); this.movesEl.style.cssText = `position:absolute;left:${this.MV[0]}px;top:${this.MV[1]}px;width:${this.MV[2]}px;height:${this.MV[3]}px`;
    st.appendChild(this.movesEl);
    const wa = 619 / 177; let ww = pw * 0.64, wh = ww / wa; if (wh > ph * 0.19) { wh = ph * 0.19; ww = wh * wa; }
    st.appendChild(crop(GB + 'shared/word_MOVES.webp', [14, 15, 619, 177], [647, 206], RA([pxx + pw / 2 - ww / 2, pyy + ph * 0.77 - wh / 2, ww, wh])));
    const PZ = RA([682, 543, 111, 111]), pz = crop(G2 + '05_Gameplay_Pause_Button.webp', [42, 45, 1117, 1112], [1200, 1200], PZ);
    st.appendChild(pz);
    this.hitBtn(PZ, 'Pause', () => this.pause());
    // boosters
    this.boostEls = BOOST.map(([sym, rot, r], k) => {
      const R = RA([BOOST_X[k], BOOST_Y, 185, 188]), w = R[2], h = R[3];
      const d = document.createElement('div');
      d.style.cssText = `position:absolute;left:${R[0]}px;top:${R[1]}px;width:${w}px;height:${h}px;transition:transform .12s,filter .12s`;
      const layer = (src, rr) => { const x = crop(src, r, [1200, 1200], [0, 0, w, h]); if (rr) x.firstChild.style.transform = `rotate(${rr}deg)`, (x.firstChild.style.transformOrigin = `${(600 * w) / r[2]}px ${(600 * h) / r[3]}px`); return x; };
      d.append(layer(G2 + 'booster_base_adaptive.webp', rot), layer(G2 + 'booster_symbol_' + sym + '.webp'), layer(G2 + 'booster_count_badge.webp'));
      const nw = (0.72 * 274 * w) / r[2], nh = (0.72 * 268 * h) / r[3] / 0.9, cx = ((960 - r[0]) * w) / r[2], cy = ((907 - r[1]) * h) / r[3];
      d._n = document.createElement('div'); d._n.style.cssText = `position:absolute;left:${cx - nw / 2}px;top:${cy - nh / 2}px;width:${nw}px;height:${nh}px`; d._nw = nw; d._nh = nh;
      d.appendChild(d._n);
      st.appendChild(d);
      this.hitBtn(R, ['Paw Tap', 'Free Swap', 'Bomb', 'Shuffle'][k], () => this.booster(k));
      return d;
    });
    // board canvas sits outside the scaled stage so it draws at full device resolution
    this.cv = document.createElement('canvas');
    this.cv.style.cssText = 'position:absolute;touch-action:none;z-index:5';
    root.appendChild(this.cv);
    this.view = new BoardView(this.cv, { sound: (id, o) => Audio.play(id, o), goal: () => this.drawGoals(true), moves: () => this.drawMoves(), combo: (n) => n >= 5 && Audio.play('rambo_double', { gap: 12000 }), noMoves: () => {} });
    this.over = document.createElement('div');
    this.over.className = 'layer'; this.over.style.cssText += ';width:390px;z-index:10';
    root.appendChild(this.over);
    this.cards = new Cards(this.over);
    this.rambo.style.transition = 'opacity .18s';
    this.cards.onRambo = (hide) => (this.rambo.style.opacity = hide ? 0 : 1);
    this.input();
  }
  hitBtn(R, label, fn) {
    const b = document.createElement('button');
    b.className = 'hit'; b.setAttribute('aria-label', label);
    b.style.cssText = `position:absolute;left:${R[0]}px;top:${R[1]}px;width:${R[2]}px;height:${R[3]}px;pointer-events:auto;z-index:6`;
    b.addEventListener('pointerdown', () => Audio.tap());
    b.addEventListener('click', fn);
    this.stage.appendChild(b);
  }
  layout(G) {
    const W = G.W, H = G.H;
    // fit 390 wide; on short phones fit the height instead and centre
    let k = W / 390;
    if (H / k < DH0) k = H / DH0;
    const DH = H / k, ox = (W - 390 * k) / 2;
    this.k = k; this.DH = DH;
    this.stage.style.height = DH + 'px';
    this.stage.style.transform = this.over.style.transform = `translate(${ox}px,0) scale(${k})`;
    this.over.style.height = DH + 'px';
    // boosters and board share the extra height
    const extra = DH - DH0;
    this.boostEls.forEach((d) => (d.style.translate = `0 ${extra}px`));
    this.stage.querySelectorAll('button.hit').forEach((b) => { if (/Paw|Swap|Bomb|Shuffle/.test(b.getAttribute('aria-label'))) b.style.translate = `0 ${extra}px`; });
    const IN = RA([25, 722, 802, 763]), side = Math.min(IN[2], IN[3]);
    const R = this.game ? this.game.R : 8, bh = (side * R) / 8;
    const bx = IN[0] + (IN[2] - side) / 2, by = IN[1] + (IN[3] - bh) / 2 + extra / 2;
    this.board = { x: ox + bx * k, y: by * k, side: side * k };
    this.cv.style.left = this.board.x + 'px'; this.cv.style.top = this.board.y + 'px';
    this.view.layout(this.board.side, devicePixelRatio);
    this.cards.layout(DH);
  }
  // ---------- HUD ----------
  drawMoves() {
    if (!this.game) return;
    const m = Math.max(0, this.game.moves), low = m <= 5;
    paint(this.movesEl, m, low ? 'yellow' : 'white', this.MV[2], this.MV[3]);
  }
  drawGoals(bump) {
    const g = this.game, n = g.goals.length;
    const key = g.goals.map((x) => x.left).join(',');
    if (key === this._gk) return;
    this._gk = key;
    this.goalsEl.innerHTML = '';
    const rows = n >= 3 ? [0.2, 0.5, 0.8] : n === 2 ? [0.35, 0.65] : [0.5];
    g.goals.slice(0, 3).forEach((goal, i) => {
      const y = 341 + 252 * rows[i], big = n <= 2 ? 1.1 : 1, w = 72 * big, h = 68 * big, cw = 205 * 0.44, ch = 60 * big;
      const I = RA([20 + 205 * 0.28 - w / 2, y - h / 2, w, h]), C = RA([20 + 205 * 0.7 - cw / 2, y - ch / 2, cw, ch]);
      this.goalsEl.appendChild(el(goalArt(goal), `left:${I[0]}px;top:${I[1]}px;width:${I[2]}px;height:${I[3]}px;object-fit:contain;filter:drop-shadow(0 1.5px 1.5px rgba(0,20,60,.35))`));
      const c = document.createElement('div');
      c.style.cssText = `position:absolute;left:${C[0]}px;top:${C[1]}px;width:${C[2]}px;height:${C[3]}px`;
      if (goal.left > 0) paint(c, goal.left, 'white', C[2], C[3]);
      else { c.innerHTML = `<div style="position:absolute;left:50%;top:50%;width:24px;height:24px;margin:-12px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8ad146,#3f8a18);border:2px solid #fff;color:#fff;font:900 14px system-ui;display:flex;align-items:center;justify-content:center">✓</div>`; }
      this.goalsEl.appendChild(c);
    });
  }
  drawBoosters() {
    const b = Save.boosts();
    this.boostEls.forEach((d, k) => {
      paint(d._n, b[k] > 0 ? b[k] : '+', 'white', d._nw, d._nh, 0.86);
      const on = this.boosterSel === k;
      d.style.transform = on ? 'translateY(-3px) scale(1.05)' : '';
      d.style.filter = on ? 'drop-shadow(0 0 5px #fff6b0) drop-shadow(0 0 10px rgba(255,214,60,.95))' : '';
    });
  }
  // ---------- flow ----------
  async show(li) {
    this.on = true;
    const L = await levels();
    li = Math.max(0, Math.min(L.length - 1, li | 0));
    this.li = li;
    if (window.Eco && Eco.hearts() <= 0) { await this.noLives(); return; }
    const lv = L[li];
    this.game = new Game(lv, li);
    this._gk = null; this.boosterSel = -1; this.bsel = null; this.busy = true;
    this.bg.src = A('a/bg15/' + (lv.bg || 'Backyard_Turquoise') + '.webp');
    this.layout(this.App.geo);
    await this.view.setLevel(this.game);
    this.drawGoals(); this.drawMoves(); this.drawBoosters();
    Audio.music(CH_MUSIC[Math.floor((lv.ch || 0) / 3) % CH_MUSIC.length]);
    log('level', li + 1, 'ready');
    const r = await this.cards.show('ready', null, (c) => {
      c.num('level', li + 1, 'white', 0.86);
      this.cardGoals(c, (g) => g.n);
      c.num('moves', lv.moves);
    });
    await this.cards.hide();
    if (r === 'map') { this.App.go('home'); return; }
    this.busy = false;
    this.armHint();
  }
  hide() { this.on = false; clearTimeout(this.hintT); }
  // one goal sits in the middle slot, two in the outer slots, three fill all (as on the approved cards)
  cardGoals(c, val) {
    const list = this.game.goals.slice(0, 3), pick = list.length === 1 ? [1] : list.length === 2 ? [0, 2] : [0, 1, 2];
    list.forEach((g, i) => { c.icon(pick[i], goalArt(g)); c.num('goal' + pick[i], val(g), 'white', 0.82); });
  }
  input() {
    let down = null;
    this.cv.addEventListener('pointerdown', (e) => {
      if (this.busy || !this.game || this.game.over) return;
      const cell = this.view.cellFromPoint(e.clientX, e.clientY);
      if (!cell) return;
      try { this.cv.setPointerCapture(e.pointerId); } catch (x) {}
      down = { cell, x: e.clientX, y: e.clientY, moved: false };
      this.stopHint();
    });
    this.cv.addEventListener('pointermove', (e) => {
      if (!down || down.moved || this.boosterSel >= 0) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (Math.hypot(dx, dy) < this.view.cs * 0.35) return;
      down.moved = true;
      const a = down.cell, b = Math.abs(dx) > Math.abs(dy) ? this.game.at(a.r, a.c + Math.sign(dx)) : this.game.at(a.r + Math.sign(dy), a.c);
      if (b) this.run(() => this.game.swap(a, b));
    });
    const up = () => { if (!down) return; const d = down; down = null; if (!d.moved) this.tap(d.cell); };
    this.cv.addEventListener('pointerup', up);
    this.cv.addEventListener('pointercancel', () => (down = null));
  }
  tap(cell) {
    const g = this.game;
    if (this.boosterSel >= 0) return this.useBooster(cell);
    if (!cell.p || cell.b || cell.p.tied) return;
    if (this.sel) {
      const a = this.sel;
      this.sel = null; this.view.select(null);
      if (a === cell) return;
      if (Math.abs(a.r - cell.r) + Math.abs(a.c - cell.c) === 1) return this.run(() => g.swap(a, cell));
    }
    if (cell.p.sp) return this.run(() => g.tapSpecial(cell));
    this.sel = cell; this.view.select(cell);
  }
  async run(fn) {
    if (this.busy) return;
    this.busy = true; this.sel = null; this.view.select(null); this.stopHint();
    const t0 = performance.now();
    const ev = fn();
    await this.view.play(ev);
    this.drawGoals(); this.drawMoves(); this.drawBoosters();
    if (ev.length > 2) log('turn', this.li + 1, ev.length + ' events', Math.round(performance.now() - t0) + 'ms');
    if (this.game.won) return this.win();
    if (this.game.over) return this.outOfMoves();
    if (this.game.moves === 5) Audio.play('low_moves');
    this.busy = false;
    this.armHint();
  }
  armHint() { clearTimeout(this.hintT); this.hintT = setTimeout(() => { if (!this.busy && this.on) this.view.hint(this.game.findMove()); }, 6000); }
  stopHint() { clearTimeout(this.hintT); this.view.hint(null); }
  async booster(k) {
    if (this.busy || !this.game || this.game.over) return;
    if (this.boosterSel === k) { this.boosterSel = -1; this.bsel = null; this.view.select(null); this.drawBoosters(); return; }
    const have = Save.boosts()[k];
    if (!(have > 0)) return this.buyBooster(k);
    if (k === 3) { if (Save.useBoost(3)) await this.run(() => this.game.booster(3)); this.drawBoosters(); return; }
    this.boosterSel = k; this.drawBoosters();
  }
  async useBooster(cell) {
    const k = this.boosterSel, g = this.game;
    if (k === 1) {
      if (!cell.p || cell.p.tied || cell.b) return;
      if (!this.bsel || Math.abs(this.bsel.r - cell.r) + Math.abs(this.bsel.c - cell.c) !== 1) { this.bsel = cell; this.view.select(cell); return; }
      const a = this.bsel; this.bsel = null; this.view.select(null);
      if (!Save.useBoost(1)) return;
      this.boosterSel = -1; this.drawBoosters();
      return this.run(() => g.booster(1, a, cell));
    }
    if (k === 0 && ((!cell.p && !cell.b) || (cell.b && cell.b.k === 'lock'))) return;
    if (!Save.useBoost(k)) return;
    this.boosterSel = -1; this.drawBoosters();
    Audio.play(k === 2 ? 'bomb_blast' : 'special_create');
    return this.run(() => g.booster(k, cell));
  }
  async buyBooster(k) {
    const price = window.Eco ? Eco.PRICE.boost[k] : 150;
    const files = ['12_Get_a_Booster_Paw_Taps', '13_Get_a_Booster_Free_Swaps', '14_Get_a_Booster_Bombs', '15_Get_a_Booster_Shuffles'];
    this.busy = true;
    const r = await this.cards.show('booster', files[k], (c) => { c.num('qty', 3); c.num('badge', 3); c.num('price', price, 'white', 0.8); });
    await this.cards.hide();
    if (r === 'buy') {
      if (window.Eco && Eco.spend(price)) { Eco.addBoost(k, 3); Audio.play('purchase_confirm'); }
      else await this.needBones(price);
    }
    this.drawBoosters();
    this.busy = false;
  }
  async needBones(need) {
    const r = await this.cards.show('bones', null, (c) => { c.num('have', window.Eco ? Eco.bones() : 0, 'white', 0.8); c.num('need', need, 'white', 0.8); });
    await this.cards.hide();
    if (r === 'shop') this.App.go('shop');
  }
  async pause() {
    if (!this.game || this.cards.open) return;
    const wasBusy = this.busy; this.busy = true;
    for (;;) {
      const s = (() => { try { return JSON.parse(localStorage.getItem('gbb_settings') || '{}'); } catch (e) { return {}; } })();
      const mOn = (s.music ?? 70) > 0, sOn = (s.sounds ?? 80) > 0;
      const file = ['02_Paused_Music_ON_Sound_ON', '03_Paused_Music_OFF_Sound_ON', '04_Paused_Music_ON_Sound_OFF', '05_Paused_Music_OFF_Sound_OFF'][(mOn ? 0 : 1) + (sOn ? 0 : 2)];
      const r = await this.cards.show('paused', file);
      if (r === 'music' || r === 'sound') { s[r === 'music' ? 'music' : 'sounds'] = (r === 'music' ? mOn : sOn) ? 0 : r === 'music' ? 70 : 80; localStorage.setItem('gbb_settings', JSON.stringify(s)); Audio.levels(); continue; }
      await this.cards.hide();
      if (r === 'resume') { this.busy = wasBusy; return; }
      if (window.Eco) Eco.loseHeart();
      if (r === 'restart') return this.show(this.li);
      return this.App.go('home');
    }
  }
  async win() {
    this.busy = true; clearTimeout(this.hintT);
    Audio.play('victory_start');
    await new Promise((r) => setTimeout(r, 600));
    await this.view.play(this.game.finale());
    const stars = this.game.stars(), bones = window.Eco ? Eco.winBones(stars) : 5;
    Save.recordWin(this.li, stars);
    if (window.Eco) Eco.addBones(bones);
    log('win', this.li + 1, stars + ' stars');
    Audio.play('victory_finale');
    const r = await this.cards.show('clear', ['06_Level_Clear_0_Stars', '07_Level_Clear_1_Star', '08_Level_Clear_2_Stars', '09_Level_Clear_3_Stars'][stars], (c) => c.num('bones', '+' + bones, 'white', 0.82));
    await this.cards.hide();
    this.App.go('home');
  }
  async outOfMoves() {
    this.busy = true;
    const price = window.Eco ? Eco.movesPrice() : 90;
    const r = await this.cards.show('oom', null, (c) => {
      this.cardGoals(c, (g) => Math.max(0, g.left));
      c.num('price', price, 'white', 0.8); c.num('extra', '+5');
    });
    await this.cards.hide();
    if (r === 'buy') {
      if (window.Eco && Eco.spend(price)) { await this.view.play(this.game.addMoves(5)); this.drawMoves(); this.busy = false; this.armHint(); return; }
      await this.needBones(price);
      return this.outOfMoves();
    }
    if (window.Eco) Eco.loseHeart();
    Audio.play('level_fail');
    log('lose', this.li + 1);
    const r2 = await this.cards.show('soclose');
    await this.cards.hide();
    if (r2 === 'again') return this.show(this.li);
    this.App.go('home');
  }
  async noLives() {
    const r = await this.cards.show('nolives', null, (c) => { c.num('timer', window.Eco ? Eco.fmt(Eco.nextIn()) : '30:00', 'white', 0.8); c.num('price', window.Eco ? Eco.PRICE.lives : 300, 'white', 0.8); });
    await this.cards.hide();
    if (r === 'refill' && window.Eco) { if (Eco.spend(Eco.PRICE.lives)) { Eco.refillHearts(); return this.show(this.li); } await this.needBones(Eco.PRICE.lives); }
    this.App.go('home');
  }
}
