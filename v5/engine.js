const Q = new URLSearchParams(location.search);
let FAST = Q.has('fast');
const $ = (id) => document.getElementById(id);
const app = $('app');
let GEN = 0;
const wait = (ms) => {
  const g = GEN;
  return FAST
    ? Promise.resolve()
    : new Promise((r) =>
        setTimeout(() => {
          if (g === GEN) r();
        }, ms),
      );
};
const CS = (763 * 390) / 852 / 8,
  COLS = 8,
  SY = 1;
const PCOL = ['#f3e3c3', '#c8e03a', '#ee9a33', '#2b5bb8', '#e0302a'];
let SAVE = { stars: {}, boost: [3, 2, 1, 1], sound: 1 };
try {
  Object.assign(SAVE, JSON.parse(localStorage.getItem('gbb_play') || '{}'));
} catch (e) {}
function save() {
  try {
    /* never let an older copy of the save erase progress: keep the best result for every level */ let cur =
      {};
    try {
      cur = JSON.parse(localStorage.getItem('gbb_play') || '{}');
    } catch (e) {}
    const st = Object.assign({}, cur.stars || {});
    for (const k in SAVE.stars || {}) st[k] = Math.max(+st[k] || 0, +SAVE.stars[k] || 0);
    SAVE.stars = st;
    if (cur.tut) SAVE.tut = Object.assign({}, cur.tut, SAVE.tut || {});
    localStorage.setItem('gbb_play', JSON.stringify(SAVE));
  } catch (e) {}
}

// ================= sound =================

function snd(kind, v = 0) {
  if (!SAVE.sound || FAST || !window.BA) return;
  const M = { swap: 'swap', bad: 'badswap', win: 'win', boom: 'bomb' };
  if (kind == 'pop') {
    BA.play(v <= 1 ? 'match' : 'combo' + Math.min(7, v - 2), { gap: 30 });
    return;
  }
  if (M[kind]) BA.play(M[kind], { pan: V5Sound.pan });
}
function fx(name, o) {
  if (!FAST && window.GBB_RV) {
    const mood = { mega: 'surprise', special: 'surprise', lowmoves: 'concern', lose: 'disappointment' }[name];
    if (mood) GBB_RV.go(mood);
  }
  if (SAVE.sound && !FAST && window.BA) BA.play(name, o?.cell ? { ...o, pan: V5Sound.panC(o.cell) } : o);
}

const LEVELS = V5_LEVELS;
// ================= state =================
let S = null;
let uid = 0;
const rc = () => {
  const s = S && S.lv && S.lv.spawn;
  return s ? s[Math.floor(Math.random() * s.length)] : Math.floor(Math.random() * 5);
};
function newState(li) {
  const lv = LEVELS[li];
  const R = lv.rows.length;
  const st = {
    li,
    lv,
    R,
    cells: [],
    moves: lv.moves,
    score: 0,
    goals: lv.goals.map((g) => ({ ...g, left: g.n })),
    busy: false,
    over: false,
    combo: 0,
    sel: null,
    booster: -1,
    exits: [],
  };
  for (let r = 0; r < R; r++) {
    st.cells.push([]);
    for (let c = 0; c < COLS; c++) {
      const ch = lv.rows[r][c];
      if (ch == 'x') {
        st.cells[r].push(null);
        continue;
      }
      const cell = { r, c, p: null, b: null, ch };
      if (ch == 'C') cell.b = { k: 'crate', hp: 1 };
      if (ch == 'D') cell.b = { k: 'crate', hp: 2 };
      if (ch == 'S') cell.b = { k: 'dirt', hp: 1 };
      if (ch == 'L') cell.b = { k: 'dirt', hp: 2 };
      if (ch == 'U') cell.b = { k: 'cushion', hp: 3 };
      if (ch == 'u') cell.b = { k: 'cushion', hp: 2 };
      if (ch == 'v') cell.b = { k: 'cushion', hp: 1 };
      st.cells[r].push(cell);
    }
  }

  if (lv.pilot) {
    st.objs = [];
    st.rel = [];
    st.unlockQ = [];
    (lv.objs || []).forEach(([tok, r0, c0, h, w, hits, states, mode, total, half], i) => {
      const o = {
        i,
        tok,
        r: r0,
        c: c0,
        h,
        w,
        hp: hits,
        max: hits,
        stage: 0,
        states,
        cells: [],
        mode: mode || 'adj',
        total: total || 0,
        half: half || 0,
        fill: 0,
      };
      for (let r = r0; r < r0 + h; r++)
        for (let c = c0; c < c0 + w; c++) {
          const cl = st.cells[r][c];
          cl.b = { k: 'obj', o, hp: hits };
          o.cells.push(cl);
        }
      st.objs.push(o);
    });
    (lv.floor || []).forEach(([r, c, hp]) => {
      const cl = st.cells[r][c];
      if (cl) cl.fl = { hp, max: hp };
    });
    // V5 optional per-object initial fill (Pass 6): authored head start, no goal credit; a new state (Retry) re-reads the authored value
    (lv.fillInit || []).forEach(([r, c, f]) => {
      const o = st.objs.find((o) => o.r === r && o.c === c && o.mode === 'fill');
      if (o) {
        o.fill = Math.min(f, o.total - 1);
        o.stage = o.fill >= o.half ? 1 : 0;
      }
    });
    if (lv.v5) {
      st.cells.forEach((row) =>
        row.forEach((cl) => {
          if (cl && cl.b && cl.b.k == 'crate') {
            cl.b.hp = 2;
            cl.b.dmg = 0;
          }
        }),
      );
      (lv.crateDmg || []).forEach(([r, c]) => {
        const cl = st.cells[r] && st.cells[r][c];
        if (cl && cl.b && cl.b.k == 'crate') {
          cl.b.hp = 1;
          cl.b.dmg = 1;
        }
      });
    }
    st.regions = (lv.regions || []).map((R) => {
      const reg = {
        id: R.id,
        t: R.t,
        n: R.n,
        left: R.n,
        open: false,
        needKey: !!R.key,
        keyGot: false,
        cells: R.cells.map(([r, c]) => st.cells[r][c]).filter(Boolean),
      };
      reg.cells.forEach((cl) => {
        cl.b = { k: 'lock', reg, under: cl.b };
      });
      return reg;
    });
    (lv.ice || []).forEach(([r, c, hp]) => {
      const cl = st.cells[r][c];
      if (cl) cl.ice = { hp, max: hp };
    });
    if (lv.fences && lv.fences.length) {
      st.fence = new Set();
      lv.fences.forEach(([a, b]) => {
        st.fence.add(a[0] + ',' + a[1] + '|' + b[0] + ',' + b[1]);
        st.fence.add(b[0] + ',' + b[1] + '|' + a[0] + ',' + a[1]);
      });
    }
    st.portals = (lv.portals || [])
      .map(([o, i, id]) => ({
        outC: st.cells[o[0]] && st.cells[o[0]][o[1]],
        inC: st.cells[i[0]] && st.cells[i[0]][i[1]],
        id,
      }))
      .filter((q) => q.outC && q.inC);
    (lv.keys || []).forEach(([r, c, reg]) => {
      const cl = st.cells[r][c];
      if (cl) cl.key = { reg, got: false };
    });
    st.disp = (lv.dispensers || []).map(([r, c], i) => ({ r, c, i, n: 0, pend: 0, next: 0 }));
    st.launch = (lv.launchers || []).map(([r, c], i) => ({ r, c, i, n: 0 }));
    st.fillToy = lv.fillToy;
  }
  for (let c = 0; c < COLS; c++) {
    let e = null;
    for (let r = R - 1; r >= 0; r--) {
      if (st.cells[r][c]) {
        e = r;
        break;
      }
    }
    st.exits[c] = e;
  }
  if (lv.exitCells) {
    st.exits = st.exits.map(() => null);
    lv.exitCells.forEach(([r, c]) => (st.exits[c] = r));
  }
  return st;
}
const cellAt = (r, c) => (r >= 0 && r < S.R && c >= 0 && c < COLS ? S.cells[r][c] : null);
// V5 fences: a permanent divider between two orthogonal cells (only V5 preview levels have any)
const fenced = (a, b) => !!(S && S.fence && a && b && S.fence.has(a.r + ',' + a.c + '|' + b.r + ',' + b.c));
const isStatic = (cell) => !cell || cell.b || (cell.p && cell.p.tied);
// a striped (row/col) toy still counts as its own toy, so it matches with plain toys of the same kind
const colorOf = (p) =>
  !p || p.carrot ? -1 : !p.sp ? p.t : (p.sp == 'row' || p.sp == 'col') && p.dc >= 0 ? p.dc : -1;
