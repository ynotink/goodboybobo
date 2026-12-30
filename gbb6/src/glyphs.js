// Painted numbers: each character is a crop of the approved lettering art, laid out to fit a box.
// Table entries: s = file, r = source rect [x,y,w,h] in the art's design size i = [w,h], h = relative height.
import { A } from './assets.js';
const W = (n, r, i, h = 1, dir = 'bovo11/rd/game/gb2/numbers/white_') => ({ s: dir + n + '.webp', r, i, h });
const Y = (n, r, i, h = 1) => ({ s: 'bovo11/rd/game/gb2/numbers/yellow_' + n + '.webp', r, i, h });
export const FONTS = {
  white: {
    0: W(0, [18, 16, 337, 398], [371, 432]), 1: W(1, [16, 16, 255, 400], [290, 432]), 2: W(2, [16, 19, 309, 395], [341, 432]),
    3: W(3, [17, 18, 307, 395], [342, 432]), 4: W(4, [16, 17, 350, 398], [384, 432]), 5: W(5, [17, 17, 313, 399], [346, 432]),
    6: W(6, [17, 17, 323, 399], [356, 432]), 7: W(7, [18, 17, 318, 399], [354, 432]), 8: W(8, [19, 16, 346, 397], [381, 432]),
    9: W(9, [17, 16, 334, 398], [370, 432]), K: W('K', [16, 16, 388, 400], [420, 432], 0.95), ':': W('colon', [17, 56, 177, 320], [210, 432], 0.83),
    ',': W('comma', [16, 215, 155, 199], [187, 432], 0.43), '+': W('plus', [17, 71, 289, 288], [322, 432], 0.89),
    '/': W('slash', [17, 41, 259, 349], [295, 432]), x: W('x', [17, 74, 293, 284], [327, 432]),
  },
  yellow: {
    0: Y(0, [16, 16, 325, 400], [357, 432]), 1: Y(1, [16, 16, 280, 400], [314, 432]), 2: Y(2, [16, 16, 311, 399], [343, 432]),
    3: Y(3, [17, 16, 312, 399], [347, 432]), 4: Y(4, [16, 16, 334, 400], [366, 432]), 5: Y(5, [16, 16, 301, 400], [333, 432]),
    6: Y(6, [17, 18, 308, 397], [341, 432]), 7: Y(7, [17, 17, 313, 399], [347, 432]), 8: Y(8, [16, 16, 318, 400], [353, 432]),
    9: Y(9, [16, 16, 316, 400], [349, 432]), ':': Y('colon', [18, 56, 167, 318], [201, 432], 0.83),
  },
};
// the top bar uses its own copy of the white set
const B = (n, r, i, h = 1) => ({ s: 'bovo11/rd/v3/num/white_' + n + '.webp', r, i, h });
FONTS.bar = {
  0: B(0, [18, 16, 337, 398], [371, 432]), 1: B(1, [16, 16, 255, 400], [290, 432]), 2: B(2, [16, 19, 309, 395], [341, 432]),
  3: B(3, [17, 18, 307, 395], [342, 432]), 4: B(4, [16, 17, 350, 398], [384, 432]), 5: B(5, [17, 17, 313, 399], [346, 432]),
  6: B(6, [17, 17, 323, 399], [356, 432]), 7: B(7, [18, 17, 318, 399], [354, 432]), 8: B(8, [19, 16, 346, 397], [381, 432]),
  9: B(9, [17, 16, 334, 398], [370, 432]), '.': B('colon', [16, 55, 179, 161], [210, 432], 0.3), K: B('K', [16, 16, 388, 400], [420, 432], 0.95),
  ',': B('comma', [16, 215, 155, 199], [187, 432], 0.43), '+': B('plus', [17, 71, 289, 288], [322, 432], 0.89),
};
// crop one picture region into a box (no stretching beyond the art's own proportions)
export function crop(src, r, i, box) {
  const [x, y, w, h] = box, [a, b, sw, sh] = r;
  const d = document.createElement('div');
  d.style.cssText = `position:absolute;overflow:hidden;left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const m = new Image();
  m.alt = ''; m.draggable = false; m.decoding = 'async'; m.src = A(src);
  m.style.cssText = `position:absolute;max-width:none;width:${(i[0] * w) / sw}px;height:${(i[1] * h) / sh}px;left:${(-a * w) / sw}px;top:${(-b * h) / sh}px`;
  d.appendChild(m);
  return d;
}
export function paint(el, txt, font, w, h, fill = 0.96, gap = 0.035) {
  const key = [txt, font, w, h, fill, gap].join('|');
  if (el._paintKey === key) return true;
  const F = FONTS[font], ch = [...String(txt)];
  if (!ch.length || !F || ch.some((c) => !F[c])) { el._paintKey = null; el.textContent = txt; return false; }
  const g = ch.map((c) => F[c]), tall = Math.max(...g.map((x) => x.h)), ws = g.map((x) => (x.h * x.r[2]) / x.r[3]);
  const u = ws.reduce((a, b) => a + b, 0) + gap * (g.length - 1), s = Math.min((h * fill) / tall, w / u);
  let x = (w - u * s) / 2;
  const bot = (h + tall * s) / 2;
  if (!el._paintKey) el.replaceChildren();
  el._paintKey = key;
  el.setAttribute('aria-label', String(txt));
  g.forEach((p, i) => {
    const gh = p.h * s, gw = ws[i] * s, y = bot - gh, [a,b,sw,sh] = p.r;
    let d = el.children[i];
    if (!d) { d = crop(p.s, p.r, p.i, [x,y,gw,gh]); el.appendChild(d); }
    else {
      Object.assign(d.style, {left:x+'px',top:y+'px',width:gw+'px',height:gh+'px'});
      const m=d.firstChild, u=A(p.s); if (m.getAttribute('src') !== u) m.src=u;
      Object.assign(m.style,{width:(p.i[0]*gw/sw)+'px',height:(p.i[1]*gh/sh)+'px',left:(-a*gw/sw)+'px',top:(-b*gh/sh)+'px'});
    }
    x += gw + gap * s;
  });
  while (el.children.length > g.length) { const d=el.lastElementChild; d.firstChild?.removeAttribute('src'); d.remove(); }
  return true;
}
export const short = (n) => { n = Math.max(0, Math.floor(+n || 0)); if (n < 10000) return String(n); if (n >= 1e6) { const m = n / 1e6; return (m < 100 ? Math.floor(m * 10) / 10 : Math.floor(m)) + 'M'; } const k = n / 1000; return (k < 100 ? Math.floor(k * 10) / 10 : Math.floor(k)) + 'K'; };
