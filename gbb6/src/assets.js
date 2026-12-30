// Asset paths and a small decoded-image cache for the canvas board.
// Files live in gbb6/assets with their original relative paths (see ASSETS.md). They never change in place,
// so one cache version is enough; the build label versions the code.
export const BUILD = 'b6-1';
const ROOT = new URL('../assets/', import.meta.url).href;
export const A = (p) => ROOT + p;

const cache = new Map();
// a decoded image, ready for drawImage; the same file is decoded once and shared
export function img(p) {
  let e = cache.get(p);
  if (e) return e.promise;
  const im = new Image();
  im.decoding = 'async';
  const promise = new Promise((ok, no) => {
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(im));
    im.onerror = () => no(Error('image ' + p));
  });
  im.src = A(p);
  cache.set(p, { im, promise });
  return promise;
}
export function imgNow(p) { const e = cache.get(p); return e && e.im.complete && e.im.naturalWidth ? e.im : null; }
export function cacheSize() {
  let n = 0, px = 0;
  for (const { im } of cache.values()) if (im.naturalWidth) { n++; px += im.naturalWidth * im.naturalHeight * 4; }
  return { n, mb: Math.round(px / 1e6) };
}
// an <img> element for screen layers
export function el(p, css) {
  const i = new Image();
  i.alt = ''; i.draggable = false; i.decoding = 'async';
  i.src = A(p);
  if (css) i.style.cssText = css;
  return i;
}
export function loaded(i) { return i.complete && i.naturalWidth ? Promise.resolve() : new Promise((ok) => { i.onload = ok; i.onerror = ok; }); }