const isLine = (p) => p && (p.sp == 'row' || p.sp == 'col');
function allCells() {
  const a = [];
  S.cells.forEach((row) =>
    row.forEach((c) => {
      if (c) a.push(c);
    }),
  );
  return a;
}

// ================= rendering =================
const board = $('board'),
  pcsEl = $('pcs');
function xy(r, c) {
  return [c * CS, r * CS];
}
function setPos(p, r, c, dur = 0, ease = 'cubic-bezier(.35,0,.65,1)') {
  const [x, y] = xy(r, c);
  p.x = x;
  p.y = y;
  const el = p.el;
  el.style.transition = dur && !FAST ? `transform ${dur}ms ${ease}` : 'none';
  el.style.setProperty('--t', `translate(${x}px,${y}px)`);
  el.style.transform = `translate(${x}px,${y}px)`;
}
function pieceEl(p) {
  const el = document.createElement('div');
  el.className = 'pc';
  el.style.width = el.style.height = CS + 'px';
  p.el = el;
  drawPiece(p);
  pcsEl.appendChild(el);
  return el;
}

function drawPiece(p) {
  if (p.sp) GBPILOT.pieceEffect(p);
  const A = 'a/v5/';
  if (p.blk && p.blk.k == 'cushion') {
    p.el.className = 'pc blk';
    const st = p.blk.hp >= 3 ? 'full' : p.blk.hp == 2 ? 'compressed' : 'worn';
    p.el.innerHTML = `<img src="${v5GoalAsset('v5/pilot_cushion_'+st)}">`;
    return;
  }
  if (p.blk && p.blk.k == 'crate') {
    p.el.className = 'pc blk';
    p.el.innerHTML = `<img src="${v5GoalAsset('v5/crate_'+(p.blk.hp < 2 || p.blk.dmg ? 'damaged' : 'intact'))}">`;
    return;
  }
  if (p.blk && p.blk.k == 'dirt') {
    p.el.className = 'pc blk';
    p.el.innerHTML = `<img src="${A}treat_blocker.webp">`;
    return;
  }
  if (p.carrot && p.payload) {
    const S = window.S_();
    p.el.className = 'pc payload';
    p.el.innerHTML =
      `<img src="${A}${(S && S.lv.payloadImg) || p.payload}.webp">` +
      (S && S.lv.payload
        ? `<span class="v5pchev"><img src="${A}optb2/delivery_payload_chevron.png"></span>`
        : '');
    return;
  }

  const src =
    GBPILOT.pieceSrc(p) ||
    A + 'optc/' + { bomb: 'bomb', rainbow: 'rainbow_ball', flyer: 'flyer' }[p.sp] + '.png?v=1';
  p.el.className = 'pc' + (p.sp ? ' sp' : '');
  p.el.innerHTML =
    '<img src="' + src + '">' + (p.tied ? '<img class="lsh v5leash" src="a/v5/leash_tangled.webp">' : '');
}
function makePiece(t, extra = {}) {
  return Object.assign({ id: ++uid, t, sp: null, carrot: false, tied: false }, extra);
}
window.relayout = () => {
  if (!S || !S.R) return;
  const t = boardTop(S.R);
  board.style.top = t + 'px';
  S.top = t;
};
function buildBoard() {
  const R = S.R,
    W = COLS * CS,
    H = R * CS;
  const top = boardTop(R);
  const left = window.G3LEFT;
  board.style.cssText = `left:${left}px;top:${top}px;width:${W}px;height:${H}px;transform:scaleY(${SY});transform-origin:0 0`;
  S.top = top;
  S.left = left;
  let t = '';
  for (let r = 0; r < R; r++)
    for (let c = 0; c < COLS; c++) {
      if (!S.cells[r][c]) continue;
      const v = (rr, cc) => !!cellAt(rr, cc);
      const up = !v(r - 1, c),
        dn = !v(r + 1, c),
        lf = !v(r, c - 1),
        rt = !v(r, c + 1);
      const rad = 14;
      t += `<div class="tile ${(r + c) % 2 ? 'a' : ''}" style="left:${c * CS}px;top:${r * CS}px;width:${CS}px;height:${CS}px;border-radius:${up && lf ? rad : 0}px ${up && rt ? rad : 0}px ${dn && rt ? rad : 0}px ${dn && lf ? rad : 0}px"></div>`;
    }
  $('tiles').innerHTML = t;
  pcsEl.innerHTML = '';
  $('exits').innerHTML = '';
  for (const cell of allCells()) {
    if (window.GBPILOT && cell.fl) GBPILOT.floorDraw(cell);
    {
      const bb = cell.b && cell.b.k == 'lock' ? cell.b.under : cell.b;
      if (bb && bb.k == 'obj') {
        if (window.GBPILOT && bb.o.r == cell.r && bb.o.c == cell.c) GBPILOT.objDraw(bb.o);
        continue;
      }
      if (bb) {
        const p = { id: ++uid, blk: bb };
        bb.el = null;
        cell.bp = p;
        pieceEl(p);
        bb.el = p.el;
        setPos(p, cell.r, cell.c);
      }
    }
  }
  drawExits();
}
function drawExits() {
  let e = '';
  if (S.goals.some((g) => g.k == 'carrot' && g.left > 0))
    for (let c = 0; c < COLS; c++) {
      const r = S.exits[c];
      if (r == null) continue;
      e += `<div class="exit" style="left:${c * CS + CS / 2 - 7}px;top:${(r + 1) * CS + 1}px"></div>`;
    }
  $('exits').innerHTML = e;
  $('exits').style.cssText = 'position:absolute;inset:0;overflow:visible';
}

