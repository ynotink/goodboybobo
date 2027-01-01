// Start-up screens. The page opens on the Good Boy Bobo Studios card (in index.html, the same picture as the iPhone
// launch image). As soon as the loading screen's own pictures are decoded it replaces the card; its bar shows the true
// share of the start-up files downloaded (preload.js). The cover lifts when those files are in and Home is on screen as
// a finished picture. No fixed wait: a fast or warm start goes straight through. A safety limit (14 s) opens Home anyway
// on a very slow connection; the rest keeps downloading in the background.
import { A } from './assets.js';
import { log } from './diag.js';
const L = 'art26/loading/';
const img = (src, css) => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = A(src); if (css) i.style.cssText = css; return i; };
export function runLoader(pre, homeShown, safe) {
  const boot = document.getElementById('boot'), studio = document.getElementById('studio');
  const root = document.createElement('div'); root.id = 'loading';
  const bg = img(L + 'loading_background.png'); bg.id = 'ld-bg';
  const st = document.createElement('div'); st.className = 'st';
  // logo = the approved premium game logo at the loading screen's placement
  st.append(img('art26/home/Good_Boy_Bobo_Premium_Logo.png', 'left:100px;top:1000px;width:1090px;height:555px'),
    img(L + 'loading_bar_track.png', 'left:85px;top:2248px;width:1120px;height:108px'));
  const fl = img(L + 'loading_bar_fill_left.png'), fm = img(L + 'loading_bar_fill_middle.png'), fr = img(L + 'loading_bar_fill_right.png');
  fm.style.objectFit = 'fill';
  const tip = img(L + 'loading_bar_tip.png', 'width:99px;height:84px;top:2260.5px;display:none');
  st.append(fl, fm, fr, tip, img(L + 'loading_word.png', 'left:465px;top:2376px;width:360px;height:97px'));
  root.append(bg, st);
  boot.appendChild(root);
  const fit = () => {
    const W = innerWidth, H = innerHeight, s = W / 1290, sab = safe.bottom();
    let oy = (H - 2796 * s) / 2;
    if (oy + 2480 * s > H - sab) oy = H - sab - 2480 * s; // keep bar and word above the home indicator
    st.style.transform = `translate(0px,${oy}px) scale(${s})`;
  };
  fit(); addEventListener('resize', fit);
  let shown = 0;
  const draw = () => {
    const p = pre.progress(), P = pre.requiredDone ? 1 : Math.min(p, 0.99);
    if (P < shown) return; shown = P;
    const N = Math.round(1074 * P), y = 'top:2271px;height:63px;';
    const set = (e, x, w) => { if (w <= 0) { e.style.display = 'none'; return; } e.style.cssText = `display:block;${y}left:${x}px;width:${w}px`; };
    if (N === 0) { [fl, fm, fr].forEach((e) => (e.style.display = 'none')); tip.style.display = 'none'; return; }
    if (N === 1) { set(fl, 0, 0); set(fm, 108, 1); set(fr, 0, 0); }
    else { const C = Math.min(49, Math.floor(N / 2)); set(fl, 108, C); set(fm, 108 + C, N - 2 * C); set(fr, 108 + N - C, C); }
    if (N < 50) tip.style.display = 'none';
    else { tip.style.display = 'block'; tip.style.left = Math.max(135, Math.min(1155, 108 + N)) - 49.5 + 'px'; }
  };
  pre.on(draw);
  // swap the studio card for the loading screen once its pictures are decoded (no extra wait)
  const pics = [...root.querySelectorAll('img')];
  const up = Promise.all(pics.map((i) => i.decode().catch(() => {}))).then(() => { draw(); root.style.opacity = 1; studio.style.opacity = 0; log('loading screen up', Math.round(performance.now()) + 'ms'); });
  // the start-up downloads begin once the loading screen's own pictures are in, so they never delay it
  up.then(() => pre.start());
  const limit = up.then(() => new Promise((r) => setTimeout(() => { log('startup safety limit reached'); r(); }, 14000)));
  const done = Promise.race([Promise.all([pre.required, homeShown]), limit]).then(() => {
    draw();
    boot.classList.add('gone');
    removeEventListener('resize', fit);
    setTimeout(() => { boot.remove(); }, 250);
    log('startup done', Math.round(performance.now()) + 'ms');
  });
  return { up, done };
}
