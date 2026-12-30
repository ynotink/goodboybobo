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