// ================= fill =================
function wouldMatch(cell, t) {
  const r = cell.r,
    c = cell.c;
  const col = (rr, cc) => {
    const x = cellAt(rr, cc);
    return x && x.p ? colorOf(x.p) : -2;
  };
  if (col(r, c - 1) == t && col(r, c - 2) == t) return true;
  if (col(r - 1, c) == t && col(r - 2, c) == t) return true;
  if (col(r, c + 1) == t && col(r, c + 2) == t) return true;
  if (col(r + 1, c) == t && col(r + 2, c) == t) return true;
  if (col(r, c - 1) == t && col(r, c + 1) == t) return true;
  if (col(r - 1, c) == t && col(r + 1, c) == t) return true;
  for (const [dr, dc] of [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ])
    if (col(r + dr, c) == t && col(r, c + dc) == t && col(r + dr, c + dc) == t) return true;
  return false;
}
function initialFill() {
  if (S.lv.grid) {
    for (const cell of allCells()) {
      const d = S.lv.grid[cell.r][cell.c];
      if (d >= '0' && d <= '4') {
        cell.p = makePiece(+d);
        cell.p.cell = cell;
      } else if (d >= 'a' && d <= 'e') {
        cell.p = makePiece(d.charCodeAt(0) - 97, { tied: true });
        cell.p.cell = cell;
      } else if (d >= 'f' && d <= 'j') {
        cell.p = makePiece(-1, { sp: 'row', dc: d.charCodeAt(0) - 102 });
        cell.p.cell = cell;
      } else if (d >= 'F' && d <= 'J') {
        cell.p = makePiece(-1, { sp: 'col', dc: d.charCodeAt(0) - 70 });
        cell.p.cell = cell;
      } else if (d == 'K') {
        cell.p = makePiece(-1, { carrot: true, payload: S.lv.payload || null });
        cell.p.cell = cell;
      }
    }
    for (const cell of allCells())
      if (cell.p) {
        pieceEl(cell.p);
        setPos(cell.p, cell.r, cell.c);
      }
    return;
  }
  for (let tries = 0; tries < 60; tries++) {
    for (const cell of allCells()) {
      if (cell.b) continue;
      cell.p = null;
    }
    for (const cell of allCells()) {
      if (cell.b) continue;
      if (cell.ch == 'K') {
        cell.p = makePiece(-1, { carrot: true });
        continue;
      }
      let t,
        k = 0;
      do {
        t = rc();
        k++;
      } while (wouldMatch(cell, t) && k < 30);
      cell.p = makePiece(t, { tied: cell.ch == 'T' });
    }
    for (const cell of allCells()) if (cell.p) cell.p.cell = cell;
    if (findMove()) break;
  }
  for (const cell of allCells())
    if (cell.p) {
      pieceEl(cell.p);
      setPos(cell.p, cell.r, cell.c);
    }
}

// ================= matching =================
function findGroups() {
  const R = S.R,
    runs = [];
  for (let r = 0; r < R; r++) {
    let c = 0;
    while (c < COLS) {
      const t = colorOf(cellAt(r, c)?.p);
      if (t < 0 || cellAt(r, c).b) {
        c++;
        continue;
      }
      let e = c;
      while (
        e + 1 < COLS &&
        cellAt(r, e + 1) &&
        !cellAt(r, e + 1).b &&
        colorOf(cellAt(r, e + 1).p) == t &&
        !fenced(cellAt(r, e), cellAt(r, e + 1))
      )
        e++;
      if (e - c >= 2) {
        const cs = [];
        for (let k = c; k <= e; k++) cs.push(cellAt(r, k));
        runs.push({ d: 'h', cells: cs, t });
      }
      c = e + 1;
    }
  }
  for (let c = 0; c < COLS; c++) {
    let r = 0;
    while (r < R) {
      const t = colorOf(cellAt(r, c)?.p);
      if (t < 0 || cellAt(r, c).b) {
        r++;
        continue;
      }
      let e = r;
      while (
        e + 1 < R &&
        cellAt(e + 1, c) &&
        !cellAt(e + 1, c).b &&
        colorOf(cellAt(e + 1, c).p) == t &&
        !fenced(cellAt(e, c), cellAt(e + 1, c))
      )
        e++;
      if (e - r >= 2) {
        const cs = [];
        for (let k = r; k <= e; k++) cs.push(cellAt(k, c));
        runs.push({ d: 'v', cells: cs, t });
      }
      r = e + 1;
    }
  }
  const sq = [];
  for (let r = 0; r < R - 1; r++)
    for (let c = 0; c < COLS - 1; c++) {
      const a = [cellAt(r, c), cellAt(r, c + 1), cellAt(r + 1, c), cellAt(r + 1, c + 1)];
      if (a.some((x) => !x || x.b || !x.p)) continue;
      if (S.fence && (fenced(a[0], a[1]) || fenced(a[0], a[2]) || fenced(a[1], a[3]) || fenced(a[2], a[3])))
        continue;
      const t = colorOf(a[0].p);
      if (t < 0) continue;
      if (a.every((x) => colorOf(x.p) == t)) sq.push({ d: 's', cells: a, t });
    }
  const items = runs.concat(sq);
  if (!items.length) return [];
  // union items sharing a cell
  const par = items.map((_, i) => i);
  const f = (i) => (par[i] == i ? i : (par[i] = f(par[i])));
  const owner = new Map();
  items.forEach((it, i) =>
    it.cells.forEach((cl) => {
      const k = cl.r * 9 + cl.c;
      if (owner.has(k)) par[f(i)] = f(owner.get(k));
      else owner.set(k, i);
    }),
  );
  const gm = new Map();
  items.forEach((it, i) => {
    const k = f(i);
    if (!gm.has(k)) gm.set(k, []);
    gm.get(k).push(it);
  });
  const groups = [];
  for (const its of gm.values()) {
    const set = new Map();
    its.forEach((it) => it.cells.forEach((cl) => set.set(cl.r * 9 + cl.c, cl)));
    const hs = its.filter((i) => i.d == 'h'),
      vs = its.filter((i) => i.d == 'v'),
      ss = its.filter((i) => i.d == 's');
    const maxL = Math.max(0, ...hs.concat(vs).map((i) => i.cells.length));
    let sp = null;
    if (maxL >= 5) sp = 'rainbow';
    else if (hs.length && vs.length) sp = 'bomb';
    else if (maxL == 4) sp = hs.some((i) => i.cells.length == 4) ? 'row' : 'col';
    else if (ss.length) sp = 'flyer';
    groups.push({ cells: [...set.values()], t: its[0].t, sp, its });
  }
  GBPILOT.groups(groups);
  return groups;
}
function findMove() {
  const h = S.lv.hint;
  if (h && S.moves == S.lv.moves) {
    const a = S.cells[h.from[0]] && S.cells[h.from[0]][h.from[1]],
      b = S.cells[h.to[0]] && S.cells[h.to[0]][h.to[1]];
    if (a && b && a.p && b.p && !a.b && !b.b) return [a, b];
  }
  const R = S.R;
  const movable = (cell) => cell && !cell.b && cell.p && !cell.p.tied && !(cell.p.carrot && S.lv.v5);
  for (let r = 0; r < R; r++)
    for (let c = 0; c < COLS; c++) {
      const a = cellAt(r, c);
      if (!movable(a)) continue;
      for (const [dr, dc] of [
        [0, 1],
        [1, 0],
      ]) {
        const b = cellAt(r + dr, c + dc);
        if (!movable(b) || fenced(a, b)) continue;
        if (a.p.sp || b.p.sp) return [a, b];
        [a.p, b.p] = [b.p, a.p];
        const ok = localMatch(a) || localMatch(b);
        [a.p, b.p] = [b.p, a.p];
        if (ok) return [a, b];
      }
    }
  return null;
}
function localMatch(cell) {
  const t = colorOf(cell.p);
  if (t < 0) return false;
  const r = cell.r,
    c = cell.c;
  const col = (rr, cc) => {
    const x = cellAt(rr, cc);
    return x && !x.b && x.p ? colorOf(x.p) : -2;
  };
  const F = (r1, c1, r2, c2) => fenced(cellAt(r1, c1), cellAt(r2, c2));
  let h = 1;
  for (let k = c - 1; col(r, k) == t && !F(r, k, r, k + 1); k--) h++;
  for (let k = c + 1; col(r, k) == t && !F(r, k - 1, r, k); k++) h++;
  if (h >= 3) return true;
  let v = 1;
  for (let k = r - 1; col(k, c) == t && !F(k, c, k + 1, c); k--) v++;
  for (let k = r + 1; col(k, c) == t && !F(k - 1, c, k, c); k++) v++;
  if (v >= 3) return true;
  for (const [dr, dc] of [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ])
    if (
      col(r + dr, c) == t &&
      col(r, c + dc) == t &&
      col(r + dr, c + dc) == t &&
      !F(r, c, r + dr, c) &&
      !F(r, c, r, c + dc) &&
      !F(r + dr, c, r + dr, c + dc) &&
      !F(r, c + dc, r + dr, c + dc)
    )
      return true;
  return false;
}

