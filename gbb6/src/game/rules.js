// Good Boy Bobo — match-3 rules (new implementation, no DOM).
// The engine owns the board state and returns an animation script: an array of events the renderer plays in order.
// Behaviour follows the approved V5 rules documented in gbb6/RULES.md (matching, specials, gravity, blockers, objects,
// ice, mud, regions/keys, fences, portals, dispensers, launchers, spreading mud, delivery path, fill objects, boosters).

export const COLS = 8;
const DIRS4 = [[0, 1], [0, -1], [1, 0], [-1, 0]];

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Game {
  constructor(lv, li, rng = Math.random) {
    this.lv = lv; this.li = li; this.rand = rng; this.uid = 0;
    this.ev = []; this.tag = 0; this.portTag = 0; this.combo = 0; this.FQ = [];
    this.build();
  }
  // ---------- setup ----------
  build() {
    const lv = this.lv, R = (this.R = lv.rows.length);
    this.moves = lv.moves; this.score = 0; this.over = false; this.won = false;
    this.goals = lv.goals.map((g) => ({ ...g, left: g.n }));
    this.cells = [];
    for (let r = 0; r < R; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        const ch = lv.rows[r][c];
        if (ch === 'x') { row.push(null); continue; }
        const cell = { r, c, p: null, b: null, ch };
        const blk = { C: ['crate', 1], D: ['crate', 2], S: ['dirt', 1], L: ['dirt', 2], U: ['cushion', 3], u: ['cushion', 2], v: ['cushion', 1] }[ch];
        if (blk) cell.b = { k: blk[0], hp: blk[1] };
        row.push(cell);
      }
      this.cells.push(row);
    }
    this.objs = []; this.rel = []; this.unlockQ = [];
    (lv.objs || []).forEach(([tok, r0, c0, h, w, hits, states, mode, total, half], i) => {
      const o = { i, tok, r: r0, c: c0, h, w, hp: hits, max: hits, stage: 0, states, cells: [], mode: mode || 'adj', total: total || 0, half: half || 0, fill: 0 };
      for (let r = r0; r < r0 + h; r++) for (let c = c0; c < c0 + w; c++) { const cl = this.cells[r][c]; cl.b = { k: 'obj', o, hp: hits }; o.cells.push(cl); }
      this.objs.push(o);
    });
    (lv.floor || []).forEach(([r, c, hp]) => { const cl = this.at(r, c); if (cl) cl.fl = { hp, max: hp }; });
    (lv.fillInit || []).forEach(([r, c, f]) => {
      const o = this.objs.find((o) => o.r === r && o.c === c && o.mode === 'fill');
      if (o) { o.fill = Math.min(f, o.total - 1); o.stage = o.fill >= o.half ? 1 : 0; }
    });
    if (lv.v5) {
      this.all().forEach((cl) => { if (cl.b && cl.b.k === 'crate') { cl.b.hp = 2; cl.b.dmg = 0; } });
      (lv.crateDmg || []).forEach(([r, c]) => { const cl = this.at(r, c); if (cl && cl.b && cl.b.k === 'crate') { cl.b.hp = 1; cl.b.dmg = 1; } });
    }
    this.regions = (lv.regions || []).map((Rg) => {
      const reg = { id: Rg.id, t: Rg.t, n: Rg.n, left: Rg.n, open: false, needKey: !!Rg.key, keyGot: false, cells: Rg.cells.map(([r, c]) => this.at(r, c)).filter(Boolean) };
      reg.cells.forEach((cl) => (cl.b = { k: 'lock', reg, under: cl.b }));
      return reg;
    });
    (lv.ice || []).forEach(([r, c, hp]) => { const cl = this.at(r, c); if (cl) cl.ice = { hp, max: hp }; });
    this.fence = null;
    if (lv.fences && lv.fences.length) {
      this.fence = new Set();
      lv.fences.forEach(([a, b]) => { this.fence.add(a + '|' + b); this.fence.add(b + '|' + a); });
    }
    this.portals = (lv.portals || []).map(([o, i, id]) => ({ outC: this.at(o[0], o[1]), inC: this.at(i[0], i[1]), id })).filter((q) => q.outC && q.inC);
    (lv.keys || []).forEach(([r, c, reg]) => { const cl = this.at(r, c); if (cl) cl.key = { reg, got: false }; });
    this.disp = (lv.dispensers || []).map(([r, c], i) => ({ r, c, i, n: 0, pend: 0, next: 0 }));
    this.launch = (lv.launchers || []).map(([r, c], i) => ({ r, c, i, n: 0 }));
    this.fillToy = lv.fillToy;
    this.exits = [];
    for (let c = 0; c < COLS; c++) { let e = null; for (let r = R - 1; r >= 0; r--) if (this.cells[r][c]) { e = r; break; } this.exits[c] = e; }
    if (lv.exitCells) { this.exits = this.exits.map(() => null); lv.exitCells.forEach(([r, c]) => (this.exits[c] = r)); }
    this.fill();
  }
  piece(t, extra = {}) { return Object.assign({ id: ++this.uid, t, sp: null, carrot: false, tied: false }, extra); }
  rc() { const s = this.lv.spawn; return s ? s[Math.floor(this.rand() * s.length)] : Math.floor(this.rand() * 5); }
  at(r, c) { return r >= 0 && r < this.R && c >= 0 && c < COLS ? this.cells[r][c] : null; }
  all() { const a = []; for (const row of this.cells) for (const c of row) if (c) a.push(c); return a; }
  fenced(a, b) { return !!(this.fence && a && b && this.fence.has(a.r + ',' + a.c + '|' + b.r + ',' + b.c)); }
  isStatic(cell) { return !cell || cell.b || (cell.p && cell.p.tied); }
  color(p) { return !p || p.carrot ? -1 : !p.sp ? p.t : (p.sp === 'row' || p.sp === 'col') && p.dc >= 0 ? p.dc : -1; }
  isLine(p) { return p && (p.sp === 'row' || p.sp === 'col'); }
  emit(e) { this.ev.push(e); }
  wait(ms) { this.ev.push({ k: 'wait', ms }); }
  take() { const e = this.ev; this.ev = []; return e; }

  fill() {
    const g = this.lv.grid;
    if (g) {
      for (const cell of this.all()) {
        const d = g[cell.r][cell.c];
        if (d >= '0' && d <= '4') cell.p = this.piece(+d);
        else if (d >= 'a' && d <= 'e') cell.p = this.piece(d.charCodeAt(0) - 97, { tied: true });
        else if (d >= 'f' && d <= 'j') cell.p = this.piece(-1, { sp: 'row', dc: d.charCodeAt(0) - 102 });
        else if (d >= 'F' && d <= 'J') cell.p = this.piece(-1, { sp: 'col', dc: d.charCodeAt(0) - 70 });
        else if (d === 'K') cell.p = this.piece(-1, { carrot: true, payload: this.lv.payload || null });
      }
      return;
    }
    for (let tries = 0; tries < 60; tries++) {
      for (const cell of this.all()) if (!cell.b) cell.p = null;
      for (const cell of this.all()) {
        if (cell.b) continue;
        if (cell.ch === 'K') { cell.p = this.piece(-1, { carrot: true }); continue; }
        let t, k = 0;
        do { t = this.rc(); k++; } while (this.wouldMatch(cell, t) && k < 30);
        cell.p = this.piece(t, { tied: cell.ch === 'T' });
      }
      if (this.findMove()) break;
    }
  }
  wouldMatch(cell, t) {
    const { r, c } = cell, col = (rr, cc) => { const x = this.at(rr, cc); return x && x.p ? this.color(x.p) : -2; };
    if (col(r, c - 1) === t && col(r, c - 2) === t) return true;
    if (col(r - 1, c) === t && col(r - 2, c) === t) return true;
    if (col(r, c + 1) === t && col(r, c + 2) === t) return true;
    if (col(r + 1, c) === t && col(r + 2, c) === t) return true;
    if (col(r, c - 1) === t && col(r, c + 1) === t) return true;
    if (col(r - 1, c) === t && col(r + 1, c) === t) return true;
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) if (col(r + dr, c) === t && col(r, c + dc) === t && col(r + dr, c + dc) === t) return true;
    return false;
  }

  // ---------- matching ----------
  findGroups() {
    const R = this.R, runs = [];
    const scan = (len, get, d) => {
      for (let i = 0; i < (d === 'h' ? R : COLS); i++) {
        let j = 0;
        while (j < len) {
          const a = get(i, j), t = this.color(a?.p);
          if (t < 0 || a.b) { j++; continue; }
          let e = j;
          while (e + 1 < len) { const n = get(i, e + 1); if (!n || n.b || this.color(n.p) !== t || this.fenced(get(i, e), n)) break; e++; }
          if (e - j >= 2) { const cs = []; for (let k = j; k <= e; k++) cs.push(get(i, k)); runs.push({ d, cells: cs, t }); }
          j = e + 1;
        }
      }
    };
    scan(COLS, (r, c) => this.at(r, c), 'h');
    scan(R, (c, r) => this.at(r, c), 'v');
    const sq = [];
    for (let r = 0; r < R - 1; r++) for (let c = 0; c < COLS - 1; c++) {
      const a = [this.at(r, c), this.at(r, c + 1), this.at(r + 1, c), this.at(r + 1, c + 1)];
      if (a.some((x) => !x || x.b || !x.p)) continue;
      if (this.fence && (this.fenced(a[0], a[1]) || this.fenced(a[0], a[2]) || this.fenced(a[1], a[3]) || this.fenced(a[2], a[3]))) continue;
      const t = this.color(a[0].p);
      if (t >= 0 && a.every((x) => this.color(x.p) === t)) sq.push({ d: 's', cells: a, t });
    }
    const items = runs.concat(sq);
    if (!items.length) return [];
    const par = items.map((_, i) => i), f = (i) => (par[i] === i ? i : (par[i] = f(par[i])));
    const owner = new Map();
    items.forEach((it, i) => it.cells.forEach((cl) => { const k = cl.r * 9 + cl.c; if (owner.has(k)) par[f(i)] = f(owner.get(k)); else owner.set(k, i); }));
    const gm = new Map();
    items.forEach((it, i) => { const k = f(i); if (!gm.has(k)) gm.set(k, []); gm.get(k).push(it); });
    const groups = [];
    for (const its of gm.values()) {
      const set = new Map();
      its.forEach((it) => it.cells.forEach((cl) => set.set(cl.r * 9 + cl.c, cl)));
      const hs = its.filter((i) => i.d === 'h'), vs = its.filter((i) => i.d === 'v'), ss = its.filter((i) => i.d === 's');
      const maxL = Math.max(0, ...hs.concat(vs).map((i) => i.cells.length));
      let sp = null;
      if (maxL >= 5) sp = 'rainbow';
      else if (hs.length && vs.length) sp = 'bomb';
      else if (maxL === 4) sp = hs.some((i) => i.cells.length === 4) ? 'row' : 'col';
      else if (ss.length) sp = 'flyer';
      groups.push({ cells: [...set.values()], t: its[0].t, sp });
    }
    return groups;
  }
  movable(x) { return x && !x.b && x.p && !x.p.tied && !(x.p.carrot && this.lv.v5); }
  findMove() {
    const h = this.lv.hint;
    if (h && this.moves === this.lv.moves) {
      const a = this.at(h.from[0], h.from[1]), b = this.at(h.to[0], h.to[1]);
      if (a && b && a.p && b.p && !a.b && !b.b) return [a, b];
    }
    for (let r = 0; r < this.R; r++) for (let c = 0; c < COLS; c++) {
      const a = this.at(r, c);
      if (!this.movable(a)) continue;
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const b = this.at(r + dr, c + dc);
        if (!this.movable(b) || this.fenced(a, b)) continue;
        if (a.p.sp || b.p.sp) return [a, b];
        [a.p, b.p] = [b.p, a.p];
        const ok = this.localMatch(a) || this.localMatch(b);
        [a.p, b.p] = [b.p, a.p];
        if (ok) return [a, b];
      }
    }
    return null;
  }
  localMatch(cell) {
    const t = this.color(cell.p);
    if (t < 0) return false;
    const { r, c } = cell, col = (rr, cc) => { const x = this.at(rr, cc); return x && !x.b && x.p ? this.color(x.p) : -2; };
    const F = (r1, c1, r2, c2) => this.fenced(this.at(r1, c1), this.at(r2, c2));
    let h = 1;
    for (let k = c - 1; col(r, k) === t && !F(r, k, r, k + 1); k--) h++;
    for (let k = c + 1; col(r, k) === t && !F(r, k - 1, r, k); k++) h++;
    if (h >= 3) return true;
    let v = 1;
    for (let k = r - 1; col(k, c) === t && !F(k, c, k + 1, c); k--) v++;
    for (let k = r + 1; col(k, c) === t && !F(k - 1, c, k, c); k++) v++;
    if (v >= 3) return true;
    for (const [dr, dc] of [[-1, -1], [-1, 1], [1, -1], [1, 1]])
      if (col(r + dr, c) === t && col(r, c + dc) === t && col(r + dr, c + dc) === t && !F(r, c, r + dr, c) && !F(r, c, r, c + dc) && !F(r + dr, c, r + dr, c + dc) && !F(r, c + dc, r + dr, c + dc)) return true;
    return false;
  }

  // ---------- damage ----------
  addScore(n) { this.score += Math.round(n); }
  goalHit(k, t, cell) {
    if (k === 'piece') this.regions.forEach((Rg) => {
      if (!Rg.open && Rg.t === t && Rg.left > 0) {
        Rg.left--; this.emit({ k: 'region', reg: Rg, left: Rg.left });
        if (Rg.left === 0 && (!Rg.needKey || Rg.keyGot)) this.unlockQ.push(Rg);
      }
    });
    const g = this.goals.find((g) => g.k === k && (k !== 'piece' || g.t === t) && (k !== 'obj' || g.tok === t) && g.left > 0);
    if (!g) return;
    g.left--;
    this.emit({ k: 'goal', gi: this.goals.indexOf(g), cell: cell && { r: cell.r, c: cell.c } });
  }
  hitObj(o) {
    if (o.done || o.hitTag === this.tag) return;
    o.hitTag = this.tag; o.hp--; o.stage = Math.min(o.states.length - 1, o.stage + 1);
    this.addScore(150); this.emit({ k: 'obj', o, stage: o.stage });
    if (o.hp <= 0) { o.done = true; this.goalHit('obj', o.tok, o.cells[0]); this.rel.push(o); }
  }
  hitIce(cell) {
    const f = cell.ice;
    if (!f || f.hp <= 0 || f.tag === this.tag) return;
    f.tag = this.tag; f.hp--; this.addScore(50); this.emit({ k: 'ice', cell, hp: f.hp });
    if (f.hp <= 0) this.goalHit('ice', 0, cell);
  }
  hitFloor(cell) {
    const f = cell.fl;
    if (!f || f.hp <= 0 || f.tag === this.tag) return;
    f.tag = this.tag; f.hp--; this.mudCleared = true; this.addScore(50); this.emit({ k: 'mud', cell, hp: f.hp, nuis: !!f.nuis });
    if (f.hp <= 0 && !f.nuis) this.goalHit('mud', 0, cell);
  }
  keyGot(cell) {
    const k = cell.key;
    if (!k || k.got) return;
    k.got = true;
    if (this.lv.keyGoal) this.goalHit('obj', this.lv.keyGoal, cell);
    const Rg = this.regions[k.reg || 0];
    this.emit({ k: 'key', cell, reg: Rg });
    if (Rg) { Rg.keyGot = true; if (!Rg.open && Rg.left <= 0 && !this.unlockQ.includes(Rg)) this.unlockQ.push(Rg); }
  }
  fuel(cell) {
    const L = this.objs.filter((o) => o.mode === 'fill' && !o.done && o.fill < o.total);
    if (!L.length) return;
    const dist = (o) => Math.min(...o.cells.map((c) => Math.abs(c.r - cell.r) + Math.abs(c.c - cell.c)));
    L.sort((a, b) => dist(a) - dist(b) || a.r - b.r || a.c - b.c);
    const o = L[0];
    o.fill++;
    o.stage = o.fill >= o.total ? 2 : o.fill >= o.half ? 1 : 0;
    this.emit({ k: 'fill', o, fill: o.fill, stage: o.stage, from: { r: cell.r, c: cell.c } });
    if (o.fill >= o.total) { o.done = true; o.hp = 0; this.goalHit('obj', o.tok, o.cells[0]); this.rel.push(o); }
  }
  hitBlock(cell) {
    const b = cell.b;
    if (b.k === 'lock' || b.hitTag === this.tag) return;
    b.hitTag = this.tag; b.hp--;
    if (b.k === 'crate' && b.hp === 1) b.dmg = 1;
    this.addScore(100);
    if (b.hp <= 0) { cell.b = null; this.emit({ k: 'block', cell, kind: b.k, hp: 0, gone: true }); this.goalHit(b.k, 0, cell); }
    else this.emit({ k: 'block', cell, kind: b.k, hp: b.hp, dmg: b.dmg, gone: false });
  }
  damage(cell) {
    if (!cell) return;
    if (cell.b && cell.b.k === 'lock') return;
    if (cell.b && cell.b.k === 'obj') { if (cell.b.o.mode !== 'fill') this.hitObj(cell.b.o); return; }
    if (cell.b) { this.hitBlock(cell); return; }
    if (cell.fl) this.hitFloor(cell);
    if (cell.ice) this.hitIce(cell);
    if (cell.key && !cell.key.got) this.keyGot(cell);
    const p = cell.p;
    if (!p || p.dying) return;
    if (p.tied) {
      p.tied = false; this.emit({ k: 'untie', cell, p }); this.goalHit('tied', 0, cell);
      if (!this.lv.v5) { this.addScore(80); return; }
    }
    if (p.carrot) return;
    p.dying = true; cell.p = null;
    if (p.sp) {
      if (this.isLine(p) && p.dc >= 0) { this.goalHit('piece', p.dc, cell); if (this.fillToy != null && p.dc === this.fillToy) this.fuel(cell); }
      this.FQ.push({ p, cell });
      return;
    }
    this.emit({ k: 'pop', cell, p });
    this.addScore(60 * (1 + this.combo * 0.5));
    this.goalHit('piece', p.t, cell);
    if (this.fillToy != null && p.t === this.fillToy) this.fuel(cell);
  }
  areaBomb(r, c, rad) {
    const a = [];
    for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) if (rad <= 1 || Math.abs(dr) + Math.abs(dc) <= rad) a.push(this.at(r + dr, c + dc));
    return a.filter(Boolean);
  }
  flyerTarget(exclude) {
    const cands = [];
    for (const cell of this.all()) {
      if (exclude.includes(cell)) continue;
      let w = 0;
      if (cell.b) { if (this.goals.find((g) => g.k === cell.b.k && (g.k !== 'obj' || g.tok === cell.b.o.tok) && g.left > 0)) w = 10; }
      else if (cell.p && cell.p.tied) { if (this.goals.find((g) => g.k === 'tied' && g.left > 0)) w = 9; }
      else if (cell.p && !cell.p.sp && !cell.p.carrot) { if (this.goals.find((g) => g.k === 'piece' && g.t === cell.p.t && g.left > 0)) w = 4; }
      if (this.goals.find((g) => g.k === 'carrot' && g.left > 0)) { const a = this.at(cell.r - 1, cell.c); if (a && a.p && a.p.carrot && !cell.p?.carrot) w = Math.max(w, 8); }
      if (w) cands.push([w + this.rand(), cell]);
    }
    if (!cands.length) { const a = this.all().filter((c) => !exclude.includes(c) && (c.p || c.b)); return a[Math.floor(this.rand() * a.length)]; }
    cands.sort((a, b) => b[0] - a[0]);
    return cands[0][1];
  }
  fireAll() { while (this.FQ.length) { const batch = this.FQ; this.FQ = []; for (const { p, cell } of batch) this.fire(p, cell); } }
  fire(p, cell, opt = {}) {
    const { r, c } = cell;
    this.emit({ k: 'fire', sp: p.sp, cell: { r, c }, p: opt.keepEl ? null : p });
    if (p.sp === 'row' || p.sp === 'col') {
      for (let k = 0; k < (p.sp === 'row' ? COLS : this.R); k++) this.damage(p.sp === 'row' ? this.at(r, k) : this.at(k, c));
      this.wait(90);
    } else if (p.sp === 'bomb') {
      this.areaBomb(r, c, 2).forEach((x) => this.damage(x)); this.wait(120);
    } else if (p.sp === 'flyer') {
      [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([a, b]) => this.damage(this.at(r + a, c + b)));
      const tg = this.flyerTarget([cell]);
      if (tg) {
        this.emit({ k: 'fly', from: { r, c }, to: { r: tg.r, c: tg.c }, carry: opt.carry || null });
        this.wait(320);
        if (opt.carry) this.fire({ sp: opt.carry }, tg, { keepEl: 1 });
        else this.damage(tg);
      }
    } else if (p.sp === 'rainbow') {
      const t = opt.t != null ? opt.t : this.mostCommon();
      this.rainbowClear(cell, t);
    }
  }
  mostCommon() { const n = [0, 0, 0, 0, 0]; this.all().forEach((c) => { const t = this.color(c.p); if (t >= 0 && !c.b) n[t]++; }); return n.indexOf(Math.max(...n)); }
  rainbowClear(from, t, turnInto) {
    const targets = this.all().filter((c) => !c.b && c.p && this.color(c.p) === t);
    this.emit({ k: 'zap', from: { r: from.r, c: from.c }, to: targets.map((x) => ({ r: x.r, c: x.c })) });
    this.wait(220);
    if (turnInto) {
      targets.forEach((x) => { x.p.sp = turnInto === 'line' ? (this.rand() < 0.5 ? 'row' : 'col') : turnInto; x.p.dc = t; x.p.t = -1; this.emit({ k: 'morph', cell: x, p: x.p }); });
      this.wait(250);
    }
    targets.forEach((x) => this.damage(x));
  }

  // ---------- gravity ----------
  spawnFor(tgt) {
    const m = this.disp.find((x) => x.pend && x.r === tgt.r && x.c === tgt.c);
    if (!m) return null;
    const cols = this.lv.spawn, spec = { sp: m.next % 2 ? 'col' : 'row', dc: cols[m.next % cols.length] };
    m.pend = 0; m.next++;
    this.emit({ k: 'disp', m, n: m.n, pend: m.pend });
    return spec;
  }
  gravity() {
    let any = true, loops = 0;
    this.portals.forEach((q) => (q.used = false));
    while (any && loops++ < 120) {
      any = false;
      const moves = [], spawns = [], portEv = [];
      let portalMoved = false;
      for (let c = 0; c < COLS; c++) {
        let seg = [], top = true;
        const flush = () => {
          if (!seg.length) return;
          const ps = seg.filter((x) => x.p).map((x) => x.p), n = seg.length, empty = n - ps.length;
          const orig = new Map(seg.filter((x) => x.p).map((x) => [x.p, x]));
          for (let i = 0; i < ps.length; i++) { const tgt = seg[empty + i], p = ps[i]; if (orig.get(p) !== tgt) moves.push({ p, to: tgt }); tgt.p = p; }
          for (let i = 0; i < empty; i++) seg[i].p = null;
          let skipBelow = -1;
          const pin = seg.pin;
          if (pin && empty) {
            const o = pin.outC, q = o.p;
            if (!pin.used && q && !o.b && !q.tied && !q.carrot && !q.dying && q.portTag !== this.portTag && !seg.includes(o)) {
              o.p = null; seg[0].p = q; q.portTag = this.portTag; pin.used = true; portalMoved = true; skipBelow = 0;
              portEv.push({ k: 'portal', p: q, from: { r: o.r, c: o.c }, to: { r: seg[0].r, c: seg[0].c } });
            } else if (seg.feed) {
              const ab = seg.feed, q2 = ab.p;
              skipBelow = 0;
              if (q2 && !q2.dying) { ab.p = null; seg[0].p = q2; const sp = spawns.find((x) => x.p === q2); if (sp) sp.to = seg[0]; else moves.push({ p: q2, to: seg[0] }); }
            }
          }
          if ((pin ? seg.pinTop : top) && empty && !(pin && skipBelow === 0)) {
            for (let i = 0; i < empty; i++) {
              const tgt = seg[i];
              if (tgt.p || (skipBelow >= 0 && i > skipBelow)) continue;
              const sp0 = this.spawnFor(tgt);
              const p = sp0 ? this.piece(-1, sp0) : this.piece(this.rc());
              tgt.p = p;
              spawns.push({ p, to: tgt, fromR: seg[0].r - (empty - i) });
            }
          }
          seg = [];
        };
        for (let r = 0; r < this.R; r++) {
          const cell = this.cells[r][c];
          if (!cell) continue;
          if (this.isStatic(cell)) { flush(); top = false; continue; }
          if (this.fence && seg.length && this.fenced(seg[seg.length - 1], cell)) { flush(); top = true; }
          const pt = this.portals.length ? this.portals.find((x) => x.inC === cell) : null;
          if (pt) { flush(); const ab = r > 0 ? this.cells[r - 1][c] : null; seg.pin = pt; seg.feed = ab && !this.isStatic(ab) ? ab : null; seg.pinTop = !ab; top = true; }
          seg.push(cell);
        }
        flush();
      }
      const vertical = moves.length || spawns.length;
      if (portalMoved) any = true;
      if (vertical) {
        any = true;
        this.emit({ k: 'fall', moves: moves.map((m) => ({ id: m.p.id, r: m.to.r, c: m.to.c })), spawns: spawns.map((s) => ({ p: s.p, r: s.to.r, c: s.to.c, fromR: s.fromR })) });
      }
      portEv.forEach((e) => this.emit(e));
      if (!vertical) {
        const side = [];
        this.sideFlow(side);
        if (side.length) { any = true; this.emit({ k: 'fall', moves: side.map((m) => ({ id: m.p.id, r: m.to.r, c: m.to.c })), spawns: [] }); }
        else if (portalMoved) this.wait(220);
      }
      for (let c = 0; c < COLS; c++) {
        const r = this.exits[c];
        if (r == null) continue;
        const cell = this.cells[r][c];
        if (cell && cell.p && cell.p.carrot) {
          const p = cell.p; cell.p = null;
          this.emit({ k: 'deliver', cell, p });
          this.goalHit(p.payload ? 'obj' : 'carrot', p.payload || 0, cell);
          this.addScore(500); any = true;
        }
      }
    }
    const holes = this.all().filter((c) => !this.isStatic(c) && !c.p);
    if (holes.length) {
      const spawns = holes.map((c) => { const p = this.piece(this.rc()); c.p = p; return { p, r: c.r, c: c.c, fromR: null }; });
      this.emit({ k: 'fall', moves: [], spawns });
    }
  }
  sideFlow(moves) {
    const R = this.R, dist = [...Array(R)].map(() => Array(COLS).fill(1e9)), q = [];
    for (let c = 0; c < COLS; c++) {
      let prev = null;
      for (let r = 0; r < R; r++) {
        const cl = this.cells[r][c];
        if (!cl) continue;
        if (this.isStatic(cl)) break;
        if (prev && this.fenced(prev, cl)) break;
        dist[r][c] = 0; q.push(cl); prev = cl;
      }
    }
    while (q.length) {
      const u = q.shift();
      for (const [dr, dc] of [[1, 0], [1, -1], [1, 1], [0, -1], [0, 1]]) {
        const v = this.at(u.r + dr, u.c + dc);
        if (!v || this.isStatic(v)) continue;
        if (this.fence && (this.fenced(u, v) || (dr && dc && (this.fenced(u, this.at(u.r + dr, u.c)) || this.fenced(u, this.at(u.r, u.c + dc)))))) continue;
        if (dist[v.r][v.c] > dist[u.r][u.c] + 1) { dist[v.r][v.c] = dist[u.r][u.c] + 1; q.push(v); }
      }
    }
    const movedP = new Set();
    let ch = true;
    while (ch) {
      ch = false;
      for (let r = R - 1; r >= 0; r--) for (let c = 0; c < COLS; c++) {
        const e = this.at(r, c);
        if (!e || this.isStatic(e) || e.p || dist[r][c] === 0 || dist[r][c] >= 1e9) continue;
        let best = null;
        for (const [dr, dc] of [[-1, 0], [-1, -1], [-1, 1], [0, -1], [0, 1]]) {
          const n = this.at(r + dr, c + dc);
          if (!n || this.isStatic(n) || !n.p || movedP.has(n.p) || n.p.dying) continue;
          if ((n.p.carrot && this.lv.v5) || (this.fence && (this.fenced(n, e) || (dr && dc && (this.fenced(e, this.at(r + dr, c)) || this.fenced(e, this.at(r, c + dc))))))) continue;
          if (dist[n.r][n.c] < dist[r][c] && (!best || dist[n.r][n.c] < dist[best.r][best.c])) best = n;
        }
        if (best) { movedP.add(best.p); e.p = best.p; best.p = null; moves.push({ p: e.p, to: e }); ch = true; }
      }
    }
  }

  // ---------- turn flow ----------
  preGravity() {
    if (this.rel.length) {
      const L = this.rel.splice(0);
      this.wait(420);
      L.forEach((o) => { o.cells.forEach((c) => (c.b = null)); this.emit({ k: 'objGone', o }); });
    }
    if (this.unlockQ.length) {
      const Q = this.unlockQ.splice(0);
      for (const Rg of Q) { Rg.open = true; Rg.cells.forEach((c) => (c.b = c.b && c.b.k === 'lock' ? c.b.under : c.b)); this.emit({ k: 'unlock', reg: Rg }); }
      this.wait(350);
    }
  }
  resolve(swapCells = []) {
    this.combo = 0; this.portTag++;
    for (let guard = 0; guard < 400; guard++) {
      this.preGravity();
      this.tag++;
      const groups = this.findGroups();
      if (!groups.length && !this.FQ.length) {
        if (this.all().some((c) => !c.b && !c.p)) {
          this.gravity();
          if (this.all().some((c) => !c.b && !c.p) && this.findGroups().length === 0) break;
          continue;
        }
        break;
      }
      if (groups.length) {
        this.combo++;
        this.emit({ k: 'combo', n: this.combo });
        for (const g of groups) {
          let pos = g.cells.find((x) => swapCells.includes(x)) || g.cells[Math.floor(g.cells.length / 2)];
          if ((g.sp === 'row' || g.sp === 'col') && this.swipe && g.cells.some((x) => swapCells.includes(x))) g.sp = this.swipe === 'v' ? 'col' : 'row';
          if (g.sp && pos.p && pos.p.tied) pos = g.cells.find((x) => x.p && !x.p.tied) || null;
          const nb = new Set();
          g.cells.forEach((x) => DIRS4.forEach(([a, b]) => { const n = this.at(x.r + a, x.c + b); if (n && n.b && !this.fenced(x, n)) nb.add(n); }));
          const gc = this.color(g.cells[0].p);
          g.cells.forEach((x) => this.damage(x));
          nb.forEach((n) => this.damage(n));
          if (g.sp && pos && !pos.p && !pos.b) {
            const p = this.piece(-1, { sp: g.sp, dc: gc });
            pos.p = p;
            this.emit({ k: 'make', cell: pos, p });
          }
        }
      }
      this.wait(200);
      if (this.FQ.length) { this.fireAll(); this.wait(120); }
      swapCells = [];
      this.preGravity();
      this.gravity();
    }
  }
  // a player swipe; returns the event script (empty-ish when the swap is not allowed)
  swap(a, b, free = false) {
    if (this.over) return [];
    if (!this.movable(a) || !this.movable(b) || this.fenced(a, b) || Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return [];
    const pa = a.p, pb = b.p;
    this.swipe = a.r === b.r ? 'h' : 'v';
    a.p = pb; b.p = pa;
    this.emit({ k: 'swap', a: { r: a.r, c: a.c }, b: { r: b.r, c: b.c }, ids: [pa.id, pb.id] });
    const plainish = (p) => !p.sp || this.isLine(p);
    if ((pa.sp || pb.sp) && !(plainish(pa) && plainish(pb) && (this.localMatch(a) || this.localMatch(b)))) {
      if (!free) this.useMove();
      this.special2(b, a, pa, pb);
      this.resolve([]);
    } else if (this.localMatch(a) || this.localMatch(b)) {
      if (!free) this.useMove();
      this.resolve([a, b]);
    } else {
      a.p = pa; b.p = pb;
      this.emit({ k: 'unswap', a: { r: a.r, c: a.c }, b: { r: b.r, c: b.c }, ids: [pa.id, pb.id] });
      return this.take();
    }
    this.endTurn();
    return this.take();
  }
  special2(ca, cb, pa, pb) {
    this.tag++;
    const sa = pa.sp, sb = pb.sp;
    if (sa && sb) {
      const both = [sa, sb].sort().join('+');
      ca.p = null; cb.p = null; pa.dying = pb.dying = true;
      this.emit({ k: 'mega', cell: { r: cb.r, c: cb.c }, ps: [pa, pb], both });
      if (both === 'rainbow+rainbow') { for (const x of this.all()) this.damage(x); this.wait(150); }
      else if (sa === 'rainbow' || sb === 'rainbow') { const other = sa === 'rainbow' ? sb : sa; this.rainbowClear(cb, this.mostCommon(), other === 'row' || other === 'col' ? 'line' : other); }
      else if (this.isLine(pa) && this.isLine(pb)) { this.fire({ sp: 'row' }, cb, { keepEl: 1 }); this.fire({ sp: 'col' }, cb, { keepEl: 1 }); }
      else if (both.includes('bomb') && (both.includes('row') || both.includes('col'))) {
        for (const d of [-1, 0, 1]) {
          this.emit({ k: 'beam', cell: { r: cb.r + d, c: cb.c }, dir: 'row' }); this.emit({ k: 'beam', cell: { r: cb.r, c: cb.c + d }, dir: 'col' });
          for (let k = 0; k < COLS; k++) this.damage(this.at(cb.r + d, k));
          for (let k = 0; k < this.R; k++) this.damage(this.at(k, cb.c + d));
        }
        this.wait(150);
      } else if (both === 'bomb+bomb') { this.emit({ k: 'boom', cell: { r: cb.r, c: cb.c }, size: 3 }); this.areaBomb(cb.r, cb.c, 3).forEach((x) => this.damage(x)); this.wait(150); }
      else if (both.includes('flyer')) {
        const other = sa === 'flyer' ? sb : sa;
        if (other === 'flyer') for (let i = 0; i < 3; i++) this.fire({ sp: 'flyer' }, cb, { keepEl: 1 });
        else this.fire({ sp: 'flyer' }, cb, { keepEl: 1, carry: other });
      }
      this.fireAll();
      return;
    }
    const sp = sa ? pa : pb, cell = sa ? ca : cb, other = sa ? pb : pa;
    sp.dying = true; cell.p = null;
    if (sp.sp === 'rainbow') { const t = this.color(other); this.emit({ k: 'fire', sp: 'rainbow', cell: { r: cell.r, c: cell.c }, p: sp }); this.rainbowClear(cell, t >= 0 ? t : this.mostCommon()); }
    else this.fire(sp, cell);
    this.fireAll();
  }
  tapSpecial(cell) {
    if (this.over || !cell.p || !cell.p.sp || cell.b || cell.p.tied) return [];
    const p = cell.p;
    this.useMove(); this.tag++;
    p.dying = true; cell.p = null;
    this.fire(p, cell); this.fireAll(); this.resolve([]); this.endTurn();
    return this.take();
  }
  useMove() {
    this.moves--;
    this.emit({ k: 'moves', n: this.moves });
    this.paid = true; this.mudCleared = false;
    this.disp.forEach((m) => { if (m.pend) return; m.n++; if (m.n >= 3) { m.n = 0; m.pend = 1; } this.emit({ k: 'disp', m, n: m.n, pend: m.pend }); });
    this.launch.forEach((m) => { m.n++; this.emit({ k: 'launcher', m, n: m.n }); });
  }
  launchTarget(m) {
    const cells = this.all().filter((c) => !(c.b && c.b.k === 'lock') && !(c.p && c.p.carrot));
    const d = (c) => Math.abs(c.r - m.r) + Math.abs(c.c - m.c), pick = (a) => a.sort((x, y) => d(x) - d(y) || x.r - y.r || x.c - y.c)[0];
    const t1 = cells.filter((c) => (c.ice && c.ice.hp > 0) || (c.fl && c.fl.hp > 0));
    if (t1.length) return pick(t1);
    const t2 = cells.filter((c) => c.b && (c.b.k !== 'obj' || c.b.o.mode !== 'fill'));
    if (t2.length) return pick(t2);
    const t3 = cells.filter((c) => c.p && !c.b && !c.p.sp);
    return t3.length ? pick(t3) : null;
  }
  afterTurn() {
    if (this.goals.every((g) => g.left <= 0)) return;
    const L = this.launch.filter((m) => m.n >= 4).sort((a, b) => a.r - b.r || a.c - b.c);
    for (const m of L) {
      m.n = 0; this.emit({ k: 'launcher', m, n: 0 });
      const t = this.launchTarget(m);
      if (!t) continue;
      this.emit({ k: 'shot', from: { r: m.r, c: m.c }, to: { r: t.r, c: t.c } }); this.wait(300);
      this.tag++; this.damage(t); this.resolve([]);
    }
    const lv = this.lv;
    if (this.over || !(lv.spread || []).length || !this.paid) return;
    this.paid = false;
    if (this.mudCleared) return;
    if (!this.spreadSt) {
      this.spreadSt = lv.spread.map(([r, c]) => ({ r, c, n: 0 }));
      this.goalMud = new Set((lv.floor || []).map((f) => f[0] + ',' + f[1]));
      this.usedNuis = new Set();
    }
    const mk = new Set([...lv.spread.map((x) => x.join()), ...(lv.portals || []).flatMap((p) => [p[0].join(), p[1].join()])]);
    const path = new Set([...(lv.pathCells || []), ...(lv.exitCells || [])].map((x) => x.join()));
    for (const m of this.spreadSt) {
      if (m.n >= 3) continue;
      const el = this.all().filter((c) => !c.b && !(c.fl && c.fl.hp > 0) && !(c.ice && c.ice.hp > 0) && !c.key && !path.has(c.r + ',' + c.c) && !mk.has(c.r + ',' + c.c) && !(c.p && c.p.carrot) && !this.goalMud.has(c.r + ',' + c.c) && !this.usedNuis.has(c.r + ',' + c.c));
      const d = (c) => Math.abs(c.r - m.r) + Math.abs(c.c - m.c);
      el.sort((a, b) => d(a) - d(b) || a.r - b.r || a.c - b.c);
      const t = el[0];
      if (!t) continue;
      t.fl = { hp: 1, max: 1, nuis: true }; m.n++;
      this.usedNuis.add(t.r + ',' + t.c);
      this.emit({ k: 'spread', cell: t, m, n: m.n });
    }
  }
  endTurn() {
    if (this.over) return;
    this.afterTurn();
    if (this.goals.every((g) => g.left <= 0)) { this.over = true; this.won = true; this.emit({ k: 'won' }); return; }
    if (this.moves <= 0) { this.over = true; this.emit({ k: 'outOfMoves' }); return; }
    if (!this.findMove()) this.shuffle();
  }
  shuffle(manual = false) {
    this.emit({ k: 'noMoves', manual }); this.wait(600);
    const cs = this.all().filter((c) => !c.b && c.p && !c.p.tied && !c.p.carrot && !c.p.sp);
    for (let k = 0; k < 80; k++) {
      const ps = cs.map((c) => c.p);
      for (let i = ps.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [ps[i], ps[j]] = [ps[j], ps[i]]; }
      cs.forEach((c, i) => (c.p = ps[i]));
      if (!this.findGroups().length && this.findMove()) break;
    }
    this.emit({ k: 'shuffle', moves: cs.map((c) => ({ id: c.p.id, r: c.r, c: c.c })) });
    this.wait(380);
  }
  // extra moves bought after running out
  addMoves(n) { this.over = false; this.moves += n; this.emit({ k: 'moves', n: this.moves }); return this.take(); }
  // boosters: 0 Paw Tap (one cell), 1 Free Swap (any two neighbours), 2 Bomb, 3 Shuffle
  booster(k, a, b) {
    if (this.over) return [];
    this.tag++;
    if (k === 0) {
      if ((!a.p && !a.b) || (a.b && a.b.k === 'lock')) return [];
      this.emit({ k: 'paw', cell: { r: a.r, c: a.c } });
      this.damage(a); this.fireAll(); this.resolve([]);
    } else if (k === 2) {
      this.fire({ sp: 'bomb' }, a, { keepEl: 1 }); this.fireAll(); this.resolve([]);
    } else if (k === 1) {
      if (!a.p || a.p.tied || a.b || !b || !b.p || b.p.tied || b.b || Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return [];
      this.swipe = a.r === b.r ? 'h' : 'v';
      const pa = a.p, pb = b.p;
      a.p = pb; b.p = pa;
      this.emit({ k: 'swap', a: { r: a.r, c: a.c }, b: { r: b.r, c: b.c }, ids: [pa.id, pb.id] });
      if (pa.sp || pb.sp) this.special2(b, a, pa, pb);
      this.resolve([a, b]);
    } else if (k === 3) { this.shuffle(true); return this.take(); }
    this.endTurn();
    return this.take();
  }
  target3() { return this.lv.moves * 420; }
  stars() { const k = this.score / this.target3(); return k >= 1 ? 3 : k >= 0.65 ? 2 : 1; }
  // level complete: up to 10 leftover moves become line blasts, then every special on the board goes off
  finale() {
    let bonus = 0, n = Math.min(this.moves, 10);
    while (n-- > 0 && this.moves > 0) {
      const cs = this.all().filter((c) => !c.b && c.p && !c.p.sp && !c.p.tied && !c.p.carrot);
      if (!cs.length) break;
      const cl = cs[Math.floor(this.rand() * cs.length)];
      this.moves--; bonus++; this.addScore(300);
      cl.p.sp = this.rand() < 0.5 ? 'row' : 'col'; cl.p.dc = cl.p.t; cl.p.t = -1;
      this.emit({ k: 'moves', n: this.moves }); this.emit({ k: 'morph', cell: cl, p: cl.p, bonus }); this.wait(110);
    }
    this.tag++;
    this.all().filter((c) => c.p && c.p.sp).forEach((c) => { c.p.dying = true; this.FQ.push({ p: c.p, cell: c }); c.p = null; });
    this.fireAll();
    if (bonus) { this.moves = 0; this.emit({ k: 'moves', n: 0 }); }
    this.gravity();
    return this.take();
  }
}
