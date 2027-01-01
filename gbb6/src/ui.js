// Shared building blocks for the painted Shop catalog, Daily Gift and Player Profile (ChatGPT art, Dec 31).
// Everything is laid out in the art's own design units inside a scaled layer; live words use the game's
// BoboBubble lettering (navy on light panels, white with a navy edge on coloured buttons), numbers the painted digits.
import { A } from './assets.js';
import { Audio } from './audio.js';
import { Bars } from './bars.js';
import { crop } from './glyphs.js';

export const NAVY = '#06205a';
export const px = (v) => v + 'px';
export const place = (e, [x, y, w, h]) => Object.assign(e.style, { position: 'absolute', left: px(x), top: px(y), width: px(w), height: px(h) });

// a picture shown in a box; lazy pictures get their source only when the caller sets it (see lazyLoad)
export function pic(p, r, lazy) {
  const i = new Image();
  i.alt = ''; i.draggable = false; i.decoding = 'async';
  if (lazy) i.dataset.lazy = A(p); else i.src = A(p);
  place(i, r); i.style.pointerEvents = 'none';
  return i;
}
// three-slice (horizontal): left/right caps keep the art's shape, the middle stretches. caps in source px.
export function slice3(p, [sw, sh], capL, capR, r, lazy) {
  const d = document.createElement('div'), h = r[3], k = h / sh;
  d.style.cssText = `box-sizing:border-box;border-style:solid;border-color:transparent;border-image-repeat:stretch;pointer-events:none;border-width:0 ${capR * k}px 0 ${capL * k}px;border-image-slice:0 ${((capR / sw) * 100).toFixed(3)}% 0 ${((capL / sw) * 100).toFixed(3)}% fill;border-image-width:0 ${capR * k}px 0 ${capL * k}px`;
  const src = `url("${A(p)}")`;
  if (lazy) d.dataset.lazyBg = src; else d.style.borderImageSource = src;
  place(d, r);
  return d;
}
// live words in the painted lettering, centred in a box and shrunk to fit (wraps onto `lines` lines)
export function words(text, r, { color = NAVY, edge = null, size = 0.62, lines = 1, align = 'center', weight = 400 } = {}) {
  const d = document.createElement('div');
  place(d, r);
  const fs = (r[3] / lines) * size;
  d.style.cssText += `;display:flex;align-items:center;justify-content:${align === 'left' ? 'flex-start' : 'center'};text-align:${align};font-family:BoboBubble,system-ui,sans-serif;font-weight:${weight};line-height:1.08;color:${color};pointer-events:none;font-size:${fs}px;white-space:${lines > 1 ? 'pre-line' : 'nowrap'}`;
  if (edge) d.style.cssText += `;-webkit-text-stroke:${(fs * 0.13).toFixed(1)}px ${edge};paint-order:stroke fill;text-shadow:0 ${(fs * 0.06).toFixed(1)}px 0 ${edge}`;
  const s = document.createElement('span');
  s.textContent = text;
  s.style.cssText = 'display:block;max-width:100%';
  d.appendChild(s);
  d._fit = () => fitWords(d, r, fs, lines);
  return d;
}
export function fitWords(d, r, fs, lines) {
  const s = d.firstChild; if (!s) return;
  let f = fs; d.style.fontSize = f + 'px';
  for (let n = 0; n < 12 && (s.scrollWidth > r[2] + 1 || s.offsetHeight > r[3] * 1.02) && f > 6; n++) { f *= 0.92; d.style.fontSize = f + 'px'; }
}
export const fitAll = (root) => root.querySelectorAll('div').forEach((d) => d._fit && d._fit());