// ================= damage / fx =================
const center = (cell) => [S.left + cell.c * CS + CS / 2, S.top + (cell.r * CS + CS / 2) * SY];

function particles(cell, color) {
  V5Sound.burst(cell, color);
  if (!FAST && cell && !/^#(f2c94c|bfe8ff|d9b27c)$/i.test(color)) GBB_BFX.burst(cell, cell.p || cell._lastP);
}

function goalHit(k, t, cell) {
  GBPILOT.countGate(k, t);
  const g = S.goals.find(
    (g) => g.k == k && (k != 'piece' || g.t == t) && (k != 'obj' || g.tok == t) && g.left > 0,
  );
  if (!g) return;
  g.left--;
  GBB_RV.sync();
  if (!FAST && cell) {
    const gi = $('g3gl').children[S.goals.indexOf(g)]?.querySelector('img');
    if (gi) {
      const [x, y] = center(cell);
      const src = goalImg(g);
      const im = document.createElement('img');
      im.src = `a/${src}.webp`;
      im.className = 'fly';
      im.style.cssText += `left:${x - 20}px;top:${y - 20}px;width:40px;height:40px`;
      app.appendChild(im);
      const gr = gi.getBoundingClientRect(),
        ar = app.getBoundingClientRect(),
        k2 = ar.width / 390;
      const tx = (gr.left - ar.left) / k2 + 23 - x,
        ty = (gr.top - ar.top) / k2 + 23 - y;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          im.style.transform = `translate(${tx}px,${ty}px) scale(.7)`;
        }),
      );
      setTimeout(() => {
        im.remove();
        drawGoals(S.goals.indexOf(g));
      }, 520);
    } else drawGoals();
  } else drawGoals();
}
let FQ = []; // specials to fire
function hitObj(o) {
  if (o.done || o.hitTag == S.tag) return;
  o.hitTag = S.tag;
  o.hp--;
  o.stage = Math.min(o.states.length - 1, o.stage + 1);
  addScore(150);
  fx('crate', { gap: 60 });
  o.cells.forEach((c) => {
    try {
      particles(c, '#f2c94c', 3);
    } catch (e) {}
  });
  window.GBPILOT && GBPILOT.objStage(o);
  if (o.hp <= 0) {
    o.done = true;
    goalHit('obj', o.tok, o.cells[0]);
    S.rel.push(o);
  }
}
function hitIce(cell) {
  const f = cell.ice;
  if (!f || f.hp <= 0 || f.tag == S.tag) return;
  f.tag = S.tag;
  f.hp--;
  addScore(50);
  window.GBPILOT && GBPILOT.iceDraw(cell);
  if (f.hp <= 0) {
    try {
      particles(cell, '#bfe8ff', 6);
    } catch (e) {}
    goalHit('ice', 0, cell);
  }
}
function hitFloor(cell) {
  const f = cell.fl;
  if (!f || f.hp <= 0 || f.tag == S.tag) return;
  f.tag = S.tag;
  f.hp--;
  S.mudCleared = true;
  addScore(50);
  window.GBPILOT && GBPILOT.floorDraw(cell);
  if (f.hp <= 0) {
    try {
      particles(cell, '#d9b27c', 6);
    } catch (e) {}
    if (!f.nuis) goalHit('mud', 0, cell);
  }
}
function damage(cell, src) {
  if (cell?.p) cell._lastP = cell.p;
  if (!cell) return;
  if (cell.b && cell.b.k == 'lock') return;
  if (cell.b && cell.b.k == 'obj') {
    if (cell.b.o.mode !== 'fill') hitObj(cell.b.o);
    return;
  }
  if (cell.b) {
    hitBlock(cell);
    return;
  }
  if (cell.fl) hitFloor(cell);
  if (cell.ice) hitIce(cell);
  if (cell.key && !cell.key.got && window.GBPILOT) GBPILOT.keyGot(cell);
  const p = cell.p;
  if (!p || p.dying) return;
  if (p.tied && S.lv.v5) {
    p.tied = false;
    fx('leash', { gap: 60, cell });
    goalHit('tied', 0, cell);
    window.GBPILOT && GBPILOT.leashPop && GBPILOT.leashPop(cell);
  }
  if (p.tied) {
    p.tied = false;
    drawPiece(p);
    fx('leash', { gap: 60, cell });
    particles(cell, '#e0302a', 5);
    goalHit('tied', 0, cell);
    addScore(80);
    return;
  }
  if (p.carrot) return;
  p.dying = true;
  cell.p = null;
  if (p.sp) {
    if (isLine(p) && p.dc >= 0) {
      goalHit('piece', p.dc, cell);
      if (S.fillToy != null && p.dc === S.fillToy && window.GBPILOT) GBPILOT.fuel(cell);
    }
    FQ.push({ p, cell });
    return;
  }
  popEl(p);
  particles(cell, PCOL[p.t]);
  addScore(60 * (1 + S.combo * 0.5));
  goalHit('piece', p.t, cell);
  if (S.fillToy != null && p.t === S.fillToy && window.GBPILOT) GBPILOT.fuel(cell);
}
function popEl(p) {
  if (GBPILOT.delayPop(p)) return;
  const el = p.el;
  if (FAST) {
    el.remove();
    return;
  }
  el.classList.add('pop');
  setTimeout(() => el.remove(), 240);
}
function hitBlock(cell) {
  const b = cell.b;
  if (b.k == 'lock' || b.hitTag == S.tag) return;
  b.hitTag = S.tag;
  b.hp--;
  if (b.k == 'crate' && b.hp == 1) b.dmg = 1;
  addScore(100);
  fx(b.k == 'crate' ? 'crate' : 'dirt', { gap: 60 });
  particles(cell, b.k == 'crate' ? '#c8873f' : '#8a5a2b', 7);
  if (b.hp <= 0) {
    const p = cell.bp;
    cell.b = null;
    cell.bp = null;
    popEl(p);
    goalHit(b.k, 0, cell);
  } else {
    drawPiece(cell.bp);
    const el = cell.bp.el;
    el.classList.remove('hit');
    void el.offsetWidth;
    el.classList.add('hit');
  }
}
function addScore(n) {
  S.score += Math.round(n);
  drawScore();
}

