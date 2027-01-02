// Painted numbers: each character is a crop of the approved lettering art, laid out to fit a box.
// Table entries: s = file, r = source rect [x,y,w,h] in the art's design size i = [w,h], h = relative height.
import { A } from './assets.js';
const NUM = 'art26/shared/numbers/';
// Jewel Bold A painted digits (Option C technical exports, Jan 2 2027): white/ivory, gold/yellow and navy, 20 glyphs each.
// Every sprite shares one 432 px canvas with the baseline at 349 and the digit band from row 24 to 372, so glyphs are drawn
// full-height on that canvas (baseline and punctuation position kept) and only their alpha width sets the advance.
// Table: char -> [file, alpha x, alpha width, canvas width].
const JEWEL = {"white":{"0":["white_0.png",8,298,314],"1":["white_1.png",8,228,244],"2":["white_2.png",8,252,268],"3":["white_3.png",8,245,261],"4":["white_4.png",8,284,300],"5":["white_5.png",8,250,266],"6":["white_6.png",8,268,284],"7":["white_7.png",8,254,270],"8":["white_8.png",8,270,286],"9":["white_9.png",8,266,282],":":["white_colon.png",8,106,122],",":["white_comma.png",8,90,106],"-":["white_minus.png",8,185,201],"%":["white_percent.png",8,322,338],".":["white_period.png",8,92,108],"+":["white_plus.png",8,228,244],"/":["white_slash.png",8,230,246],"x":["white_x.png",8,224,240],"K":["white_K.png",8,300,316],"$":["Bobo_White_Painted_Dollar_Sign.png",8,244,260]},"yellow":{"0":["yellow_0.png",8,298,314],"1":["yellow_1.png",8,228,244],"2":["yellow_2.png",8,252,268],"3":["yellow_3.png",8,245,261],"4":["yellow_4.png",8,284,300],"5":["yellow_5.png",8,250,266],"6":["yellow_6.png",8,268,284],"7":["yellow_7.png",8,254,270],"8":["yellow_8.png",8,270,286],"9":["yellow_9.png",8,266,282],":":["yellow_colon.png",8,106,122],",":["yellow_comma.png",8,90,106],"-":["yellow_minus.png",8,185,201],"%":["yellow_percent.png",8,322,338],".":["yellow_period.png",8,92,108],"+":["yellow_plus.png",8,228,244],"/":["yellow_slash.png",8,230,246],"x":["yellow_x.png",8,224,240],"K":["yellow_K.png",8,300,316],"$":["yellow_dollar.png",8,244,260]},"navy":{"0":["navy_0.png",8,298,314],"1":["navy_1.png",8,228,244],"2":["navy_2.png",8,252,268],"3":["navy_3.png",8,245,261],"4":["navy_4.png",8,284,300],"5":["navy_5.png",8,250,266],"6":["navy_6.png",8,268,284],"7":["navy_7.png",8,254,270],"8":["navy_8.png",8,270,286],"9":["navy_9.png",8,266,282],":":["navy_colon.png",8,106,122],",":["navy_comma.png",8,90,106],"-":["navy_minus.png",8,185,201],"%":["navy_percent.png",8,322,338],".":["navy_period.png",8,92,108],"+":["navy_plus.png",8,228,244],"/":["navy_slash.png",8,230,246],"x":["navy_x.png",8,224,240],"K":["navy_K.png",8,300,316],"$":["navy_dollar.png",8,244,260]}};
const BAND_TOP = 24, BAND = 348, CANVAS = 432;
export const FONTS = {};
for (const c in JEWEL) { FONTS[c] = {}; for (const k in JEWEL[c]) { const [f, x, w, iw] = JEWEL[c][k]; FONTS[c][k] = { s: NUM + f, x, w, iw }; } }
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
// lay painted digits out in a box: the digit band fills `fill` of the box height (or less to fit the width), centred
export function paint(el, txt, font, w, h, fill = 0.96, gap = 0.035) {
  const F = FONTS[font], ch = [...String(txt)];
  if (!F || !ch.length || ch.some((c) => !F[c])) { el.textContent = txt; return false; }
  const g = ch.map((c) => F[c]), ws = g.map((x) => x.w / BAND);
  const u = ws.reduce((a, b) => a + b, 0) + gap * (g.length - 1), s = Math.min(h * fill, w / u);
  let x = (w - u * s) / 2;
  const bandTop = (h - s) / 2, k = s / BAND, top = bandTop - BAND_TOP * k;
  el.innerHTML = '';
  el.setAttribute('aria-label', String(txt));
  g.forEach((p, i) => { const gw = ws[i] * s; el.appendChild(crop(p.s, [p.x, 0, p.w, CANVAS], [p.iw, CANVAS], [x, top, gw, CANVAS * k])); x += gw + gap * s; });
  return true;
}
export const short = (n) => { n = Math.max(0, Math.floor(+n || 0)); if (n < 10000) return String(n); if (n >= 1e6) { const m = n / 1e6; return (m < 100 ? Math.floor(m * 10) / 10 : Math.floor(m)) + 'M'; } const k = n / 1000; return (k < 100 ? Math.floor(k * 10) / 10 : Math.floor(k)) + 'K'; };
