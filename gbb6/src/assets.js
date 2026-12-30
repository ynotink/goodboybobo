// Assets: every path must be listed in the build manifest (src/manifest.json, made by tools/build_assets.py);
// each URL carries its content hash, so an old cached copy can never be used.
// Canvas images live in a scoped cache: a picture stays decoded only while at least one scope (a screen or a level)
// holds it; when the last scope lets go, the picture is dropped at once. A hard byte budget evicts the least recently
// used unheld pictures if a scope ever asks for more.
import M from './manifest.json';
import { log } from './diag.js';
export const BUILD = 'b6-2';
const ROOT = new URL('./assets/', document.baseURI).href;
const warned = new Set();
export const A = (p) => {
  const f = M[p];
  if (!f) { if (!warned.has(p)) { warned.add(p); log('UNLISTED ASSET', p); } return ROOT + p; }
  return ROOT + f;
};
export const listed = (p) => !!M[p];

const BUDGET = 48e6; // decoded bytes kept for canvas drawing at most
// Board pictures are ImageBitmaps the game owns outright: decoded once from the file, drawn directly, and destroyed with
// close() the moment no scope holds them. No image elements are involved, so the browser keeps no hidden copies.
const cache = new Map(); // path -> { bm, bytes, scopes:Set, last, promise }
let used = 0;
function drop(p, e) { cache.delete(p); used -= e.bytes; e.dead = true; if (e.bm) { e.bm.close(); e.bm = null; } }
function trim() {
  if (used <= BUDGET) return;
  const free = [...cache].filter(([, e]) => !e.scopes.size).sort((a, b) => a[1].last - b[1].last);
  for (const [p, e] of free) { if (used <= BUDGET) break; drop(p, e); }
}
// a decoded picture for drawImage, held by `scope` until release(scope)
export function img(p, scope) {
  let e = cache.get(p);
  if (!e) {
    e = { bm: null, bytes: 0, scopes: new Set(), last: 0, dead: false };
    e.promise = fetch(A(p)).then((r) => (r.ok ? r.blob() : Promise.reject(Error('image ' + p + ' ' + r.status))))
      .then((b) => createImageBitmap(b))
      .then((bm) => {
        if (e.dead) { bm.close(); return null; } // released while loading
        e.bm = bm; e.bytes = bm.width * bm.height * 4; used += e.bytes; trim();
        return bm;
      });
    e.promise.catch((err) => log('image failed', p, err && err.message));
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
export function cacheStats() { return { n: cache.size, mb: Math.round(used / 1e6) }; }

// DOM pictures belong to a screen (see Screen in screen.js): src is set on attach and removed on detach
export function loaded(i) { return i.complete && i.naturalWidth ? Promise.resolve() : new Promise((ok) => { i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); }); }