function beam(cell, dir) {
  if (!FAST) {
    fx('blast', { gap: 80, vol: 0.85 });
    GBB_FXO.beam(cell, dir);
  }
}
function ring(cell, size) {
  if (!FAST && size >= 150) {
    fx('boom', { gap: 120, vol: 0.9 });
    GBB_FXO.bomb(cell, size);
  }
}
function zap(a, b) {
  GBPILOT.zap(a, b);
}
function shake(n = 4) {
  if (FAST) return;
  app.animate(
    [
      { transform: `scale(var(--k,1)) translate(${n}px,0)` },
      { transform: `scale(var(--k,1)) translate(-${n}px,${n / 2}px)` },
      { transform: `scale(var(--k,1)) translate(0,0)` },
    ],
    { duration: 220 },
  );
}
const areaBomb = (r, c, rad) => {
  const a = [];
  for (let dr = -rad; dr <= rad; dr++)
    for (let dc = -rad; dc <= rad; dc++) {
      if (rad <= 1 || Math.abs(dr) + Math.abs(dc) <= rad) a.push(cellAt(r + dr, c + dc));
    }
  return a.filter(Boolean);
};
function flyerTarget(exclude) {
  const cands = [];
  for (const cell of allCells()) {
    if (exclude.includes(cell)) continue;
    let w = 0;
    if (cell.b) {
      const g = S.goals.find((g) => g.k == cell.b.k && (g.k != 'obj' || g.tok == cell.b.o.tok) && g.left > 0);
      if (g) w = 10;
    } else if (cell.p && cell.p.tied) {
      if (S.goals.find((g) => g.k == 'tied' && g.left > 0)) w = 9;
    } else if (cell.p && !cell.p.sp && !cell.p.carrot) {
      const g = S.goals.find((g) => g.k == 'piece' && g.t == cell.p.t && g.left > 0);
      if (g) w = 4;
    }
    if (S.goals.find((g) => g.k == 'carrot' && g.left > 0)) {
      const a = cellAt(cell.r - 1, cell.c);
      if (a && a.p && a.p.carrot && !cell.p?.carrot) w = Math.max(w, 8);
    }
    if (w) cands.push([w + Math.random(), cell]);
  }
  if (!cands.length) {
    const a = allCells().filter((c) => !exclude.includes(c) && (c.p || c.b));
    return a[Math.floor(Math.random() * a.length)];
  }
  cands.sort((a, b) => b[0] - a[0]);
  return cands[0][1];
}
async function fireAll() {
  while (FQ.length) {
    const batch = FQ;
    FQ = [];
    for (const { p, cell } of batch) {
      await fire(p, cell);
    }
  }
}
async function fire(p, cell, opt = {}) {
  if (!FAST && p.el && !opt.keepEl && /^(row|col|bomb)$/.test(p.sp)) GBB_BFX.origin(p, cell);
  const r = cell.r,
    c = cell.c;
  if (p.sp !== 'flyer')
    fx(p.sp == 'bomb' ? 'bomb' : p.sp == 'rainbow' ? 'rainbow' : p.sp == 'flyer' ? 'swap' : 'striped', {
      gap: 70,
      cell,
    });
  if (p.el && !opt.keepEl) popEl(p);
  if (p.sp == 'row' || p.sp == 'col') {
    beam(cell, p.sp);
    for (let k = 0; k < (p.sp == 'row' ? COLS : S.R); k++)
      damage(p.sp == 'row' ? cellAt(r, k) : cellAt(k, c));
    await wait(90);
  } else if (p.sp == 'bomb') {
    ring(cell, 230);
    shake(5);
    areaBomb(r, c, 2).forEach((x) => damage(x));
    await wait(120);
  } else if (p.sp == 'flyer') {
    [
      [0, 0],
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ].forEach(([a, b]) => damage(cellAt(r + a, c + b)));
    const tg = flyerTarget([cell]);
    if (tg) {
      await flyAnim(cell, tg, opt.carry || 'flyer');
      if (opt.carry) {
        await fire({ sp: opt.carry }, tg, { keepEl: 1 });
      } else {
        ring(tg, 70);
        damage(tg);
      }
    }
  } else if (p.sp == 'rainbow') {
    const t = opt.t != null ? opt.t : mostCommon();
    await rainbowClear(cell, t);
  }
}
async function flyAnim(a, b, img) {
  if (FAST) return;
  fx('flyer_travel', { pan0: V5Sound.panC(a) * 1.2, pan1: V5Sound.panC(b) * 1.2, panDur: 0.31 });
  await GBPILOT.fly(a, b, img);
  fx('flyer_impact', { pan: V5Sound.panC(b) });
}
function mostCommon() {
  const n = [0, 0, 0, 0, 0];
  allCells().forEach((c) => {
    const t = colorOf(c.p);
    if (t >= 0 && !c.b) n[t]++;
  });
  return n.indexOf(Math.max(...n));
}
async function rainbowClear(from, t, turnInto) {
  const targets = allCells().filter((c) => !c.b && c.p && colorOf(c.p) == t);
  targets.forEach((x) => zap(from, x));
  await wait(220);
  if (turnInto) {
    targets.forEach((x) => {
      x.p.sp = turnInto == 'line' ? (Math.random() < 0.5 ? 'row' : 'col') : turnInto;
      x.p.dc = t;
      x.p.t = -1;
      drawPiece(x.p);
    });
    await wait(250);
    targets.forEach((x) => damage(x));
  } else targets.forEach((x) => damage(x));
}

