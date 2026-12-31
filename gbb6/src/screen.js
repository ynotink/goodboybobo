import { A } from './assets.js';
// Base for every screen. A screen owns everything it creates and gives it all back:
//  - pictures and videos inside its root are attached only while it is on screen (detach removes their source, so the
//    decoded pixels and video buffers are released; attach puts them back from the browser's file cache)
//  - listeners and timers made through listen()/every()/after() are removed when it is destroyed or hidden
// The app keeps at most the current screen and the one before it; older screens are destroyed.
export function detachMedia(root) {
  root.querySelectorAll('img[src]').forEach((i) => { i.dataset.src = i.getAttribute('src'); i.removeAttribute('src'); });
  root.querySelectorAll('video').forEach((v) => {
    try { v.pause(); } catch (e) {}
    if (v.getAttribute('src')) { v.dataset.src = v.getAttribute('src'); v.removeAttribute('src'); try { v.load(); } catch (e) {} }
  });
}
export function attachMedia(root) {
  root.querySelectorAll('img[data-src]').forEach((i) => { if (!i.getAttribute('src')) i.src = i.dataset.src; });
}
export class Screen {
  constructor(root, App) { this.root = root; this.App = App; this._l = []; this._t = new Set(); this._shown = []; this.attached = true; }
  // listeners: removed on destroy (or on hide when opts.whileShown)
  listen(target, ev, fn, opts, whileShown) { target.addEventListener(ev, fn, opts); (whileShown ? this._shown : this._l).push([target, ev, fn, opts]); return fn; }
  after(ms, fn) { const id = setTimeout(() => { this._t.delete(id); fn(); }, ms); this._t.add(id); return id; }
  every(ms, fn) { const id = setInterval(fn, ms); this._t.add(-id); return id; }
  cancel(id) { clearTimeout(id); clearInterval(id); this._t.delete(id); this._t.delete(-id); }
  clearTimers() { for (const id of this._t) id < 0 ? clearInterval(-id) : clearTimeout(id); this._t.clear(); }
  _unlisten(list) { for (const [t, e, f, o] of list.splice(0)) t.removeEventListener(e, f, o); }
  attach() { if (this.attached) return; this.attached = true; attachMedia(this.root); this.onAttach && this.onAttach(); }
  detach() {
    if (!this.attached) return;
    this.attached = false;
    this.clearTimers(); this._unlisten(this._shown);
    this.onDetach && this.onDetach();
    detachMedia(this.root);
  }
  // resolves when this screen's pictures are fetched, decoded and drawn (its canvases painted, every <img> decoded), so
  // the app can present it as one finished picture
  prepared() {
    const imgs = [...this.root.querySelectorAll('img')].filter((i) => i.getAttribute('src'));
    return Promise.all([Promise.resolve(this._paint).catch(() => {}), ...imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : null))]);
  }
  destroy() { this.detach(); this._unlisten(this._l); this.onDestroy && this.onDestroy(); this.root.replaceChildren(); this.root.remove(); this.dead = true; }
}

// a picture element for a screen layer (released with the screen; see detachMedia)
export function el(p, css) {
  const i = new Image();
  i.alt = ''; i.draggable = false; i.decoding = 'async';
  i.src = A(p);
  if (css) i.style.cssText = css;
  return i;
}

