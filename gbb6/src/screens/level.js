// Gameplay screen: approved V5 layout (852 x 1847 design units, shown 390 wide) with the canvas board.
// Leaving the screen releases the board pictures, the canvas memory, the level background and every timer.
// In soak-test mode (App.soak) nothing is written to the player's save: no stars, bones, lives or boosters change.
import { A } from '../assets.js';
import { Screen, el, paintTo, freeCanvas } from '../screen.js';
import { crop, paint } from '../glyphs.js';
import { Audio, CH_MUSIC } from '../audio.js';
import { Save } from '../save.js';
import { log } from '../diag.js';
import { Game } from '../game/rules.js';
import { BoardView } from '../game/board.js';
import { goalArt, bgArt } from '../game/art.js';
import { Cards } from '../cards.js';
import { emit } from '../events.js';
const KA = 390 / 852, RA = (r) => r.map((v) => v * KA), DH0 = 845;
const G2 = 'bovo11/rd/phone2/game/', GB = 'bovo11/rd/game/gb2/';
const BOOST = [['paw_tap', -5, [50, 40, 1100, 1120]], ['free_swap', 3, [56, 40, 1088, 1120]], ['bomb', -5, [49, 40, 1102, 1120]], ['shuffle', 3, [57, 40, 1085, 1120]]];
const BOOST_X = [28, 228, 428, 628], BOOST_Y = 1548, BOOST_NAMES = ['Paw Tap', 'Free Swap', 'Bomb', 'Shuffle'];
let LEVELS = null;
export function levels() { return (LEVELS ||= fetch(A('data/levels.json')).then((r) => r.json())); }