// ================= gravity =================
async function gravity() {
  let any = true,
    loops = 0;
  (S.portals || []).forEach((q) => (q.used = false));
  GBPILOT.portal();
  while (any && loops++ < 120) {
    any = false;
    const moves = [];
    let portalMoved = false;
    // vertical
    for (let c = 0; c < COLS; c++) {
      let seg = [],
        top = true;
      const flush = () => {
        if (!seg.length) return;
        const ps = seg.filter((x) => x.p).map((x) => x.p);
        const n = seg.length;
        const empty = n - ps.length;
        for (let i = 0; i < ps.length; i++) {
          const tgt = seg[empty + i];
          const p = ps[i];
          if (p.cell !== tgt) {
            moves.push(p);
          }
          tgt.p = p;
          p.cell = tgt;
        }
        for (let i = 0; i < empty; i++) {
          seg[i].p = null;
        }
        let skipBelow = -1;
        const pin = seg.pin;
        // V5 portals (Balancing Pass 3): a portal_in always starts its own falling segment; when it is vacant it takes one eligible toy from its paired portal_out first
        // (once per pair per refill wave, once per toy per cascade, never overwriting), otherwise it is fed from the cell directly above (interior) or refilled (top of a board section)
        if (pin && empty) {
          const o = pin.outC,
            q = o.p;
          if (
            !pin.used &&
            q &&
            !o.b &&
            !q.tied &&
            !q.carrot &&
            !q.dying &&
            q.portTag !== S.portTag &&
            !seg.includes(o)
          ) {
            o.p = null;
            seg[0].p = q;
            q.cell = seg[0];
            q.portTag = S.portTag;
            pin.used = true;
            GBPILOT.portal();
            S.portN = (S.portN || 0) + 1;
            portalMoved = true;
            skipBelow = 0;
            setPos(q, seg[0].r, seg[0].c);
            if (!FAST) {
              try {
                q.el.animate(
                  [
                    { opacity: 0, transform: q.el.style.transform + ' scale(.3)' },
                    { opacity: 1, transform: q.el.style.transform },
                  ],
                  { duration: 220 },
                );
              } catch (e) {}
            }
          } else if (seg.feed) {
            const ab = seg.feed,
              q2 = ab.p;
            skipBelow = 0;
            if (q2 && !q2.dying) {
              ab.p = null;
              seg[0].p = q2;
              q2.cell = seg[0];
              moves.push(q2);
            }
          }
        }
        if ((pin ? seg.pinTop : top) && empty && !(pin && skipBelow === 0)) {
          for (let i = 0; i < empty; i++) {
            const tgt = seg[i];
            if (tgt.p || (skipBelow >= 0 && i > skipBelow)) continue;
            const sp0 = window.GBPILOT && GBPILOT.spawnFor ? GBPILOT.spawnFor(tgt) : null;
            const p = sp0 ? makePiece(-1, sp0) : makePiece(rc());
            pieceEl(p);
            const sr = seg[0].r - (empty - i);
            setPos(p, sr, c);
            tgt.p = p;
            p.cell = tgt;
            moves.push(p);
          }
        }
        seg = [];
      };
      for (let r = 0; r < S.R; r++) {
        const cell = S.cells[r][c];
        if (!cell) continue;
        if (isStatic(cell)) {
          flush();
          top = false;
          continue;
        }
        if (S.fence && seg.length && fenced(seg[seg.length - 1], cell)) {
          flush();
          top = true;
        }
        const pt = S.portals && S.portals.length ? S.portals.find((x) => x.inC === cell) : null;
        if (pt) {
          flush();
          const ab = r > 0 ? S.cells[r - 1][c] : null;
          seg.pin = pt;
          seg.feed = ab && !isStatic(ab) ? ab : null;
          seg.pinTop = !ab;
          top = true;
        }
        seg.push(cell);
      }
      flush();
    }
    // side/diagonal flow toward cells that can't be fed from above
    if (!moves.length) {
      const R = S.R,
        dist = [...Array(R)].map(() => Array(COLS).fill(1e9)),
        q = [];
      for (let c = 0; c < COLS; c++) {
        let prev = null;
        for (let r = 0; r < R; r++) {
          const cl = S.cells[r][c];
          if (!cl) continue;
          if (isStatic(cl)) break;
          if (prev && fenced(prev, cl)) break;
          dist[r][c] = 0;
          q.push(cl);
          prev = cl;
        }
      }
      while (q.length) {
        const u = q.shift();
        for (const [dr, dc] of [
          [1, 0],
          [1, -1],
          [1, 1],
          [0, -1],
          [0, 1],
        ]) {
          const v = cellAt(u.r + dr, u.c + dc);
          if (!v || isStatic(v)) continue;
          if (
            S.fence &&
            (fenced(u, v) ||
              (dr && dc && (fenced(u, cellAt(u.r + dr, u.c)) || fenced(u, cellAt(u.r, u.c + dc)))))
          )
            continue;
          if (dist[v.r][v.c] > dist[u.r][u.c] + 1) {
            dist[v.r][v.c] = dist[u.r][u.c] + 1;
            q.push(v);
          }
        }
      }
      const movedP = new Set();
      let ch2 = true;
      while (ch2) {
        ch2 = false;
        for (let r = R - 1; r >= 0; r--)
          for (let c = 0; c < COLS; c++) {
            const e = cellAt(r, c);
            if (!e || isStatic(e) || e.p || dist[r][c] == 0 || dist[r][c] >= 1e9) continue;
            let best = null;
            for (const [dr, dc] of [
              [-1, 0],
              [-1, -1],
              [-1, 1],
              [0, -1],
              [0, 1],
            ]) {
              const n = cellAt(r + dr, c + dc);
              if (!n || isStatic(n) || !n.p || movedP.has(n.p) || n.p.dying) continue;
              if (
                (n.p.carrot && S.lv.v5) ||
                (S.fence &&
                  (fenced(n, e) ||
                    (dr && dc && (fenced(e, cellAt(r + dr, c)) || fenced(e, cellAt(r, c + dc))))))
              )
                continue;
              if (dist[n.r][n.c] < dist[r][c] && (!best || dist[n.r][n.c] < dist[best.r][best.c])) best = n;
            }
            if (best) {
              movedP.add(best.p);
              e.p = best.p;
              best.p = null;
              e.p.cell = e;
              moves.push(e.p);
              ch2 = true;
            }
          }
      }
    }
    if (portalMoved) {
      any = true;
      if (!moves.length) await wait(FAST ? 0 : 220);
    }
    if (moves.length) {
      any = true;
      let maxd = 0;
      void pcsEl.offsetWidth;
      for (const p of moves) {
        const cl = p.cell;
        const [x, y] = xy(cl.r, cl.c);
        const d = Math.hypot(x - p.x, y - p.y) / CS;
        const dur = Math.round(110 + 70 * Math.sqrt(d));
        maxd = Math.max(maxd, dur);
        setPos(p, cl.r, cl.c, dur, 'cubic-bezier(.5,0,.85,.6)');
        if (!FAST) {
          const el = p.el;
          setTimeout(() => {
            el.classList.remove('land');
            void el.offsetWidth;
            el.classList.add('land');
          }, dur);
        }
      }
      await wait(maxd);
    }
    // carrots reaching exit
    for (let c = 0; c < COLS; c++) {
      const r = S.exits[c];
      if (r == null) continue;
      const cell = S.cells[r][c];
      if (cell && cell.p && cell.p.carrot) {
        const p = cell.p;
        cell.p = null;
        p.el.style.transition = 'transform .3s,opacity .3s';
        p.el.style.opacity = 0;
        p.el.style.transform += ' translateY(30px)';
        setTimeout(() => p.el.remove(), 320);
        goalHit(p.payload ? 'obj' : 'carrot', p.payload || 0, cell);
        addScore(500);
        any = true;
        fx('special');
      }
    }
    if (any) await wait(20);
  }
  // seal-off failsafe: any empty cell that can't be reached gets a fresh piece
  const holes = allCells().filter((c) => !isStatic(c) && !c.p);
  if (holes.length) {
    holes.forEach((c) => {
      const p = makePiece(rc());
      pieceEl(p);
      setPos(p, c.r, c.c);
      c.p = p;
      p.cell = c;
      if (!FAST)
        p.el.animate(
          [
            { opacity: 0, transform: p.el.style.transform + ' scale(.2)' },
            { opacity: 1, transform: p.el.style.transform },
          ],
          { duration: 250 },
        );
    });
    await wait(250);
  }
  drawExits();
}

// ================= turn flow =================
async function resolve(swapCells = []) {
  S.combo = 0;
  S.portTag = (S.portTag || 0) + 1;
  while (true) {
    if (window.GBPILOT) await GBPILOT.preGravity();
    S.tag = (S.tag || 0) + 1;
    const groups = findGroups();
    if (!groups.length && !FQ.length) {
      if (allCells().some((c) => !c.b && !c.p)) {
        await gravity();
        if (allCells().some((c) => !c.b && !c.p) && findGroups().length == 0) break;
        continue;
      }
      break;
    }
    if (groups.length) {
      S.combo++;
      snd('pop', S.combo);
      for (const g of groups) {
        let pos = g.cells.find((x) => swapCells.includes(x)) || g.cells[Math.floor(g.cells.length / 2)];
        // a striped toy made by your swipe points the way you swiped: up/down swipe = up/down stripes
        if ((g.sp == 'row' || g.sp == 'col') && S.swipe && g.cells.some((x) => swapCells.includes(x)))
          g.sp = S.swipe == 'v' ? 'col' : 'row';
        if (g.sp && pos.p && pos.p.tied) pos = g.cells.find((x) => x.p && !x.p.tied) || null;
        // neighbors blockers
        const nb = new Set();
        g.cells.forEach((x) =>
          [
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
          ].forEach(([a, b]) => {
            const n = cellAt(x.r + a, x.c + b);
            if (n && n.b && !fenced(x, n)) nb.add(n);
          }),
        );
        g._c = colorOf(g.cells[0].p);
        g.cells.forEach((x) => damage(x));
        nb.forEach((n) => damage(n));
        if (g.sp && pos && !pos.p && !pos.b) {
          fx('special', { cell: pos });
          if (Math.random() < 0.1) fx('rambo_bark2', { delay: 0.25, gap: 18000 });
          const p = makePiece(-1, { sp: g.sp, dc: g._c });
          pieceEl(p);
          setPos(p, pos.r, pos.c);
          pos.p = p;
          p.cell = pos;
          p.el.animate(
            [
              { transform: p.el.style.transform + ' scale(0)' },
              { transform: p.el.style.transform + ' scale(1.3)' },
              { transform: p.el.style.transform },
            ],
            { duration: FAST ? 1 : 300 },
          );
        }
      }
      if (S.combo == 3 && Math.random() < 0.5) {
        fx('voice_m6', { delay: 0.1, gap: 22000 });
      }
      if (S.combo == 5) fx('rambo_double', { delay: 0.1, gap: 12000 });
      if (S.combo >= 4) comboText(S.combo >= 6 ? 'BOBO-TASTIC!' : S.combo >= 5 ? 'PAWSOME!' : 'GOOD BOY!');
    }
    await wait(200);
    if (FQ.length) {
      await fireAll();
      await wait(120);
    }
    swapCells = [];
    if (window.GBPILOT) await GBPILOT.preGravity();
    await gravity();
  }
}
function pick(a) {
  return a[Math.floor(Math.random() * a.length)];
}