// Draw one picture into a canvas the screen owns, then destroy the decoded picture at once. Used for large pictures that
// change often (level backgrounds, pop-up cards): memory is just this one canvas, reused, and the browser keeps no copy.
// fit: 'cover' crops to fill like a background, 'fill' stretches to the box. Freed with freeCanvas().
// srcFrac: optional [x, y, w, h] part of the picture as fractions of its size (survives build resizing)
export async function paintTo(cv, p, cssW, cssH, fit = 'fill', scale = 1, srcFrac = null) {
  const token = (cv._paint = (cv._paint || 0) + 1);
  const d = Math.min(devicePixelRatio || 1, 3) * scale, W = Math.max(1, Math.round(cssW * d)), H = Math.max(1, Math.round(cssH * d));
  const blob = await (await fetch(A(p))).blob();
  const bm = await createImageBitmap(blob);
  if (token !== cv._paint) { bm.close(); return false; } // a newer picture was asked for meanwhile
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const x = cv.getContext('2d');
  x.clearRect(0, 0, W, H); // a reused canvas must not keep the previous picture under transparent areas
  x.imageSmoothingQuality = 'high';
  if (fit === 'cover') {
    const k = Math.max(W / bm.width, H / bm.height), w = bm.width * k, h = bm.height * k;
    x.drawImage(bm, (W - w) / 2, (H - h) / 2, w, h);
  } else if (srcFrac) { const [fx, fy, fw, fh] = srcFrac; x.drawImage(bm, fx * bm.width, fy * bm.height, fw * bm.width, fh * bm.height, 0, 0, W, H); }
  else x.drawImage(bm, 0, 0, W, H);
  bm.close();
  return true;
}
export function freeCanvas(cv) { cv._paint = (cv._paint || 0) + 1; cv.width = cv.height = 0; }

// Draw rows [f0, f1) of a picture (fractions of its height) into a canvas laid out over cssW x cssH CSS px, with `ext`
// extra CSS px above/below and `extX` left/right filled by mirroring the band's own edges, so curved bar edges and
// short/tall/wide phones never show the page colour. Used for full-page scenes (Settings, Toy Box). The decoded picture
// is dropped right after drawing.
export async function paintBand(cv, p, cssW, cssH, f0, f1, ext, scale = 1, extX = 0) {
  const token = (cv._paint = (cv._paint || 0) + 1);
  const d = Math.min(devicePixelRatio || 1, 3) * scale, Wp = Math.max(1, Math.round(cssW * d)), Hm = Math.round(cssH * d), E = Math.round(ext * d), EX = Math.round(extX * d);
  const bm = await createImageBitmap(await (await fetch(A(p))).blob());
  if (token !== cv._paint) { bm.close(); return false; }
  const CWp = Wp + 2 * EX, CHp = Hm + 2 * E;
  if (cv.width !== CWp || cv.height !== CHp) { cv.width = CWp; cv.height = CHp; }
  const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, CWp, CHp); x.imageSmoothingQuality = 'high';
  const sy = f0 * bm.height, sh = (f1 - f0) * bm.height, k = Hm / sh, ms = E / k;
  x.drawImage(bm, 0, sy, bm.width, sh, EX, E, Wp, Hm);
  if (E > 0) {
    x.save(); x.translate(0, E); x.scale(1, -1); x.drawImage(bm, 0, sy, bm.width, ms, EX, 0, Wp, E); x.restore();
    x.save(); x.translate(0, 2 * E + Hm); x.scale(1, -1); x.drawImage(bm, 0, sy + sh - ms, bm.width, ms, EX, 0, Wp, E); x.restore();
  }
  bm.close();
  if (EX > 0) { // short phones: the scene's edge colours continue sideways as a smooth vertical gradient, shaded
    const g = document.createElement('canvas'); g.width = 1; g.height = 24; const gx = g.getContext('2d'); gx.imageSmoothingQuality = 'high';
    const side = (sx, dx) => { gx.clearRect(0, 0, 1, 24); gx.drawImage(cv, sx, 0, Math.round(24 * d), CHp, 0, 0, 1, 24); x.drawImage(g, 0, 0, 1, 24, dx, 0, EX, CHp); };
    side(EX, 0); side(EX + Wp - Math.round(24 * d), EX + Wp);
    x.fillStyle = 'rgba(8,16,36,.35)'; x.fillRect(0, 0, EX, CHp); x.fillRect(EX + Wp, 0, EX, CHp);
    g.width = g.height = 0;
  }
  return true;
}
