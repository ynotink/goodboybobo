// Assets: every path must be listed in the build manifest (src/manifest.json, made by tools/build_assets.py);
// each URL carries its content hash, so an old cached copy can never be used.
// Canvas images live in a scoped cache: a picture stays decoded only while at least one scope (a screen or a level)
// holds it; when the last scope lets go, the picture is dropped at once. A hard byte budget evicts the least recently
// used unheld pictures if a scope ever asks for more.
import M from './manifest.json';
import { log } from './diag.js';
export const BUILD = 'b6-5-memory';
const ROOT = new URL('./assets/', document.baseURI).href;
const warned = new Set();
export const A = (p) => {
  const f = M[p];
  if (!f) { if (!warned.has(p)) { warned.add(p); log('UNLISTED ASSET', p); } return ROOT + p; }
  return ROOT + f;
};
export const listed = (p) => !!M[p];

const BUDGET = 24e6; // hard limit for decoded board pictures (bytes); never exceeded
// Board pictures are ImageBitmaps the game owns outright: decoded once from the file, drawn directly, and destroyed with
// close() the moment no scope holds them. No image elements are involved, so the browser keeps no hidden copies.
const cache = new Map(); // path -> { bm, bytes, scopes:Set, last, promise }
let used = 0, refused = 0, peak = 0, decoding=0, decodePeak=0;
const queue=[];
function drain(){ while(decoding<3&&queue.length){ const next=queue.shift(); decoding++; decodePeak=Math.max(decodePeak,decoding); Promise.resolve().then(next.fn).then(next.ok,next.no).finally(()=>{decoding--;drain()}); } }
function limited(fn){return new Promise((ok,no)=>{queue.push({fn,ok,no});drain()})}
function drop(p, e) { cache.delete(p); e.controller?.abort(); if (e.bm) { used -= e.bytes; e.bm.close(); e.bm = null; } e.dead = true; }
// make room for `need` bytes: first pictures nobody holds, then pictures held only by other scopes (oldest first).
// Returns false if the requesting scope alone would exceed the budget.
function makeRoom(need, scope) {
  if (used + need <= BUDGET) return true;
  const byAge = [...cache].filter(([, e]) => e.bm).sort((a, b) => a[1].last - b[1].last);
  for (const [p, e] of byAge) { if (used + need <= BUDGET) return true; if (!e.scopes.size) drop(p, e); }
  for (const [p, e] of byAge) { if (used + need <= BUDGET) return true; if (!e.dead && !e.scopes.has(scope)) { log('image budget: released', p); drop(p, e); } }
  return used + need <= BUDGET;
}
// a decoded picture for drawImage, held by `scope` until release(scope)
export function img(p, scope) {
  let e = cache.get(p);
  if (!e) {
    e = { bm: null, bytes: 0, scopes: new Set(), last: 0, dead: false, controller:new AbortController() };
    e.promise = limited(async () => {
      if (e.dead) return null;
      let bm;
      try {
        const r=await fetch(A(p),{signal:e.controller.signal});
        if (!r.ok) throw Error('image '+p+' '+r.status);
        const blob=await r.blob(); if(e.dead)return null;
        bm=await createImageBitmap(blob);
      } catch(error) { if(e.dead||e.controller.signal.aborted)return null; throw error; }
      if (e.dead) { bm.close(); return null; }
      const bytes = bm.width * bm.height * 4;
      if (!makeRoom(bytes, scope)) { bm.close(); cache.delete(p); e.dead = true; refused++; log('IMAGE BUDGET: refused', p, Math.round((used + bytes) / 1e6) + 'MB > 24MB'); return null; }
      e.bm = bm; e.bytes = bytes; used += bytes; peak = Math.max(peak, used);
      return bm;
    });
    e.promise.catch((err) => { if(cache.get(p)===e)drop(p,e); log('image failed', p, err && err.message); });
    cache.set(p, e);
  }
  e.scopes.add(scope); e.last = performance.now();
  return e.promise;
}
export function imgNow(p) { const e = cache.get(p); return e && e.bm; }
// a scope is done: every picture no other scope holds is destroyed immediately
export function release(scope, keep) {
  for (const [p, e] of [...cache]) {
    if (!e.scopes.has(scope) || (keep && keep.has(p))) continue;
    e.scopes.delete(scope);
    if (!e.scopes.size) drop(p, e);
  }
}
export function cacheStats() { return { n: cache.size, mb: Math.round(used / 1e6), peakMb: Math.round(peak / 1e6), refused, decoding, decodePeak, queued:queue.length }; }

// DOM pictures belong to a screen (see Screen in screen.js): src is set on attach and removed on detach
export function loaded(i) { return i.complete && i.naturalWidth ? Promise.resolve() : new Promise((ok) => { i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); }); }
