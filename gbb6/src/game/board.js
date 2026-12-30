// Board view: draws the whole board on one canvas and plays the engine's event script.
// It keeps its own picture of the board (pieces, blockers, mud, ice, gates, objects) that changes only when an event
// says so, so things break at the moment they are hit, not when the move starts. When nothing moves, nothing redraws.
// Pictures are held under the 'level' scope: a new level keeps what it shares with the last one and releases the rest;
// leaving gameplay releases them all and frees the canvas memory.
import { img, imgNow, release } from '../assets.js';
import { COLS } from './rules.js';
import { TOK, V, O, C, pieceArt, blockArt, objArt, mudArt, levelArt } from './art.js';
export { TOK };
const PCOL = ['#e2352f', '#2d7fe0', '#9ccc2e', '#f2b51b', '#8a55d6'];
const SKIN = { a: ['#6884DC', '#627BD4'], b: ['#7691E0', '#6F88D7'], rimOut: '#4163B0', rimIn: '#B3C5F7' };
const easeIn = (t) => t * t, easeOut = (t) => 1 - (1 - t) * (1 - t), lin = (t) => t, easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const CORE = new Set([...TOK.flatMap(t => [V(t), V(t + '_row_blast'), V(t + '_column_blast')]), ...['bomb','rainbow_ball','flyer'].map(C)]);
let sharedIdle = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class BoardView {
  constructor(canvas, hooks = {}) {
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.hooks = hooks;
    this.sprites = new Map(); this.tweens = []; this.fx = []; this.raf = 0; this.cs = 40; this.M = 14; this.fast = false;
  }
  // ---------- level ----------
  async setLevel(game) {
    this.vc = null; this.g = game; this.lv = game.lv; this.R = game.R;
    const need = levelArt(this.lv);
    clearTimeout(sharedIdle);
    // keep what this level shares with the last one, release the rest, then load what is new
    release('level', new Set(need));
    const pictures=await Promise.all(need.map((p) => img(p, CORE.has(p) ? 'core-pieces' : 'level')));
    if(this.g===game&&pictures.some(p=>!p))throw Error('missing board art');
    if (this.g !== game) return;
    this.sync();
    if (this.side) this.layout(this.side, this.dpr); else this.buildTiles();
    this.kick();
  }
  // leaving gameplay: release every board picture and the canvas backing memory
  dispose(destroy = false) {
    if (this.raf) cancelAnimationFrame(this.raf);
    // finish every running animation so nothing waiting on one is left behind
    const tw = this.tweens.splice(0); tw.forEach((t) => t.done());
    this.raf = 0; this.fx.length = 0; this.sprites.clear(); this.vc = null; this.g = null;
    release('level');
    clearTimeout(sharedIdle); sharedIdle = setTimeout(() => release('core-pieces'), 15000);
    this.hintCells = null; this.sel = null;
    // One fixed, blank 8-row board surface and a small tile backing surface are
    // reused between visits (no board picture remains). This avoids costly
    // GPU texture reallocations. Destroy/resize still releases backing memory.
    if (destroy || this.cv.width * this.cv.height * 4 > 7e6) this.cv.width = this.cv.height = 0;
    else { this.ctx.setTransform(1,0,0,1,0,0); this.ctx.clearRect(0,0,this.cv.width,this.cv.height); }
    if (this.tiles) {
      if (destroy || this.tiles.width * this.tiles.height * 4 > 3e6) { this.tiles.width = this.tiles.height = 0; this.tiles = null; }
      else { const t=this.tiles.getContext('2d',{willReadFrequently:true}); t.setTransform(1,0,0,1,0,0); t.clearRect(0,0,this.tiles.width,this.tiles.height); }
    }
    this.vo = this.vr = this.vm = this.lv = null; this.shake = null;
  }
  // take the board picture from the engine (start of level, and after every turn as a safety net)
  sync() {
    const g = this.g;
    this.sprites.clear();
    this.vc = g.cells.map((row) => row.map((cl) => cl && {
      b: cl.b && cl.b.k !== 'lock' && cl.b.k !== 'obj' ? { k: cl.b.k, hp: cl.b.hp, dmg: cl.b.dmg } : cl.b && cl.b.k === 'lock' && cl.b.under && cl.b.under.k !== 'obj' ? { k: cl.b.under.k, hp: cl.b.under.hp, dmg: cl.b.under.dmg } : null,
      fl: cl.fl && cl.fl.hp > 0 ? { hp: cl.fl.hp, nuis: !!cl.fl.nuis } : null,
      ice: cl.ice && cl.ice.hp > 0 ? { hp: cl.ice.hp } : null,
      key: cl.key && !cl.key.got ? 1 : 0,
    }));
    this.vo = new Map(g.objs.filter((o) => !(o.done && o.cells.every((c) => !c.b))).map((o) => [o.i, { stage: o.stage, fill: o.fill, a: 1, hit: 0 }]));
    this.vr = new Map(g.regions.filter((r) => !r.open).map((r) => [r.id, { left: r.left, a: 1 }]));
    for (const cl of g.all()) if (cl.p) this.addSprite(cl.p, cl.c, cl.r);
    this.vm = { disp: g.disp.map((m) => ({ n: m.n, pend: m.pend })), launch: g.launch.map((m) => ({ n: m.n })) };
  }
  addSprite(p, c, r, extra) { const s = Object.assign({ p, x: c, y: r, s: 1, a: 1, rot: 0, sq: 0, art: pieceArt(p, this.lv), tied: !!p.tied }, extra); this.sprites.set(p.id, s); return s; }
  layout(side, dpr) {
    this.side = side; this.cs = side / COLS; this.M = Math.round(this.cs * 0.6);
    const W = side + 2 * this.M, H = (this.R || 8) * this.cs + 2 * this.M;
    this.dpr = Math.min(dpr || devicePixelRatio || 1, 2.5);
    const cw = Math.round(W * this.dpr), ch = Math.round(H * this.dpr);
    // only reallocate the canvas when its size really changes
    if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; }
    this.cv.style.width = W + 'px'; this.cv.style.height = H + 'px';
    this.cv.style.margin = -this.M + 'px 0 0 ' + -this.M + 'px';
    if (this.g) this.buildTiles();
    if (this.g) this.kick();
  }
  buildTiles() {
    if (!this.g) return;
    const cs = this.cs, R = this.R, d = Math.min(this.dpr || 1, 2), oc = (this.tiles ||= document.createElement('canvas'));
    const tw = Math.round(COLS * cs * d), th = Math.round(R * cs * d);
    if (oc.width !== tw || oc.height !== th) { oc.width = tw; oc.height = th; }
    const x = oc.getContext('2d', {willReadFrequently:true});
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, COLS * cs, R * cs);
    const has = (r, c) => !!(r >= 0 && r < R && c >= 0 && c < COLS && this.g.cells[r][c]);
    // soft shadow + rim around the board shape
    x.save();
    x.shadowColor = 'rgba(22,54,107,0.28)'; x.shadowBlur = cs * 0.12; x.shadowOffsetY = cs * 0.05;
    for (let r = 0; r < R; r++) for (let c = 0; c < COLS; c++) if (has(r, c)) { x.fillStyle = SKIN.rimOut; this.rrect(x, c * cs - 2, r * cs - 2, cs + 4, cs + 4, 0); x.fill(); }
    x.restore();
    for (let r = 0; r < R; r++) for (let c = 0; c < COLS; c++) {
      if (!has(r, c)) continue;
      const up = !has(r - 1, c), dn = !has(r + 1, c), lf = !has(r, c - 1), rt = !has(r, c + 1), rad = cs * 0.22;
      const g = x.createLinearGradient(0, r * cs, 0, (r + 1) * cs), pal = (r + c) % 2 ? SKIN.a : SKIN.b;
      g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
      x.fillStyle = g;
      x.beginPath();
      x.roundRect ? x.roundRect(c * cs, r * cs, cs, cs, [up && lf ? rad : 0, up && rt ? rad : 0, dn && rt ? rad : 0, dn && lf ? rad : 0]) : x.rect(c * cs, r * cs, cs, cs);
      x.fill();
    }
    // delivery lane under the toys
    const lane = imgNow(O('delivery_lane_marker'));
    if (lane && this.lv.pathCells) { x.globalAlpha = 0.55; const ex = (this.lv.exitCells || [])[0]; this.lv.pathCells.forEach(([r, c]) => { if (!(ex && r === ex[0] && c === ex[1])) x.drawImage(lane, c * cs, r * cs, cs, cs); }); x.globalAlpha = 1; }
  }
  rrect(x, X, Y, w, h, r) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); }

  // ---------- input helpers ----------
  cellFromPoint(clientX, clientY) {
    const rc = this.cv.getBoundingClientRect(), k = rc.width / (this.side + 2 * this.M);
    const x = (clientX - rc.left) / k - this.M, y = (clientY - rc.top) / k - this.M;
    const c = Math.floor(x / this.cs), r = Math.floor(y / this.cs);
    return this.g.at(r, c);
  }
  select(cell) { this.sel = cell ? { r: cell.r, c: cell.c } : null; this.kick(); }
  hint(cells) { this.hintCells = cells ? cells.map((c) => ({ r: c.r, c: c.c })) : null; this.hintT = performance.now(); this.kick(); }

  // ---------- animation ----------
  tween(o, props, dur, ease = easeOut, delay = 0) {
    return new Promise((done) => {
      if (this.fast || !this.g) { Object.assign(o, props); return done(); }
      const from = {}; for (const k in props) from[k] = o[k];
      this.tweens.push({ o, from, to: props, t0: performance.now() + delay, dur, ease, done });
      this.kick();
    });
  }
  kick() { if (!this.raf) this.raf = requestAnimationFrame((t) => this.frame(t)); }
  frame(now) {
    this.raf = 0;
    let busy = false;
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const tw = this.tweens[i];
      if (now < tw.t0) { busy = true; continue; }
      const t = Math.min(1, (now - tw.t0) / tw.dur), e = tw.ease(t);
      for (const k in tw.to) tw.o[k] = tw.from[k] + (tw.to[k] - tw.from[k]) * e;
      if (t >= 1) { this.tweens.splice(i, 1); tw.done(); } else busy = true;
    }
    this.fx = this.fx.filter((f) => now - f.t0 < f.dur);
    if (this.fx.length) busy = true;
    if (this.hintCells && now - this.hintT >= 1400) this.hintCells = null;
    if (this.hintCells && now - this.hintT > 0) busy = true;
    this.draw(now);
    if (busy) this.kick();
  }
  draw(now) {
    const x = this.ctx, d = this.dpr, cs = this.cs, M = this.M;
    x.setTransform(d, 0, 0, d, 0, 0);
    x.clearRect(0, 0, this.cv.width / d, this.cv.height / d);
    if (!this.g || !this.vc) return;
    x.translate(M, M);
    if (this.shake && now - this.shake.t0 < 220) { const k = this.shake.n * (1 - (now - this.shake.t0) / 220); x.translate(Math.sin(now / 18) * k, Math.cos(now / 23) * k * 0.5); }
    if (this.tiles) x.drawImage(this.tiles, 0, 0, COLS * cs, this.R * cs);
    const vc = this.vc, R = this.R;
    // mud under everything
    for (let r = 0; r < R; r++) for (let c = 0; c < COLS; c++) { const v = vc[r][c]; if (v && v.fl) this.pic(mudArt(v.fl), c * cs, r * cs, cs, cs); }
    // spread sources, portals, machines
    (this.lv.spread || []).forEach(([r, c], i) => { const st = this.g.spreadSt && this.g.spreadSt[i]; if (!st || st.n < 3) this.pic(O('mud_spread_source_marker'), c * cs, r * cs, cs, cs, 0.85); });
    this.g.portals.forEach((q, i) => { const col = i % 2 ? 'teal' : 'purple'; this.pic(O('portal_' + col + '_exit'), q.outC.c * cs, q.outC.r * cs, cs, cs, 0.9); this.pic(O('portal_' + col + '_entrance'), q.inC.c * cs, q.inC.r * cs, cs, cs, 0.9); });
    // blockers
    for (let r = 0; r < R; r++) for (let c = 0; c < COLS; c++) {
      const v = vc[r][c];
      if (!v || !v.b) continue;
      const hit = v.hitT && now - v.hitT < 220 ? 1 - Math.abs((now - v.hitT) / 110 - 1) : 0;
      const art = blockArt(v.b), k = 1 - hit * 0.12;
      if (art) this.pic(art, c * cs + (cs * (1 - k)) / 2, r * cs + (cs * (1 - k)) / 2, cs * k, cs * k, v.a ?? 1);
    }
    // objects (1x1 / 2x2)
    for (const o of this.g.objs) {
      const vo = this.vo.get(o.i);
      if (!vo) continue;
      const hit = vo.hitT && now - vo.hitT < 320 ? Math.sin(((now - vo.hitT) / 320) * Math.PI) * 0.07 : 0, k = 1 + hit;
      const w = o.w * cs, h = o.h * cs;
      this.pic(objArt(o, vo.stage), o.c * cs + (w * (1 - k)) / 2, o.r * cs + (h * (1 - k)) / 2, w * k, h * k, vo.a);
      if (o.mode === 'fill' && vo.a > 0.5) this.label(String(Math.max(0, o.total - vo.fill)), o.c * cs + w / 2, o.r * cs + h * 0.88, cs * 0.34);
    }
    // pieces
    const pcs = cs * 1.057, off = (cs - pcs) / 2, hint = this.hintCells && now - this.hintT > 0 ? Math.sin((now - this.hintT) / 140) : 0;
    for (const s of this.sprites.values()) {
      if (s.a <= 0) continue;
      let k = s.s;
      if (this.sel && Math.round(s.x) === this.sel.c && Math.round(s.y) === this.sel.r && s.x % 1 === 0 && s.y % 1 === 0) k *= 1.1;
      let rot = s.rot;
      if (hint && this.hintCells.some((h) => h.c === s.x && h.r === s.y)) { k *= 1 + 0.08 * Math.abs(hint); rot += hint * 0.12; }
      const sx = 1 + s.sq * 0.12, sy = 1 - s.sq * 0.14;
      const im = imgNow(s.art);
      // Most pieces are stationary on every frame: draw them directly instead
      // of pushing and popping a transform and alpha state for each sprite.
      if (im && s.a===1 && k===1 && !rot && !s.sq && !s.tied) {
        x.drawImage(im,s.x*cs+(cs-pcs)/2,s.y*cs+(cs-pcs)/2,pcs,pcs);continue;
      }
      x.save();
      x.globalAlpha = s.a;
      x.translate(s.x * cs + cs / 2, s.y * cs + cs / 2 + s.sq * cs * 0.05);
      if (rot) x.rotate(rot);
      x.scale(k * sx, k * sy);
      // soft contact shadow painted under each toy
      if (im) x.drawImage(im, -pcs / 2, -pcs / 2, pcs, pcs);
      if (s.tied) this.picC(V('leash_tangled'), 0, 0, cs * 1.05);
      x.restore();
    }
    // ice above the toys
    for (let r = 0; r < R; r++) for (let c = 0; c < COLS; c++) { const v = vc[r][c]; if (v && v.ice) this.pic(V(v.ice.hp >= 2 ? 'ice_overlay_intact' : 'ice_overlay_cracked'), c * cs, r * cs, cs, cs, 0.95); }
    // locked areas: glass per cell, padlock + count on the area's first cell
    for (const reg of this.g.regions) {
      const vr = this.vr.get(reg.id);
      if (!vr) continue;
      x.globalAlpha = vr.a;
      reg.cells.forEach((cl) => this.pic(O('gate_glass_tile'), cl.c * cs, cl.r * cs, cs, cs));
      const minR = Math.min(...reg.cells.map((c) => c.r)), minC = Math.min(...reg.cells.map((c) => c.c)), maxC = Math.max(...reg.cells.map((c) => c.c)), maxR = Math.max(...reg.cells.map((c) => c.r));
      const cx = ((minC + maxC + 1) / 2) * cs, cy = ((minR + maxR + 1) / 2) * cs;
      this.picC(V(vr.left > 0 || reg.needKey ? 'padlock_locked' : 'padlock_unlocked'), cx - cs * 0.55, cy, cs * 0.7);
      this.picC(V(TOK[reg.t]), cx + cs * 0.15, cy, cs * 0.55);
      this.label(String(Math.max(0, vr.left)), cx + cs * 0.62, cy + cs * 0.02, cs * 0.42);
      x.globalAlpha = 1;
    }
    // keys
    for (let r = 0; r < R; r++) for (let c = 0; c < COLS; c++) { const v = vc[r][c]; if (v && v.key) { this.pic(O('key_corner_accent_gold'), c * cs + cs * 0.6, r * cs, cs * 0.4, cs * 0.4); this.pic(V(this.lv.keyImg || 'dog_tag_ready'), c * cs + cs * 0.66, r * cs + cs * 0.02, cs * 0.27, cs * 0.27); } }
    // fences
    const fs = this.lv.fences || [];
    if (fs.length) {
      const t = (72 / 256) * cs, posts = new Map();
      fs.forEach(([a, b]) => {
        if (a[0] !== b[0]) { const r = Math.max(a[0], b[0]), c = a[1]; this.pic(O('fence_rail_horizontal'), c * cs, r * cs - t / 2, cs, t); posts.set(r + ',' + c, [r, c]); posts.set(r + ',' + (c + 1), [r, c + 1]); }
        else { const c = Math.max(a[1], b[1]), r = a[0]; this.pic(O('fence_rail_vertical'), c * cs - t / 2, r * cs, t, cs); posts.set(r + ',' + c, [r, c]); posts.set(r + 1 + ',' + c, [r + 1, c]); }
      });
      posts.forEach(([r, c]) => this.pic(O('fence_post'), c * cs - t / 2, r * cs - t / 2, t, t));
    }
    // machines with their counters
    this.g.disp.forEach((m, i) => { const w = cs * 0.64; this.pic(O('dispenser_device_mini'), m.c * cs + (cs - w) / 2, m.r * cs - w * 0.55, w, w); this.label(this.vm.disp[i].pend ? '!' : this.vm.disp[i].n + '/3', m.c * cs + cs / 2, m.r * cs - w * 0.05, cs * 0.24); });
    this.g.launch.forEach((m, i) => { const w = cs * 0.56; this.pic(O('launcher_device_mini'), m.c * cs + (cs - w) / 2, m.r * cs - w * 0.5, w, w); this.label(Math.min(4, this.vm.launch[i].n) + '/4', m.c * cs + cs / 2, m.r * cs, cs * 0.24); });
    // delivery exit
    if (this.lv.exitCells) this.lv.exitCells.forEach(([r, c]) => this.pic(O('delivery_exit_marker'), c * cs + cs * 0.15, (r + 1) * cs - cs * 0.15, cs * 0.7, cs * 0.7));
    // effects
    for (const f of this.fx) this.drawFx(f, now);
    // selection ring
    if (this.sel) { x.strokeStyle = 'rgba(255,246,176,.95)'; x.lineWidth = cs * 0.06; this.rrect(x, this.sel.c * cs + 2, this.sel.r * cs + 2, cs - 4, cs - 4, cs * 0.2); x.stroke(); }
  }
  pic(p, X, Y, w, h, a = 1) { const im = imgNow(p); if (!im) return; if (a !== 1) { const o = this.ctx.globalAlpha; this.ctx.globalAlpha = o * a; this.ctx.drawImage(im, X, Y, w, h); this.ctx.globalAlpha = o; } else this.ctx.drawImage(im, X, Y, w, h); }
  picC(p, cx, cy, w) { const im = imgNow(p); if (!im) return; const h = (w * im.height) / im.width; this.ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h); }
  label(t, cx, cy, size) {
    const x = this.ctx;
    x.font = `900 ${size}px "Lilita One", system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = size * 0.22; x.strokeStyle = '#173a7a'; x.strokeText(t, cx, cy); x.fillStyle = '#fff'; x.fillText(t, cx, cy);
  }
  drawFx(f, now) {
    const x = this.ctx, cs = this.cs, t = (now - f.t0) / f.dur;
    if (t < 0) return;
    if (f.k === 'burst') {
      for (const q of f.parts) {
        const e = easeOut(t), px = (f.c + 0.5) * cs + q.vx * e * cs, py = (f.r + 0.5) * cs + q.vy * e * cs + t * t * cs * 0.5;
        x.globalAlpha = 1 - t; x.fillStyle = f.color;
        x.beginPath(); x.arc(px, py, q.s * cs * (1 - t * 0.6), 0, 7); x.fill();
      }
      x.globalAlpha = 1;
    } else if (f.k === 'beam') {
      const a = 1 - t, w = cs * (0.9 - 0.5 * t);
      const gr = f.dir === 'row' ? x.createLinearGradient(0, (f.r + 0.5) * cs - w / 2, 0, (f.r + 0.5) * cs + w / 2) : x.createLinearGradient((f.c + 0.5) * cs - w / 2, 0, (f.c + 0.5) * cs + w / 2, 0);
      gr.addColorStop(0, 'rgba(255,240,150,0)'); gr.addColorStop(0.5, `rgba(255,255,235,${a})`); gr.addColorStop(1, 'rgba(255,240,150,0)');
      x.fillStyle = gr;
      if (f.dir === 'row') x.fillRect(-cs * 0.3, (f.r + 0.5) * cs - w / 2, COLS * cs + cs * 0.6, w); else x.fillRect((f.c + 0.5) * cs - w / 2, -cs * 0.3, w, this.R * cs + cs * 0.6);
    } else if (f.k === 'ring') {
      const rr = easeOut(t) * f.size * cs;
      x.strokeStyle = `rgba(255,236,140,${1 - t})`; x.lineWidth = cs * 0.25 * (1 - t);
      x.beginPath(); x.arc((f.c + 0.5) * cs, (f.r + 0.5) * cs, rr, 0, 7); x.stroke();
    } else if (f.k === 'zap') {
      x.strokeStyle = `rgba(255,255,255,${1 - t})`; x.lineWidth = cs * 0.08;
      for (const to of f.to) { x.beginPath(); x.moveTo((f.c + 0.5) * cs, (f.r + 0.5) * cs); x.lineTo((to.c + 0.5) * cs, (to.r + 0.5) * cs); x.stroke(); }
    } else if (f.k === 'shot') {
      const e = easeIO(Math.min(1, t * 1.25)), px = (f.from.c + 0.5 + (f.to.c - f.from.c) * e) * cs, py = (f.from.r + 0.5 + (f.to.r - f.from.r) * e) * cs;
      x.fillStyle = '#ffd34a'; x.beginPath(); x.arc(px, py, cs * 0.14, 0, 7); x.fill();
    }
  }
  burst(c, r, color, n = 8) {
    const parts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + Math.random() * 0.6, v = 0.45 + Math.random() * 0.4; parts.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.15, s: 0.07 + Math.random() * 0.05 }); }
    this.fx.push({ k: 'burst', c, r, color, parts, t0: performance.now(), dur: 420 });
    this.kick();
  }
  popSprite(id) {
    const s = this.sprites.get(id);
    if (!s) return;
    this.sprites.delete(id);
    const ghost = Object.assign({}, s);
    this.sprites.set('g' + id + Math.random(), ghost);
    const key = [...this.sprites.keys()].pop();
    this.tween(ghost, { s: 1.18 }, 80, easeOut).then(() => this.tween(ghost, { s: 0, a: 0 }, 160, easeIn)).then(() => this.sprites.delete(key));
  }

  // ---------- play one turn's script ----------
  async play(events, hooks = this.hooks) {
    const H = hooks, A = H.sound || (() => {}), g0 = this.g;
    for (const e of events) {
      if (this.g !== g0) return; // the level was left
      switch (e.k) {
        case 'swap': case 'unswap': {
          const a = this.sprites.get(e.ids[0]), b = this.sprites.get(e.ids[1]);
          if (e.k === 'swap') A('swap_valid'); else A('swap_invalid');
          const tgtA = e.k === 'swap' ? e.b : e.a, tgtB = e.k === 'swap' ? e.a : e.b;
          await Promise.all([a && this.tween(a, { x: tgtA.c, y: tgtA.r }, 160, easeIO), b && this.tween(b, { x: tgtB.c, y: tgtB.r }, 160, easeIO)]);
          break;
        }
        case 'pop': { const s = this.sprites.get(e.p.id); this.burst(e.cell.c, e.cell.r, PCOL[e.p.t] || '#fff'); A('toy_' + TOK[e.p.t]); this.popSprite(e.p.id); if (!s) break; break; }
        case 'combo': A('match_generic', { rate: 1 + Math.min(6, e.n - 1) * 0.06 }); if (e.n >= 4) H.combo && H.combo(e.n); break;
        case 'make': { const s = this.addSprite(e.p, e.cell.c, e.cell.r, { s: 0 }); A('special_create'); this.tween(s, { s: 1.3 }, 150, easeOut).then(() => this.tween(s, { s: 1 }, 150, easeIn)); break; }
        case 'fire': {
          if (e.p) this.popSprite(e.p.id);
          if (e.sp === 'row' || e.sp === 'col') { A('line_comet'); this.fx.push({ k: 'beam', dir: e.sp, r: e.cell.r, c: e.cell.c, t0: performance.now(), dur: 320 }); }
          else if (e.sp === 'bomb') { A('bomb_blast'); this.fx.push({ k: 'ring', r: e.cell.r, c: e.cell.c, size: 2.6, t0: performance.now(), dur: 360 }); this.shake = { n: 5, t0: performance.now() }; }
          else if (e.sp === 'rainbow') A('rainbow_activate');
          this.kick();
          break;
        }
        case 'beam': this.fx.push({ k: 'beam', dir: e.dir, r: e.cell.r, c: e.cell.c, t0: performance.now(), dur: 320 }); this.kick(); break;
        case 'boom': A('bomb_blast'); this.fx.push({ k: 'ring', r: e.cell.r, c: e.cell.c, size: 3.6, t0: performance.now(), dur: 420 }); this.shake = { n: 8, t0: performance.now() }; this.kick(); break;
        case 'mega': A('special_combo'); e.ps.forEach((p) => this.popSprite(p.id)); this.fx.push({ k: 'ring', r: e.cell.r, c: e.cell.c, size: 4, t0: performance.now(), dur: 450 }); this.shake = { n: 8, t0: performance.now() }; H.combo && H.combo(6); break;
        case 'fly': { A('flyer_travel'); const tmp = { p: { id: 'fly' }, x: e.from.c, y: e.from.r, s: 1, a: 1, rot: 0, sq: 0, art: C('flyer') }; const key = 'fly' + Math.random(); this.sprites.set(key, tmp); this.tween(tmp, { x: e.to.c, y: e.to.r, rot: 0.6 }, 300, easeIO).then(() => { this.sprites.delete(key); A('flyer_impact'); }); break; }
        case 'zap': this.fx.push({ k: 'zap', r: e.from.r, c: e.from.c, to: e.to, t0: performance.now(), dur: 260 }); this.kick(); break;
        case 'morph': { const s = this.sprites.get(e.p.id); if (s) { s.art = pieceArt(e.p, this.lv); this.tween(s, { s: 1.2 }, 90).then(() => this.tween(s, { s: 1 }, 90)); } if (e.bonus) A('special_create', { gap: 30 }); break; }
        case 'untie': { const s = this.sprites.get(e.p.id); if (s) s.tied = false; A('leash_release'); this.burst(e.cell.c, e.cell.r, '#e0302a', 5); break; }
        case 'block': { const v = this.vc[e.cell.r][e.cell.c]; A(e.kind === 'crate' ? 'toy_crate' : 'toy_dirt'); this.burst(e.cell.c, e.cell.r, e.kind === 'crate' ? '#c8873f' : '#8a5a2b', 7); if (v && v.b) { if (e.gone) { const vb = v; vb.a = 1; this.tween(vb, { a: 0 }, 200).then(() => { vb.b = null; vb.a = 1; }); } else { v.b.hp = e.hp; v.b.dmg = e.dmg; v.hitT = performance.now(); } } this.kick(); break; }
        case 'obj': { const vo = this.vo.get(e.o.i); if (vo) { vo.stage = e.stage; vo.hitT = performance.now(); } A('toy_crate'); e.o.cells.forEach((c) => this.burst(c.c, c.r, '#f2c94c', 3)); break; }
        case 'objGone': { const vo = this.vo.get(e.o.i); if (vo) this.tween(vo, { a: 0 }, 350).then(() => this.vo.delete(e.o.i)); break; }
        case 'fill': { const vo = this.vo.get(e.o.i); if (vo) { vo.fill = e.fill; vo.stage = e.stage; vo.hitT = performance.now(); } break; }
        case 'ice': { const v = this.vc[e.cell.r][e.cell.c]; A('toy_ice'); if (v) { if (e.hp <= 0) { this.burst(e.cell.c, e.cell.r, '#bfe8ff', 6); v.ice = null; } else v.ice = { hp: e.hp }; } this.kick(); break; }
        case 'mud': { const v = this.vc[e.cell.r][e.cell.c]; if (v) { if (e.hp <= 0) { this.burst(e.cell.c, e.cell.r, '#d9b27c', 6); v.fl = null; } else v.fl = { hp: e.hp, nuis: e.nuis }; } this.kick(); break; }
        case 'spread': { const v = this.vc[e.cell.r][e.cell.c]; if (v) v.fl = { hp: 1, nuis: true }; this.burst(e.cell.c, e.cell.r, '#b88a52', 6); this.kick(); break; }
        case 'key': { const v = this.vc[e.cell.r][e.cell.c]; if (v) v.key = 0; A('goal_complete', { gap: 60 }); break; }
        case 'region': { const vr = this.vr.get(e.reg.id); if (vr) vr.left = e.left; this.kick(); break; }
        case 'unlock': { const vr = this.vr.get(e.reg.id); A('leash_release'); if (vr) this.tween(vr, { a: 0 }, 300).then(() => this.vr.delete(e.reg.id)); for (const cl of e.reg.cells) { const v = this.vc[cl.r][cl.c]; if (v && cl.b && cl.b.k !== 'obj' && cl.b.k !== 'lock') v.b = { k: cl.b.k, hp: cl.b.hp, dmg: cl.b.dmg }; } break; }
        case 'disp': { const vm = this.vm.disp[e.m.i]; if (vm) { vm.n = e.n; vm.pend = e.pend; } this.kick(); break; }
        case 'launcher': { const vm = this.vm.launch[e.m.i]; if (vm) vm.n = e.n; this.kick(); break; }
        case 'shot': this.fx.push({ k: 'shot', from: e.from, to: e.to, t0: performance.now(), dur: 300 }); A('flyer_travel'); this.kick(); break;
        case 'fall': {
          let maxd = 0;
          for (const m of e.moves) { const s = this.sprites.get(m.id); if (!s) continue; const dist = Math.hypot(m.c - s.x, m.r - s.y), dur = Math.round(110 + 70 * Math.sqrt(dist)); maxd = Math.max(maxd, dur); this.tween(s, { x: m.c, y: m.r }, dur, easeIn).then(() => this.land(s)); }
          for (const sp of e.spawns) {
            if (sp.fromR == null) { const s = this.addSprite(sp.p, sp.c, sp.r, { s: 0.2, a: 0 }); this.tween(s, { s: 1, a: 1 }, 250); maxd = Math.max(maxd, 250); continue; }
            const s = this.addSprite(sp.p, sp.c, sp.fromR), dist = sp.r - sp.fromR, dur = Math.round(110 + 70 * Math.sqrt(Math.abs(dist)));
            maxd = Math.max(maxd, dur); this.tween(s, { y: sp.r }, dur, easeIn).then(() => this.land(s));
          }
          await sleep(this.fast ? 0 : maxd);
          break;
        }
        case 'portal': { const s = this.sprites.get(e.p.id); if (s) { s.x = e.to.c; s.y = e.to.r; s.s = 0.3; s.a = 0; this.tween(s, { s: 1, a: 1 }, 220); } break; }
        case 'deliver': { const s = this.sprites.get(e.p.id); if (s) { this.sprites.delete(e.p.id); const key = 'd' + e.p.id; this.sprites.set(key, s); this.tween(s, { y: s.y + 0.8, a: 0 }, 300).then(() => this.sprites.delete(key)); } A('goal_complete'); break; }
        case 'shuffle': { H.shuffle && H.shuffle(); await Promise.all(e.moves.map((m) => { const s = this.sprites.get(m.id); return s && this.tween(s, { x: m.c, y: m.r }, 350, easeIO); })); break; }
        case 'noMoves': H.noMoves && H.noMoves(e.manual); break;
        case 'goal': H.goal && H.goal(e); break;
        case 'moves': H.moves && H.moves(e.n); break;
        case 'paw': this.fx.push({ k: 'ring', r: e.cell.r, c: e.cell.c, size: 0.9, t0: performance.now(), dur: 300 }); this.kick(); break;
        case 'wait': if (!this.fast) await sleep(e.ms); break;
        case 'won': case 'outOfMoves': break;
      }
    }
    // let the last pops finish, then take the exact board from the engine
    while (this.tweens.length && this.g === g0) await sleep(30);
    if (this.g !== g0) return;
    this.sync();
    this.kick();
  }
  land(s) { if (this.fast) return; s.sq = 1; this.tween(s, { sq: 0 }, 180, easeOut); }
}
