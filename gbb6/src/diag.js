// Diagnostics: a short log that survives a reload, so an iOS web-view crash shows up as "UNEXPECTED RELOAD".
// Open with 5 quick taps in the top-left corner; Copy sends it to the clipboard.
import { BUILD, cacheStats } from './assets.js';
const KEY = 'gbb6_diag', ALIVE = 'gbb6_alive';
let LOG = [];
try { LOG = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) {}
const t0 = Date.now();
let critical=0;
export const criticalCount=()=>critical;
export function log(...a) {
  const message=a.join(' ');
  if(/^(ERROR |REJECT |UNEXPECTED RELOAD|ART LOAD FAIL|IMAGE BUDGET: refused|UNLISTED ASSET|image failed|bg )/.test(message))critical++;
  const line = new Date().toISOString().slice(11, 19) + ' ' + a.join(' ');
  LOG.push(line);
  if (LOG.length > 220) LOG.splice(0, LOG.length - 220);
  try { sessionStorage.setItem(KEY, JSON.stringify(LOG)); } catch (e) {}
}
export function diagInit(App) {
  try {
    if (sessionStorage.getItem(ALIVE) === '1') log('UNEXPECTED RELOAD (the web view restarted while the game was open)');
    sessionStorage.setItem(ALIVE, '1');
  } catch (e) {}
  addEventListener('pagehide', () => { try { sessionStorage.removeItem(ALIVE); } catch (e) {} });
  addEventListener('pageshow', () => { try { sessionStorage.setItem(ALIVE, '1'); } catch (e) {} });
  log('start', BUILD, innerWidth + 'x' + innerHeight, 'dpr ' + devicePixelRatio, navigator.userAgent.replace(/.*OS ([\d_]+).*/, 'iOS $1'));
  addEventListener('error', (e) => log('ERROR', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', (e) => log('REJECT', String(e.reason && e.reason.message || e.reason)));
  // 5 taps top-left
  let taps = [], box;
  addEventListener('pointerdown', (e) => {
    if (e.clientX > 70 || e.clientY > 90) return;
    const now = Date.now();
    taps = taps.filter((t) => now - t < 1500); taps.push(now);
    if (taps.length >= 5) { taps = []; open(); }
  }, true);
  function open() {
    if (!box) {
      box = document.createElement('div'); box.id = 'diag';
      document.body.appendChild(box);
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.a === 'close') box.classList.remove('on');
        if (b.dataset.a === 'copy') { const t = text(); navigator.clipboard?.writeText(t).then(() => (b.textContent = 'Copied'), () => (b.textContent = 'Copy failed')); }
        if (b.dataset.a === 'soak') { box.classList.remove('on'); App.runSoak && App.runSoak(); }
      });
    }
    box.innerHTML = '<button data-a="copy">Copy</button><button data-a="close">Close</button><button data-a="soak">Run soak test</button>\n' + text().replace(/</g, '&lt;');
    box.classList.add('on');
  }
  function text() {
    const c = cacheStats(), m = performance.memory;
    return ['Good Boy Bobo B6 ' + BUILD, 'screen ' + (App.cur || '-') + ', up ' + Math.round((Date.now() - t0) / 1000) + 's, ' + App.transitions + ' screen changes',
      'board pictures held ' + c.n + ' (' + c.mb + ' MB), canvas surfaces ' + Math.round((App.screens.level?.memoryBytes?.()||0)/1e6) + ' MB' + (App.audioMb ? ', decoded SFX ' + App.audioMb() + ' MB (music streaming)' : '') + (m ? ', script ' + Math.round(m.usedJSHeapSize / 1e6) + ' MB' : ''), '', ...LOG].join('\n');
  }
}