function comboText(t) {
  if (!FAST) GBB_RV.go('surprise');
}
async function trySwap(a, b, free = false) {
  if (S.busy || S.over) return;
  const mov = (x) => x && !x.b && x.p && !x.p.tied && !(x.p.carrot && S.lv.v5);
  if (!mov(a) || !mov(b) || fenced(a, b)) return;
  S.busy = true;
  clearSel();
  hintStop();
  const pa = a.p,
    pb = b.p;
  snd('swap');
  S.swipe = a.r == b.r ? 'h' : 'v';
  a.p = pb;
  b.p = pa;
  pa.cell = b;
  pb.cell = a;
  setPos(pa, b.r, b.c, 160);
  setPos(pb, a.r, a.c, 160);
  await wait(170);
  let used = false;
  // two specials, or a bomb/plane/rainbow, go off together; a striped toy next to plain toys matches like any toy
  const plainish = (p) => !p.sp || isLine(p);
  if ((pa.sp || pb.sp) && !(plainish(pa) && plainish(pb) && (localMatch(a) || localMatch(b)))) {
    used = true;
    if (!free) useMove();
    await special2(b, a, pa, pb);
    await resolve([]);
  } else if (localMatch(a) || localMatch(b)) {
    used = true;
    if (!free) useMove();
    await resolve([a, b]);
  } else {
    snd('bad');
    a.p = pa;
    b.p = pb;
    pa.cell = a;
    pb.cell = b;
    setPos(pa, a.r, a.c, 160);
    setPos(pb, b.r, b.c, 160);
    await wait(170);
  }
  S.busy = false;
  if (used) await endTurn();
}
async function special2(ca, cb, pa, pb) {
  GBPILOT.combo(cb, pa, pb); // pa now at ca, pb at cb
  S.tag++;
  const sa = pa.sp,
    sb = pb.sp;
  if (sa && sb) {
    const both = [sa, sb].sort().join('+');
    ca.p = null;
    cb.p = null;
    pa.dying = pb.dying = true;
    popEl(pa);
    popEl(pb);
    comboText('MEGA COMBO!');
    fx('mega');
    fx('rambo_triple', { delay: 0.35, gap: 10000 });
    if (both == 'rainbow+rainbow') {
      ring(cb, 500);
      shake(8);
      for (const x of allCells()) x.b ? damage(x) : damage(x);
      await wait(150);
    } else if (sa == 'rainbow' || sb == 'rainbow') {
      const other = sa == 'rainbow' ? sb : sa;
      const t = mostCommon();
      await rainbowClear(cb, t, other == 'row' || other == 'col' ? 'line' : other);
    } else if ((sa == 'row' || sa == 'col') && (sb == 'row' || sb == 'col')) {
      await fire({ sp: 'row' }, cb, { keepEl: 1 });
      await fire({ sp: 'col' }, cb, { keepEl: 1 });
    } else if (both.includes('bomb') && (both.includes('row') || both.includes('col'))) {
      for (const d of [-1, 0, 1]) {
        const rr = cellAt(cb.r + d, cb.c) || { r: cb.r + d, c: cb.c };
        const cc = { r: cb.r, c: cb.c + d };
        beam({ r: cb.r + d, c: cb.c }, 'row');
        beam({ r: cb.r, c: cb.c + d }, 'col');
        for (let k = 0; k < COLS; k++) damage(cellAt(cb.r + d, k));
        for (let k = 0; k < S.R; k++) damage(cellAt(k, cb.c + d));
      }
      await wait(150);
    } else if (both == 'bomb+bomb') {
      ring(cb, 360);
      shake(8);
      areaBomb(cb.r, cb.c, 3).forEach((x) => damage(x));
      await wait(150);
    } else if (both.includes('flyer')) {
      const other = sa == 'flyer' ? sb : sa;
      if (other == 'flyer') {
        for (let i = 0; i < 3; i++) await fire({ sp: 'flyer' }, cb, { keepEl: 1 });
      } else await fire({ sp: 'flyer' }, cb, { keepEl: 1, carry: other });
    }
    await fireAll();
    return;
  }
  const sp = sa ? pa : pb,
    cell = sa ? ca : cb,
    other = sa ? pb : pa;
  sp.dying = true;
  cell.p = null;
  if (sp.sp == 'rainbow') {
    const t = colorOf(other);
    popEl(sp);
    await rainbowClear(cell, t >= 0 ? t : mostCommon());
  } else await fire(sp, cell);
  await fireAll();
}
async function tapSpecial(cell) {
  if (S.busy || S.over) return;
  const p = cell.p;
  S.busy = true;
  clearSel();
  hintStop();
  useMove();
  S.tag++;
  p.dying = true;
  cell.p = null;
  await fire(p, cell);
  await fireAll();
  await resolve([]);
  S.busy = false;
  await endTurn();
}
function useMove() {
  S.moves--;
  drawMoves();
  if (window.GBPILOT && GBPILOT.paidMove) GBPILOT.paidMove();
}
async function endTurn() {
  if (S.over) return;
  if (window.GBPILOT && GBPILOT.afterTurn) await GBPILOT.afterTurn();
  if (S.goals.every((g) => g.left <= 0)) {
    await win();
    return;
  }
  if (S.moves <= 0) {
    lose();
    return;
  }
  if (S.moves == 5) {
    fx('lowmoves');
  }
  if (!findMove()) {
    await shuffle();
  }
  hintArm();
}
async function shuffle(manual = false) {
  S.busy = true;
  if (!manual && !FAST) GBPILOT.noMoves();
  await wait(600);
  const cs = allCells().filter((c) => !c.b && c.p && !c.p.tied && !c.p.carrot && !c.p.sp);
  for (let k = 0; k < 80; k++) {
    const ps = cs.map((c) => c.p);
    for (let i = ps.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ps[i], ps[j]] = [ps[j], ps[i]];
    }
    cs.forEach((c, i) => {
      c.p = ps[i];
      ps[i].cell = c;
    });
    if (!findGroups().length && findMove()) break;
  }
  cs.forEach((c) => setPos(c.p, c.r, c.c, 350));
  await wait(380);
  S.busy = false;
}

// ================= HUD =================

function drawMoves() {
  G3.draw();
  GBB_RV.sync();
}
function drawGoals() {
  G3.draw();
  GBPILOT.goalDone();
}
function drawBoosters() {
  G3.draw();
  GBPILOT.boosterHint();
}
function goalImg(g) {
  return GBPILOT.goalSrc(g);
}
let starCount = 0;
function drawScore() {
  const count = [0.35, 0.65, 0.97].filter((n) => S.score >= target3() * n).length;
  if (!S.over && count > starCount) fx('star');
  starCount = count;
}

function target3() {
  return S.lv.moves * 420;
}
async function useBooster(k) {
  if (!S || S.busy || S.over) return;
  if (S.booster == k) {
    S.booster = -1;
    drawBoosters();
    return;
  }
  if (!SAVE.boost[k]) {
    window.gpBuy && gpBuy(k);
    return;
  }
  if (k == 3) {
    GBPILOT.shuffleEffect();
    SAVE.boost[k]--;
    save();
    drawBoosters();
    await shuffle(true);
    hintArm();
    return;
  }
  S.booster = k;
  S.bsel = null;
  drawBoosters();
}
function boosterDone() {
  SAVE.boost[S.booster]--;
  save();
  S.booster = -1;
  drawBoosters();
}

