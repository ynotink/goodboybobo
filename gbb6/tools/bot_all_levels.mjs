// Plays every level with a simple bot and checks board invariants after each move.
// Usage: node gbb6/tools/bot_all_levels.mjs [games-per-level]
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Game, mulberry, COLS } from '../src/game/rules.js';

const L = JSON.parse(gunzipSync(readFileSync(new URL('../assets/v5/campaign.bin', import.meta.url))).toString());
const N = +(process.argv[2] || 1);
let wins = 0, games = 0, errors = 0, shuffles = 0, totalMoves = 0;
const fails = [];

function replayCheck(g, view, ev) {
  // the renderer only knows pieces through events; make sure its picture matches the engine after every move
  for (const e of ev) {
    if (e.k === 'swap' || e.k === 'unswap') { const A = view.get(e.ids[0]), B = view.get(e.ids[1]); if (!A || !B) throw Error('swap of unknown piece'); [A.r, A.c, B.r, B.c] = [B.r, B.c, A.r, A.c]; }
    else if (e.k === 'pop' || e.k === 'deliver') view.delete(e.p.id);
    else if (e.k === 'fire' && e.p) view.delete(e.p.id);
    else if (e.k === 'mega') e.ps.forEach((p) => view.delete(p.id));
    else if (e.k === 'make') view.set(e.p.id, { r: e.cell.r, c: e.cell.c });
    else if (e.k === 'fall') { for (const m of e.moves) { const v = view.get(m.id); if (!v) throw Error('fall of unknown piece ' + m.id); v.r = m.r; v.c = m.c; } for (const s of e.spawns) view.set(s.p.id, { r: s.r, c: s.c }); }
    else if (e.k === 'portal') { const v = view.get(e.p.id); if (!v) throw Error('portal unknown'); v.r = e.to.r; v.c = e.to.c; }
    else if (e.k === 'shuffle') for (const m of e.moves) { const v = view.get(m.id); v.r = m.r; v.c = m.c; }
  }
  const truth = new Map();
  for (const cl of g.all()) if (cl.p) truth.set(cl.p.id, cl);
  // specials that were queued and fired without a 'fire' p (keepEl) never existed as pieces; drop stale dying ones
  for (const [id, v] of view) { const t = truth.get(id); if (!t) throw Error('view has piece not on board ' + id); if (t.r !== v.r || t.c !== v.c) throw Error(`piece ${id} at ${t.r},${t.c} but view says ${v.r},${v.c}`); }
  for (const [id] of truth) if (!view.has(id)) throw Error('board piece missing from view ' + id);
}
function invariants(g) {
  for (const cl of g.all()) if (!g.isStatic(cl) && !cl.p && !(cl.b)) throw Error(`hole at ${cl.r},${cl.c}`);
  const ids = new Set();
  for (const cl of g.all()) if (cl.p) { if (ids.has(cl.p.id)) throw Error('duplicate piece'); ids.add(cl.p.id); }
}
function allSwaps(g) {
  const out = [];
  for (const a of g.all()) for (const [dr, dc] of [[0, 1], [1, 0]]) {
    const b = g.at(a.r + dr, a.c + dc);
    if (!g.movable(a) || !g.movable(b) || g.fenced(a, b)) continue;
    if (a.p.sp || b.p.sp) { out.push([a, b, 5 + (a.p.sp && b.p.sp ? 5 : 0)]); continue; }
    [a.p, b.p] = [b.p, a.p];
    const ok = g.localMatch(a) || g.localMatch(b);
    [a.p, b.p] = [b.p, a.p];
    if (ok) out.push([a, b, 1]);
  }
  return out;
}
const t0 = Date.now();
for (let li = 0; li < L.length; li++) {
  for (let k = 0; k < N; k++) {
    const rand = mulberry(li * 1000 + k + 1);
    let g;
    try {
      g = new Game(L[li], li, rand);
      const view = new Map();
      for (const cl of g.all()) if (cl.p) view.set(cl.p.id, { r: cl.r, c: cl.c });
      invariants(g);
      let turns = 0;
      while (!g.over && turns++ < 200) {
        const sw = allSwaps(g);
        let ev;
        if (!sw.length) { const sp = g.all().find((c) => c.p && c.p.sp && !c.b && !c.p.tied); if (sp) ev = g.tapSpecial(sp); else { ev = g.booster(3); shuffles++; } }
        else { sw.sort((x, y) => y[2] - x[2] + (rand() - 0.5) * 3); ev = g.swap(sw[0][0], sw[0][1]); }
        if (ev.some((e) => e.k === 'shuffle')) shuffles++;
        replayCheck(g, view, ev);
        invariants(g);
      }
      if (g.won) { const ev = g.finale(); replayCheck(g, view, ev); invariants(g); wins++; }
      totalMoves += L[li].moves - g.moves;
      games++;
    } catch (e) {
      errors++;
      if (fails.length < 15) fails.push(`level ${li + 1}: ${e.message}\n${e.stack.split('\n').slice(1, 3).join('\n')}`);
    }
  }
}
console.log(`levels ${L.length} games ${games} errors ${errors} bot wins ${wins} (${((wins / Math.max(1, games)) * 100).toFixed(0)}%) shuffles ${shuffles} time ${((Date.now() - t0) / 1000).toFixed(1)}s`);
fails.forEach((f) => console.log(f));
process.exit(errors ? 1 : 0);
