// Soak test (runs on the phone): 100 screen changes, then levels 1-50 played with real animations, while logging
// memory, frame timing and turn time to the diagnostics log. Nothing is written to the player's save while it runs
// (App.soak blocks stars, bones, lives and booster changes). Start: diagnostics panel "Run soak test", or ?soak=1.
import { log, criticalCount } from './diag.js';
import { cacheStats } from './assets.js';
import { Audio } from './audio.js';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// waits for a condition; a timeout fails the whole soak test (it never silently carries on)
const until = async (fn, what, ms = 20000) => { const t = performance.now(); while (!fn()) { if (performance.now() - t > ms) throw Error('TIMEOUT waiting for ' + what); await sleep(50); } };
let frames = [];
function sampleFrames() { let last = 0; const f = (t) => { if (last) frames.push(t - last); last = t; if (soakOn) requestAnimationFrame(f); }; requestAnimationFrame(f); }
let soakOn = false;
let appStats;
const stats = () => { const c = cacheStats(), m = performance.memory; return `pictures ${c.mb}MB decoded SFX ${Audio.mem()}MB (music streaming)` + (appStats ? ` surfaces ${Math.round((appStats.screens.level?.memoryBytes?.()||0)/1e6)}MB` : '') + (m ? ` script ${Math.round(m.usedJSHeapSize / 1e6)}MB` : ''); };
// every frame counts, stalls included (a stall is a frame longer than 50 ms; anything over 100 ms is reported as a hitch)
let allStalls = 0, allHitches = 0, worstEver = 0;
function frameStats() {
  const f = frames.slice().sort((a, b) => a - b); frames = [];
  if (!f.length) return 'no frames';
  const avg = f.reduce((a, b) => a + b, 0) / f.length, stalls = f.filter((x) => x > 50).length, hitches = f.filter((x) => x > 100).length, worst = f[f.length - 1];
  allStalls += stalls; allHitches += hitches; worstEver = Math.max(worstEver, worst);
  return `fps ${Math.round(1000 / avg)} p95 ${f[Math.floor(f.length * 0.95)].toFixed(1)}ms worst ${worst.toFixed(0)}ms stalls ${stalls} hitches ${hitches}`;
}

export const Soak = {
  init(App) {
    appStats=App;
    App.runSoak = () => this.run(App, App.soakOpts || {});
    App.audioMb = () => Audio.mem();
    App.audioState = () => Audio.musicState();
    App.memoryStats = () => {
      const c=cacheStats(), hidden=[...document.querySelectorAll('.scr[hidden],#bars[hidden]')];
      return {boardBitmapMB:c.mb,boardBitmapPeakMB:c.peakMb,refused:c.refused,decoding:c.decoding,queued:c.queued,
        canvasMB:Math.round((App.screens.level?.memoryBytes?.()||0)/1e6),decodedSfxMB:Audio.mem(),screens:Object.keys(App.screens).length,
        hiddenMedia:hidden.reduce((n,r)=>n+r.querySelectorAll('img[src],video[src]').length,0),critical:criticalCount()};
    };
    if (/[?&]soak=1/.test(location.search)) setTimeout(() => this.run(App), 1500);
  },
  async run(App, opts = {}) {
    if (soakOn) return;
    soakOn = true; App.soak = true; frames = []; allStalls = allHitches = worstEver = 0;
    const startCritical=criticalCount(),startRefused=cacheStats().refused;
    const check=()=>{const m=App.memoryStats();if(m.refused!==startRefused||m.boardBitmapPeakMB>24||m.canvasMB>24||m.screens>2||m.hiddenMedia||m.critical!==startCritical)throw Error('foundation budget or resource check '+JSON.stringify(m));};
    const T = opts.transitions ?? 100, N = opts.levels ?? 50, MOVES = opts.moves ?? 10, t0 = performance.now();
    log('SOAK START', T + ' screen changes, levels 1-' + N, stats());
    sampleFrames();
    const lvl = () => App.screens.level;
    const answer = (kind) => ({ ready: 'play', clear: 'cont', oom: 'give', soclose: 'map', nolives: 'map', paused: 'resume', booster: 'x', bones: 'not' })[kind];
    try {
      // 1) screen changes: Home <-> a level's Ready card
      for (let i = 0; i < T; i += 2) {
        App.go('level', (i / 2) % N);
        await until(() => lvl() && lvl().cards.open === 'ready', 'Ready card (screen change ' + (i + 1) + ')');
        App.go('home');
        await sleep(120);
        if ((i + 2) % 20 === 0) {check(); log('soak changes', i + 2, stats(), frameStats());}
      }
      // 2) levels 1..N with real animations; the test answers every card itself
      let wins = 0;
      App.soakAnswer = answer;
      for (let li = 0; li < N; li++) {
        App.go('level', li);
        await until(() => lvl() && lvl().cards.open === 'ready', 'Ready card, level ' + (li + 1));
        const L = lvl();
        await until(() => L.game && !L.busy && !L.cards.open, 'level ' + (li + 1) + ' to start');
        let moves = 0, turnMs = [];
        const cap = li % 5 === 4 ? 999 : MOVES; // every fifth level is played to the end (win or out of moves)
        while (moves < cap && L.game && !L.game.over && App.cur === 'level') {
          await until(() => !L.busy || !L.game, 'move to finish, level ' + (li + 1), 30000);
          if (!L.game || L.game.over || L.cards.open) break;
          const m = L.game.findMove();
          if (!m) break;
          await L.run(() => L.game.swap(m[0], m[1]));
          if (L.lastTurnMs) turnMs.push(L.lastTurnMs);
          moves++;
        }
        const won = !!(L.game && L.game.won), ended = !!(L.game && L.game.over);
        if (won) wins++;
        if (ended) await until(() => App.cur === 'home', 'return Home after level ' + (li + 1), 30000); // the win / out-of-moves cards lead back Home
        else App.go('home');
        await sleep(150);
        const tm = turnMs.length ? Math.round(turnMs.reduce((a, b) => a + b, 0) / turnMs.length) : 0;
        check();
        log('soak level', li + 1, won ? 'won' : ended ? 'lost' : moves + ' moves', 'turn ' + tm + 'ms', stats(), frameStats());
      }
      check();
      log('SOAK PASS', Math.round((performance.now() - t0) / 1000) + 's', App.transitions + ' screen changes', wins + ' wins', `all frames: stalls ${allStalls} hitches ${allHitches} worst ${worstEver.toFixed(0)}ms`, stats());
    } catch (e) {
      log('SOAK FAIL', e && e.message, `stalls ${allStalls} hitches ${allHitches} worst ${worstEver.toFixed(0)}ms`, stats());
    } finally {
      soakOn = false; App.soak = null; App.soakAnswer = null;
    }
  },
};