// ================= input =================
let down = null;
function cellFromPt(e) {
  const rc = board.getBoundingClientRect();
  const k = rc.width / (COLS * CS),
    ky = rc.height / (S.R * CS);
  const x = (e.clientX - rc.left) / k,
    y = (e.clientY - rc.top) / ky;
  const c = Math.floor(x / CS),
    r = Math.floor(y / CS);
  return cellAt(r, c);
}
board.addEventListener('pointerdown', (e) => {
  if (!S || S.busy || S.over) return;
  const cell = cellFromPt(e);
  if (!cell) return;
  try {
    board.setPointerCapture(e.pointerId);
  } catch (_) {}
  down = { cell, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
  hintStop();
});
addEventListener('pointercancel', () => {
  down = null;
});
document.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches.length < 2) e.preventDefault();
  },
  { passive: false },
);
document.addEventListener('gesturestart', (e) => e.preventDefault());
addEventListener('pointermove', (e) => {
  if (!down || down.moved || S.booster >= 0) return;
  const dx = e.clientX - down.x,
    dy = e.clientY - down.y;
  const k = board.getBoundingClientRect().width / (COLS * CS);
  if (Math.hypot(dx, dy) < 16 * k) return;
  down.moved = true;
  const a = down.cell;
  const b = Math.abs(dx) > Math.abs(dy) ? cellAt(a.r, a.c + Math.sign(dx)) : cellAt(a.r + Math.sign(dy), a.c);
  if (b) trySwap(a, b);
});
addEventListener('pointerup', (e) => {
  if (!down) return;
  const d = down;
  down = null;
  if (d.moved) return;
  tapCell(d.cell);
});
async function tapCell(cell) {
  GBPILOT.boosterEffect(cell);
  if (S.booster >= 0) {
    const k = S.booster;
    if (k == 0) {
      if ((!cell.p && !cell.b) || (cell.b && cell.b.k == 'lock')) return;
      boosterDone();
      S.busy = true;
      S.tag++;
      ring(cell, 70);
      damage(cell);
      await fireAll();
      await resolve([]);
      S.busy = false;
      await endTurn();
    } else if (k == 2) {
      boosterDone();
      S.busy = true;
      S.tag++;
      await fire({ sp: 'bomb' }, cell, { keepEl: 1 });
      await fireAll();
      await resolve([]);
      S.busy = false;
      await endTurn();
    } else if (k == 1) {
      if (!cell.p || cell.p.tied || cell.b) return;
      if (!S.bsel) {
        S.bsel = cell;
        cell.p.el.classList.add('sel');
        return;
      }
      const a = S.bsel;
      a.p && a.p.el.classList.remove('sel');
      if (Math.abs(a.r - cell.r) + Math.abs(a.c - cell.c) != 1) {
        S.bsel = cell;
        cell.p.el.classList.add('sel');
        return;
      }
      boosterDone();
      S.bsel = null;
      S.busy = true;
      S.swipe = a.r == cell.r ? 'h' : 'v';
      const pa = a.p,
        pb = cell.p;
      a.p = pb;
      cell.p = pa;
      pa.cell = cell;
      pb.cell = a;
      setPos(pa, cell.r, cell.c, 160);
      setPos(pb, a.r, a.c, 160);
      await wait(170);
      if (pa.sp || pb.sp) {
        await special2(cell, a, pa, pb);
      }
      await resolve([a, cell]);
      S.busy = false;
      await endTurn();
    }
    return;
  }
  if (!cell.p || cell.b || cell.p.tied) return;
  if (S.sel) {
    const a = S.sel;
    if (a === cell) {
      clearSel();
      return;
    }
    if (Math.abs(a.r - cell.r) + Math.abs(a.c - cell.c) == 1) {
      trySwap(a, cell);
      return;
    }
  }
  // special toys (striped, bomb, plane, rainbow) go off with a single tap
  if (cell.p.sp) {
    clearSel();
    tapSpecial(cell);
    return;
  }
  clearSel();
  S.sel = cell;
  cell.p.el.classList.add('sel');
}
function clearSel() {
  if (S && S.sel && S.sel.p) S.sel.p.el.classList.remove('sel');
  if (S) S.sel = null;
}
let hintT;
function hintArm() {
  clearTimeout(hintT);
  if (FAST) return;
  hintT = setTimeout(() => {
    if (S.busy || S.over) return;
    const m = findMove();
    if (m)
      m.forEach((c) => {
        c.p.el.classList.remove('hint');
        void c.p.el.offsetWidth;
        c.p.el.classList.add('hint');
      });
  }, 6000);
}
function hintStop() {
  clearTimeout(hintT);
  allCells().forEach((c) => c.p && c.p.el && c.p.el.classList.remove('hint'));
}

function moreMoves(n) {
  S.over = S.busy = false;
  S.moves += n;
  drawMoves();
  hintArm();
}
function startLevel(li, opts = {}) {
  clearTimeout(hintT);
  GEN++;
  FQ = [];
  down = null;
  starCount = 0;
  for (const id of ['v5gate', 'v5fx', 'v5under', 'v5fx3', 'v5ov']) $(id)?.remove();
  S = newState(li);
  GBB_RV.reset();
  $('g2skin').style.backgroundImage = 'url(a/bg15/' + S.lv.bg + '.webp)';
  BA.music(BA.chMusic(S.lv.ch));
  buildBoard();
  initialFill();
  S.regions?.forEach((R) => GBPILOT.regionDraw(R));
  G3.draw();
  GBPILOT.layout();
  GBB_RV.sync();
  if (!FAST && !opts.noIntro) showIntro();
  else hintArm();
}
async function win() {
  if (S.awarded) return;
  S.awarded = true;
  GBB_RV.sync();
  GBPILOT.prepareVictory();
  const fastBefore = FAST;
  const skip = document.createElement('button');
  if (!FAST && S.moves > 0) {
    skip.className = 'skip';
    skip.textContent = 'Tap to skip';
    skip.onclick = () => {
      FAST = true;
      skip.remove();
    };
    app.appendChild(skip);
  }
  try {
    S.over = true;
    S.busy = true;
    clearTimeout(hintT);
    GBPILOT.levelClear();
    fx('win');
    fx('rambo_double', { delay: 1.1 });
    fx('voice_m9', { delay: 2.3 });
    await wait(900);
    // bonus: remaining moves fire as line blasts
    let bonus = 0,
      n = Math.min(S.moves, 10);
    while (n-- > 0 && S.moves > 0) {
      const cs = allCells().filter((c) => !c.b && c.p && !c.p.sp && !c.p.tied && !c.p.carrot);
      if (!cs.length) break;
      const cl = pick(cs);
      S.moves--;
      fx('combo' + Math.min(7, bonus++), { gap: 40 });
      drawMoves();
      addScore(300);
      cl.p.sp = Math.random() < 0.5 ? 'row' : 'col';
      cl.p.dc = cl.p.t;
      cl.p.t = -1;
      drawPiece(cl.p);
      await wait(110);
    }

    S.tag++;
    const sps = allCells().filter((c) => c.p && c.p.sp);
    sps.forEach((c) => {
      c.p.dying = true;
      FQ.push({ p: c.p, cell: c });
      c.p = null;
    });
    await fireAll();
    if (bonus) {
      S.moves = 0;
      drawMoves();
      await GBPILOT.finale();
    }
    await gravity();
  } finally {
    skip.remove();
    FAST = fastBefore;
  }
  const k = S.score / target3();
  const stars = k >= 1 ? 3 : k >= 0.65 ? 2 : 1;

  SAVE.stars[S.li] = Math.max(SAVE.stars[S.li] || 0, stars);
  save();
  const bones = Eco.winBones(stars);
  Eco.addBones(bones);
  await g2results(stars, bones);
}