// how many times extra moves were bought on each level since it was last won (drives the growing offer, kept across
// retries of the same level; reset when the level is won)
const OOM = 'gbb6_oom';
const oomRead = () => { try { return JSON.parse(localStorage.getItem(OOM) || '{}'); } catch (e) { return {}; } };
const oomWrite = (o) => { try { localStorage.setItem(OOM, JSON.stringify(o)); } catch (e) {} };
const oomCount = (li) => oomRead()[li] | 0;
const oomBump = (li) => { const o = oomRead(); o[li] = (o[li] | 0) + 1; oomWrite(o); };
const oomReset = (li) => { const o = oomRead(); if (o[li]) { delete o[li]; oomWrite(o); } };
export class Level extends Screen {
  constructor(root, App) {
    super(root, App);
    this.bars = false;
    root.style.background = '#1d5fae';
    // level background: drawn into one reused canvas (15 different 14 MB backgrounds never pile up in the browser)
    this.bg = document.createElement('canvas');
    this.bg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    root.appendChild(this.bg);
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer'; st.style.width = '390px';
    root.appendChild(st);
    st.appendChild(el(G2 + 'arch_backyard.webp', 'left:0;top:0;width:390px;height:325.46px'));
    // Option C gameplay Rambo (approved Jan 1 2027): 600 x 900 idle + three aligned reaction poses on the same canvas,
    // contain-fitted into the existing mascot footprint (bottom anchored, so his paws stay on the counter). One pose shows
    // at a time; reactions are short and fall back to idle (see react()).
    this.rambo = document.createElement('div');
    this.rambo.style.cssText = 'position:absolute;left:0;top:0;transition:opacity .18s;pointer-events:none';
    const RR = RA([252.009, 188.61, 324.312, 486.47]);
    this.poses = {};
    for (const [k, f] of [['idle', 'Happy'], ['surprised', 'Surprised'], ['celebrating', 'Celebrating'], ['concerned', 'Concerned']]) {
      const c = crop('art26/gameplay/rambo/Rambo_' + f + '.png', [0, 0, 600, 900], [600, 900], RR);
      c.style.transition = 'opacity .12s'; c.style.opacity = k === 'idle' ? 1 : 0;
      this.rambo.appendChild(c); this.poses[k] = c;
    }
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
    const PZ = RA([682, 543, 111, 111]);
    st.appendChild(crop(G2 + '05_Gameplay_Pause_Button.webp', [42, 45, 1117, 1112], [1200, 1200], PZ));
    this.hitBtn(PZ, 'Pause', () => this.pause());
    this.boostEls = BOOST.map(([sym, rot, r], k) => {
      const R = RA([BOOST_X[k], BOOST_Y, 185, 188]), w = R[2], h = R[3];
      const d = document.createElement('div');
      d.style.cssText = `position:absolute;left:${R[0]}px;top:${R[1]}px;width:${w}px;height:${h}px;transition:transform .12s,filter .12s`;
      const layer = (src, rr) => { const x = crop(src, r, [1200, 1200], [0, 0, w, h]); if (rr) { x.firstChild.style.transform = `rotate(${rr}deg)`; x.firstChild.style.transformOrigin = `${(600 * w) / r[2]}px ${(600 * h) / r[3]}px`; } return x; };
      d.append(layer(G2 + 'booster_base_adaptive.webp', rot), layer(G2 + 'booster_symbol_' + sym + '.webp'), layer(G2 + 'booster_count_badge.webp'));
      const nw = (0.72 * 274 * w) / r[2], nh = (0.72 * 268 * h) / r[3] / 0.9, cx = ((960 - r[0]) * w) / r[2], cy = ((907 - r[1]) * h) / r[3];
      d._n = document.createElement('div'); d._n.style.cssText = `position:absolute;left:${cx - nw / 2}px;top:${cy - nh / 2}px;width:${nw}px;height:${nh}px`; d._nw = nw; d._nh = nh;
      d.appendChild(d._n);
      st.appendChild(d);
      d._hit = this.hitBtn(R, BOOST_NAMES[k], () => this.booster(k));
      return d;
    });
    // the board canvas sits outside the scaled stage so it draws at full device resolution
    this.cv = document.createElement('canvas');
    this.cv.style.cssText = 'position:absolute;touch-action:none;z-index:5';
    root.appendChild(this.cv);
    this.view = new BoardView(this.cv, { sound: (id, o) => Audio.play(id, o), goal: () => this.drawGoals(), moves: () => this.drawMoves(), combo: (n) => { if (n >= 5) Audio.play('rambo_double', { gap: 12000 }); if (n >= 7) this.react('celebrating', 1300, 2); else if (n >= 5) this.react('surprised', 1100, 1); emit('board.match', { count: n, combo: n >= 5 }); } });
    this.over = document.createElement('div');
    this.over.className = 'layer'; this.over.style.cssText += ';width:390px;z-index:10';
    root.appendChild(this.over);
    this.cards = new Cards(this.over);
    this.cards.onRambo = (hide) => (this.rambo.style.opacity = hide ? 0 : 1);
    this.cards.auto = (kind) => (App.soak && App.soakAnswer ? App.soakAnswer(kind) : null);
    this.input();
  }
  hitBtn(R, label, fn) {
    const b = document.createElement('button');
    b.className = 'hit'; b.setAttribute('aria-label', label);
    b.style.cssText = `position:absolute;left:${R[0]}px;top:${R[1]}px;width:${R[2]}px;height:${R[3]}px;pointer-events:auto;z-index:6`;
    this.listen(b, 'pointerdown', () => Audio.tap());
    this.listen(b, 'click', fn);
    this.stage.appendChild(b);
    return b;
  }
  layout(G) {
    const W = G.W, H = G.H;
    let k = W / 390;
    if (H / k < DH0) k = H / DH0; // short phones: fit the height and centre
    const DH = H / k, ox = (W - 390 * k) / 2, extra = DH - DH0;
    this.k = k;
    this.stage.style.height = this.over.style.height = DH + 'px';
    this.stage.style.transform = this.over.style.transform = `translate(${ox}px,0) scale(${k})`;
    this.boostEls.forEach((d) => { d.style.translate = `0 ${extra}px`; d._hit.style.translate = `0 ${extra}px`; });
    const IN = RA([25, 722, 802, 763]), side = Math.min(IN[2], IN[3]), R = this.game ? this.game.R : 8, bh = (side * R) / 8;
    const bx = IN[0] + (IN[2] - side) / 2, by = IN[1] + (IN[3] - bh) / 2 + extra / 2;
    this.cv.style.left = ox + bx * k + 'px'; this.cv.style.top = by * k + 'px';
    this.side = side * k;
    if (this.attached && this.game) this.view.layout(this.side, devicePixelRatio);
    this.cards.layout(DH, k);
  }
  // ---------- HUD ----------
  drawMoves() {
    if (!this.game) return;
    const m = Math.max(0, this.game.moves);
    paint(this.movesEl, m, m <= 5 ? 'yellow' : 'white', this.MV[2], this.MV[3]);
    // concerned once per attempt when moves run low (never after the level is won)
    if (m <= 5 && m > 0 && !this._lowShown && !this._won && this.game.started !== false) { this._lowShown = true; this.react('concerned', 1500, 1); emit('level.lowMoves', { moves: m }); }
  }
  // Rambo's reaction poses: priority (celebrating 2 > surprised/concerned 1), a short beat, then back to idle; a lower
  // priority never interrupts a higher one, and repeats are spaced so he doesn't flicker on every match
  react(kind, ms, pri) {
    if (!this.poses || this.App.soak) return;
    const now = performance.now();
    if (this._pose && this._pose !== 'idle' && pri < (this._pri || 0) && now < this._until) return;
    if (pri < 2 && now - (this._lastReact || -1e9) < 2500) return;
    this._lastReact = now; this._pri = pri; this._until = now + ms;
    this.pose(kind);
    clearTimeout(this._reactT);
    if (!this._won || kind !== 'celebrating') this._reactT = setTimeout(() => this.pose('idle'), ms);
  }
  pose(kind) { this._pose = kind; for (const k in this.poses) this.poses[k].style.opacity = k === kind ? 1 : 0; if (kind === 'idle') this._pri = 0; }
  drawGoals() {
    const g = this.game, n = g.goals.length, key = g.goals.map((x) => x.left).join(',');
    if (key === this._gk) return;
    this._gk = key;
    this.goalsEl.replaceChildren();
    const rows = n >= 3 ? [0.2, 0.5, 0.8] : n === 2 ? [0.35, 0.65] : [0.5];
    g.goals.slice(0, 3).forEach((goal, i) => {
      const y = 341 + 252 * rows[i], big = n <= 2 ? 1.1 : 1, w = 72 * big, h = 68 * big, cw = 205 * 0.44, ch = 60 * big;
      const I = RA([20 + 205 * 0.28 - w / 2, y - h / 2, w, h]), C = RA([20 + 205 * 0.7 - cw / 2, y - ch / 2, cw, ch]);
      this.goalsEl.appendChild(el(goalArt(goal), `left:${I[0]}px;top:${I[1]}px;width:${I[2]}px;height:${I[3]}px;object-fit:contain;filter:drop-shadow(0 1.5px 1.5px rgba(0,20,60,.35))`));
      const c = document.createElement('div');
      c.style.cssText = `position:absolute;left:${C[0]}px;top:${C[1]}px;width:${C[2]}px;height:${C[3]}px`;
      if (goal.left > 0) paint(c, goal.left, 'white', C[2], C[3]);
      else c.innerHTML = '<div style="position:absolute;left:50%;top:50%;width:24px;height:24px;margin:-12px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8ad146,#3f8a18);border:2px solid #fff;color:#fff;font:900 14px system-ui;display:flex;align-items:center;justify-content:center">✓</div>';
      this.goalsEl.appendChild(c);
    });
  }
  drawBoosters() {
    const b = this.App.soak ? [3, 2, 1, 1] : Save.boosts();
    this.boostEls.forEach((d, k) => {
      paint(d._n, b[k] > 0 ? b[k] : '+', 'white', d._nw, d._nh, 0.86);
      const on = this.boosterSel === k;
      d.style.transform = on ? 'translateY(-3px) scale(1.05)' : '';
      d.style.filter = on ? 'drop-shadow(0 0 5px #fff6b0) drop-shadow(0 0 10px rgba(255,214,60,.95))' : '';
    });
  }
  // ---------- flow ----------
  async show(li) {
    let done; this._paint = new Promise((r) => (done = r)); // the screen is presented once its backdrop and board are drawn
    const L = await levels();
    if (!this.attached) return done();
    li = Math.max(0, Math.min(L.length - 1, li | 0));
    this.li = li;
    if (!this.App.soak && window.Eco && Eco.hearts() <= 0) { done(); return this.noLives(); }
    const lv = L[li], game = new Game(lv, li);
    this.game = game; this._gk = null; this.boosterSel = -1; this.bsel = null; this.sel = null; this.busy = true;
    this._won = false; this._lowShown = false; clearTimeout(this._reactT); this.pose('idle');
    this.layout(this.App.geo);
    const bgP = paintTo(this.bg, bgArt(lv), this.App.geo.W, this.App.geo.H, 'cover').catch((e) => log('bg', e && e.message));
    this.view.layout(this.side, devicePixelRatio);
    await this.view.setLevel(game);
    if (this.game !== game || !this.attached) return done();
    this.drawGoals(); this.drawMoves(); this.drawBoosters();
    bgP.then(done);
    Audio.music(CH_MUSIC[Math.floor((lv.ch || 0) / 3) % CH_MUSIC.length]);
    log('level', li + 1, 'ready');
    emit('level.ready', { level: li + 1, moves: lv.moves, goals: game.goals.length });
    const r = await this.cards.show('ready', null, (nat) => Cards.ready(nat, { level: li + 1, moves: lv.moves, goals: this.game.goals.map((g) => ({ src: goalArt(g), n: g.n })) }));
    await this.cards.hide();
    if (this.game !== game) return;
    if (r === 'map') return this.App.go('home');
    this.busy = false;
    emit('level.start', { level: li + 1 });
    this.armHint();
  }
  hide() { this.cards.hide(true); }
  onDetach() { this.game = null; this.busy = true; this.view.dispose(); this.goalsEl.replaceChildren(); freeCanvas(this.bg); this.cards.free(); }
  input() {
    let down = null;
    this.listen(this.cv, 'pointerdown', (e) => {
      if (this.busy || !this.game || this.game.over) return;
      const cell = this.view.cellFromPoint(e.clientX, e.clientY);
      if (!cell) return;
      try { this.cv.setPointerCapture(e.pointerId); } catch (x) {}
      down = { cell, x: e.clientX, y: e.clientY, moved: false };
      this.stopHint();
    });
    this.listen(this.cv, 'pointermove', (e) => {
      if (!down || down.moved || this.boosterSel >= 0) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (Math.hypot(dx, dy) < this.view.cs * 0.35) return;
      down.moved = true;
      const a = down.cell, b = Math.abs(dx) > Math.abs(dy) ? this.game.at(a.r, a.c + Math.sign(dx)) : this.game.at(a.r + Math.sign(dy), a.c);
      if (b) this.run(() => this.game.swap(a, b));
    });
    this.listen(this.cv, 'pointerup', () => { if (!down) return; const d = down; down = null; if (!d.moved) this.tap(d.cell); });
    this.listen(this.cv, 'pointercancel', () => (down = null));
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
    const game = this.game;
    this.busy = true; this.sel = null; this.view.select(null); this.stopHint();
    const t0 = performance.now(), ev = fn();
    await this.view.play(ev);
    if (this.game !== game) return;
    this.drawGoals(); this.drawMoves(); this.drawBoosters();
    this.lastTurnMs = performance.now() - t0;
    if (game.won) return this.win();
    if (game.over) return this.outOfMoves();
    if (game.moves === 5) Audio.play('low_moves');
    this.busy = false;
    this.armHint();
  }
  armHint() { this.cancel(this.hintT); this.hintT = this.after(6000, () => { if (!this.busy && this.game) this.view.hint(this.game.findMove()); }); }
  stopHint() { this.cancel(this.hintT); this.view.hint(null); }
  spendBoost(k) { return this.App.soak ? true : Save.useBoost(k); }
  async booster(k) {
    if (this.busy || !this.game || this.game.over) return;
    if (this.boosterSel === k) { this.boosterSel = -1; this.bsel = null; this.view.select(null); this.drawBoosters(); return; }
    if (!this.App.soak && !(Save.boosts()[k] > 0)) return this.buyBooster(k);
    if (k === 3) { if (this.spendBoost(3)) await this.run(() => this.game.booster(3)); this.drawBoosters(); return; }
    this.boosterSel = k; this.drawBoosters();
  }
  async useBooster(cell) {
    const k = this.boosterSel, g = this.game;
    if (k === 1) {
      if (!cell.p || cell.p.tied || cell.b) return;
      if (!this.bsel || Math.abs(this.bsel.r - cell.r) + Math.abs(this.bsel.c - cell.c) !== 1) { this.bsel = cell; this.view.select(cell); return; }
      const a = this.bsel; this.bsel = null; this.view.select(null);
      if (!this.spendBoost(1)) return;
      this.boosterSel = -1; this.drawBoosters();
      return this.run(() => g.booster(1, a, cell));
    }
    if (k === 0 && ((!cell.p && !cell.b) || (cell.b && cell.b.k === 'lock'))) return;
    if (!this.spendBoost(k)) return;
    this.boosterSel = -1; this.drawBoosters();
    Audio.play(k === 2 ? 'bomb_blast' : 'special_create');
    return this.run(() => g.booster(k, cell));
  }
  async buyBooster(k) {
    const price = window.Eco ? Eco.PRICE.boost[k] : 150;
    this.busy = true;
    const r = await this.cards.show('booster', k, (c) => { c.num('qty', 3); c.num('badge', 3); c.num('price', price, 'white', 0.8); });
    await this.cards.hide();
    if (r === 'buy') { if (window.Eco && Eco.spend(price)) { Eco.addBoost(k, 3); Audio.play('purchase_confirm'); } else await this.needBones(price); }
    this.drawBoosters();
    this.busy = false;
  }
  async needBones(need) {
    const r = await this.cards.show('bones', null, (c) => { c.num('have', window.Eco ? Eco.bones() : 0, 'white', 0.8); c.num('need', need, 'white', 0.8); });
    await this.cards.hide();
    if (r === 'shop') this.App.go('shop');
  }
  settings() { try { return JSON.parse(localStorage.getItem('gbb_settings') || '{}'); } catch (e) { return {}; } }
  async pause() {
    if (!this.game || this.cards.open) return;
    const wasBusy = this.busy; this.busy = true;
    emit('level.pause');
    for (;;) {
      const s = this.settings(), mOn = (s.music ?? 70) > 0, sOn = (s.sounds ?? 80) > 0;
      const r = await this.cards.show('paused', null, (c) => Cards.toggles(c, mOn, sOn));
      if (r === 'music' || r === 'sound') { if (r === 'music') s.music = mOn ? 0 : 70; else s.sounds = sOn ? 0 : 80; localStorage.setItem('gbb_settings', JSON.stringify(s)); Audio.levels(); continue; }
      await this.cards.hide();
      if (r === 'resume') { this.busy = wasBusy; emit('level.resume'); return; }
      if (!this.App.soak && window.Eco) Eco.loseHeart();
      if (r === 'restart') return this.show(this.li);
      return this.App.go('home');
    }
  }
  async win() {
    const game = this.game;
    this.busy = true; this.stopHint();
    this._won = true; this.react('celebrating', 99999, 2);
    Audio.play('victory_start');
    await new Promise((r) => setTimeout(r, 600));
    if (this.game !== game) return;
    await this.view.play(game.finale());
    if (this.game !== game) return;
    const stars = game.stars(), bones = window.Eco ? Eco.winBones(stars) : 5;
    if (!this.App.soak) { Save.recordWin(this.li, stars); if (window.Eco) Eco.addBones(bones); oomReset(this.li); }
    log('win', this.li + 1, stars + ' stars');
    emit('level.win', { level: this.li + 1, stars, bones });
    Audio.play('victory_finale');
    await this.cards.show('clear', null, (nat) => Cards.clear(nat, { stars, bones }));
    await this.cards.hide();
    if (this.game === game) this.App.go('home');
  }
  async outOfMoves() {
    const game = this.game;
    this.busy = true;
    // same price every time (90 bones); the moves grow with each purchase on this level: +5, +10, +15 ... across retries
    // of the same level too, until it is won (economy contract: movesGive(n) = 5 * (n + 1))
    const price = window.Eco ? Eco.movesPrice() : 90, n = oomCount(this.li), give = window.Eco ? Eco.movesGive(n) : 5 * (n + 1);
    const r = await this.cards.show('oom', null, (c) => { Cards.goals(c, this.game.goals.map((g) => ({ src: goalArt(g), n: Math.max(0, g.left) }))); c.num('price', price, 'white', 0.8); c.num('extra', '+' + give); });
    await this.cards.hide();
    if (this.game !== game) return;
    if (r === 'buy' && !this.App.soak) {
      // counted only when the 90 bones are actually paid (not on decline, not when short of bones)
      if (window.Eco && Eco.spend(price)) { oomBump(this.li); log('extra moves', '+' + give, 'level', this.li + 1); await this.view.play(game.addMoves(give)); this.drawMoves(); this.busy = false; this.armHint(); return; }
      await this.needBones(price);
      return this.outOfMoves();
    }
    if (!this.App.soak && window.Eco) Eco.loseHeart();
    Audio.play('level_fail');
    log('lose', this.li + 1);
    emit('level.fail', { level: this.li + 1 });
    const r2 = await this.cards.show('soclose');
    await this.cards.hide();
    if (this.game !== game) return;
    if (r2 === 'again') { emit('level.retry', { level: this.li + 1 }); return this.show(this.li); }
    this.App.go('home');
  }
  async noLives() {
    const r = await this.cards.show('nolives', null, (c) => { c.num('timer', window.Eco ? Eco.fmt(Eco.nextIn()) : '30:00', 'white', 0.8); c.num('price', window.Eco ? Eco.PRICE.lives : 300, 'white', 0.8); });
    await this.cards.hide();
    if (r === 'refill' && window.Eco) { if (Eco.spend(Eco.PRICE.lives)) { Eco.refillHearts(); return this.show(this.li); } await this.needBones(Eco.PRICE.lives); }
    this.App.go('home');
  }
  visibility(on) { if (!on) this.stopHint(); }
}