// a touch area over painted art: presses the art, plays the tap, runs fn (ignores taps while `off`)
export function hit(r, label, fn, pressEl) {
  const b = document.createElement('button');
  b.className = 'hit'; b.type = 'button'; b.setAttribute('aria-label', label);
  place(b, r); b.style.pointerEvents = 'auto';
  const press = (on) => { if (pressEl) { pressEl.style.transform = on ? 'scale(.96)' : ''; pressEl.style.transformOrigin = '50% 50%'; } };
  b.addEventListener('pointerdown', () => { if (b.disabled) return; Audio.tap(); press(true); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => b.addEventListener(e, () => press(false)));
  b.addEventListener('click', (e) => { e.stopPropagation(); if (!b.disabled) fn(); });
  return b;
}
// a painted button with a live label (art 3-sliced to the box), returns { el, b, label(text) }
export function button(p, size, caps, r, text, fn, parent, textOpts = {}) {
  const g = document.createElement('div'); place(g, r); g.style.transition = 'transform .08s';
  g.appendChild(slice3(p, size, caps[0], caps[1], [0, 0, r[2], r[3]]));
  const pad = r[3] * 0.14, lr = [r[2] * 0.06, pad * 0.6, r[2] * 0.88, r[3] - pad * 1.6];
  let lab = words(text, lr, Object.assign({ color: '#fff', edge: NAVY, size: 0.7 }, textOpts));
  g.appendChild(lab); parent.appendChild(g);
  const b = hit(r, text, fn, g); parent.appendChild(b);
  return { el: g, b, label(t) { const n = words(t, lr, Object.assign({ color: '#fff', edge: NAVY, size: 0.7 }, textOpts)); g.replaceChild(n, lab); lab = n; b.setAttribute('aria-label', t); n._fit(); }, off(v) { b.disabled = !!v; g.style.filter = v ? 'saturate(.55) brightness(.9)' : ''; } };
}

// the painted pop-up frame (1080 x 1320 design units) centred between the top bar and the tab bar, over a dim
// layer. Returns { card, close(), root }. Tapping the dim area or the red X closes it.
export function modal(frame, title, { onClose, label } = {}) {
  const g = Bars.geo, root = document.createElement('div');
  root.className = 'gmodal';
  root.style.cssText = 'position:fixed;inset:0;z-index:80;background:rgba(6,20,48,.58);opacity:0;transition:opacity .18s';
  const top = g.barBottom || 0, bot = g.tabTop || innerHeight, s = Math.min((g.W * 0.9) / 1080, ((bot - top) * 0.96) / 1320);
  const card = document.createElement('div');
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', label || title);
  card.style.cssText = `position:absolute;width:1080px;height:1320px;left:${(g.W - 1080 * s) / 2}px;top:${top + (bot - top - 1320 * s) / 2}px;transform-origin:0 0;transform:scale(${s * 0.92});transition:transform .22s cubic-bezier(.2,.8,.3,1.2)`;
  card.appendChild(pic(frame, [0, 0, 1080, 1320]));
  const t = words(title, [94, 170, 892, 124], { color: '#fff', edge: NAVY, size: 0.66 });
  card.appendChild(t); card._title = t;
  root.appendChild(card);
  let done = false;
  const close = () => { if (done) return; done = true; root.style.opacity = 0; setTimeout(() => root.remove(), 200); onClose && onClose(); };
  const x = document.createElement('div'); x.appendChild(crop('art26/shared/ui/close_red.png', [0, 0, 220, 220], [220, 220], [0, 0, 102, 102])); place(x, [924, 106, 102, 102]); x.style.transition = 'transform .08s'; x.style.pointerEvents = 'none';
  card.appendChild(x);
  card.appendChild(hit([904, 86, 142, 142], 'Close', close, x));
  root.addEventListener('click', (e) => { if (e.target === root) close(); });
  document.body.appendChild(root);
  requestAnimationFrame(() => { root.style.opacity = 1; card.style.transform = `scale(${s})`; });
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(() => fitAll(card));
  return { root, card, close, s, closed: () => done, fit: () => ready.then(() => fitAll(card)) };
}
