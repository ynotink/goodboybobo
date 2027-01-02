// Painted numbers: each character is a crop of the approved lettering art, laid out to fit a box.
// Table entries: s = file, r = source rect [x,y,w,h] in the art's design size i = [w,h], h = relative height.
import { A } from './assets.js';
const NUM = 'art26/shared/numbers/';
const W = (n, r, i, h = 1) => ({ s: NUM + 'white_' + n + '.png', r, i, h });
const Y = (n, r, i, h = 1) => ({ s: NUM + 'yellow_' + n + '.png', r, i, h });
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
// '.' is the lower dot of the painted colon (no separate period glyph exists); '$' is the painted dollar sign
FONTS.white['.'] = W('colon', [17, 214, 176, 162], [210, 432], 0.4);
FONTS.white['$'] = { s: NUM + 'Bobo_White_Painted_Dollar_Sign.png', r: [110, 54, 808, 1391], i: [1063, 1480], h: 1.2, dy: 0.1 };
// navy digits for the yellow Moves pill (existing approved navy-on-yellow moves numerals)
FONTS.navy = {0: { s: 'bovo11/rd/set3/numbers/navy_0.webp', r: [25, 10, 269, 300], i: [320, 320], h: 1 }, 1: { s: 'bovo11/rd/set3/numbers/navy_1.webp', r: [39, 10, 242, 300], i: [320, 320], h: 1 }, 2: { s: 'bovo11/rd/set3/numbers/navy_2.webp', r: [31, 10, 257, 300], i: [320, 320], h: 1 }, 3: { s: 'bovo11/rd/set3/numbers/navy_3.webp', r: [35, 10, 249, 300], i: [320, 320], h: 1 }, 4: { s: 'bovo11/rd/set3/numbers/navy_4.webp', r: [17, 10, 286, 300], i: [320, 320], h: 1 }, 5: { s: 'bovo11/rd/set3/numbers/navy_5.webp', r: [28, 10, 264, 300], i: [320, 320], h: 1 }, 6: { s: 'bovo11/rd/set3/numbers/navy_6.webp', r: [27, 10, 265, 300], i: [320, 320], h: 1 }, 7: { s: 'bovo11/rd/set3/numbers/navy_7.webp', r: [24, 10, 272, 300], i: [320, 320], h: 1 }, 8: { s: 'bovo11/rd/set3/numbers/navy_8.webp', r: [24, 10, 271, 300], i: [320, 320], h: 1 }, 9: { s: 'bovo11/rd/set3/numbers/navy_9.webp', r: [27, 10, 266, 300], i: [320, 320], h: 1 } };
FONTS.bar = FONTS.white;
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
  const F = FONTS[font], ch = [...String(txt)];
  if (!ch.length || ch.some((c) => !F[c])) { el.textContent = txt; return false; }
  const g = ch.map((c) => F[c]), tall = Math.max(...g.map((x) => x.h)), ws = g.map((x) => (x.h * x.r[2]) / x.r[3]);
  const u = ws.reduce((a, b) => a + b, 0) + gap * (g.length - 1), s = Math.min((h * fill) / tall, w / u);
  let x = (w - u * s) / 2;
  const bot = (h + tall * s) / 2;
  el.innerHTML = '';
  el.setAttribute('aria-label', String(txt));
  g.forEach((p, i) => { const gh = p.h * s, gw = ws[i] * s; el.appendChild(crop(p.s, p.r, p.i, [x, bot - gh + (p.dy || 0) * s, gw, gh])); x += gw + gap * s; });
  return true;
}
export const short = (n) => { n = Math.max(0, Math.floor(+n || 0)); if (n < 10000) return String(n); if (n >= 1e6) { const m = n / 1e6; return (m < 100 ? Math.floor(m * 10) / 10 : Math.floor(m)) + 'M'; } const k = n / 1000; return (k < 100 ? Math.floor(k * 10) / 10 : Math.floor(k)) + 'K'; };
