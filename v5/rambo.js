// ======== V5 Rambo video (approved Higgsfield idle c2d02ba9 + emotion reel fe7a094b; green removed, colour on top / alpha below) ========
// One opaque Rambo at a time, no blending: every switch happens on a pair of frames that match (measured offline), so his head never jumps.
// Idle = forward part (idleA, loops on its own) with the look-down part (idleB) in between; reactions start only on matching idleA frames
// and return into idleA at a matching frame. The approved still sprites stay underneath as the fallback.
(function () {
  const D = 'a/v5/rambo/',
    VQ = '?v=3',
    FPS = 24,
    on = () => !!window.GBB_V5X;
  const M = {
    pleased: { n: 45, enter: [0, 12, 13, 20, 27, 28], exitAt: 44, exitTo: 27 },
    surprise: { n: 38, enter: [0, 5, 12, 19, 24, 27], exitAt: 27, exitTo: 27 },
    anticipation: { n: 42, enter: [0, 20, 27, 28], exitAt: 40, exitTo: 26 },
    concern: { n: 89, enter: [25, 26], exitAt: 88, exitTo: 26 },
    disappointment: { n: 108, enter: [25, 26], exitAt: 106, exitTo: 11, hold: 1 },
    victory: { n: 46, enter: [0, 5, 12, 27], exitAt: 43, exitTo: 27, hold: 1 },
    disback: { n: 108, enter: [], exitAt: 107, exitTo: 26 },
  };
  const PRI = {
    pleased: 1,
    surprise: 1,
    anticipation: 1,
    concern: 1,
    disappointment: 2,
    disback: 2,
    victory: 3,
  };
  let host = null,
    cv = null,
    gl = null,
    tex = null,
    V = {},
    act = null,
    ready = false,
    failed = false,
    lastDraw = 0,
    shown = false,
    want = null,
    aRuns = 0,
    lastReact = -1e9,
    primed = new Set(),
    frameId = 0,
    reactionTimer = 0,
    covered = false,
    stopped = false,
    lastVideo = null,
    lastVideoTime = -1,
    disbackPending = false,
    clipErrors = new Set(),
    lastS = null,
    won = false,
    lost = false,
    concernDone = false,
    antDone = false,
    init = 0,
    lastMoves = -1,
    moveAt = 0,
    pend = false,
    endgame = false;
  const css = document.createElement('style');
  css.textContent =
    'html.v5rv #g3 .sp:has(img[src*="Rambo_"]){opacity:0!important}html.g3rpop #v5rv{opacity:0!important}#v5rv{position:absolute;pointer-events:none}#v5rv canvas{position:absolute;display:block}';
  document.head.appendChild(css);
  const fi = (v) => Math.floor(v.currentTime * FPS + 0.3);
  function mk(file) {
    const v = document.createElement('video');
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.loop = false;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.disableRemotePlayback = true;
    if (file === 'idleA')
      v.addEventListener('error', () => {
        if (V.A1 === v || V.A2 === v) fail();
      });
    v.src = D + file + '.mp4' + VQ;
    try {
      v.load();
    } catch (e) {}
    return v;
  }
  function drop(n) {
    const v = V[n];
    if (!v) return;
    delete V[n];
    primed.delete(n);
    try {
      v.pause();
      v.removeAttribute('src');
      v.load();
    } catch (e) {}
  }
  function retainExtra(n) {
    for (const k of Object.keys(V))
      if (k !== 'A1' && k !== 'A2' && k !== n && (!act || V[k] !== act.el)) drop(k);
    if (n && !V[n] && !clipErrors.has(n) && Object.keys(V).length < 3) {
      const v = (V[n] = mk(n === 'B' ? 'idleB' : n));
      v.addEventListener('error', () => {
        if (V[n] !== v) return;
        clipErrors.add(n);
        if (want === n) want = null;
        const wasActive = act && act.el === v;
        drop(n);
        if (n === 'disback' || wasActive) {
          disbackPending = false;
          if (V.A1) {
            at(V.A1, 26);
            act = { k: 'A', el: V.A1 };
            play(V.A1);
          }
          if (!V.A2) V.A2 = mk('idleA');
        }
      });
    }
    return V[n];
  }
  function release() {
    for (const n of Object.keys(V)) drop(n);
    try {
      if (gl) {
        gl.deleteTexture(tex);
        const ext = gl.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
      }
    } catch (e) {}
    if (host) host.remove();
    host = cv = gl = tex = act = null;
    lastVideo = null;
    lastVideoTime = -1;
    ready = shown = false;
    want = null;
    aRuns = 0;
    lastDraw = 0;
    lastReact = -1e9;
    lastS = null;
    lastMoves = -1;
    init = 0;
    pend = false;
    disbackPending = false;
    won = lost = concernDone = antDone = false;
    document.documentElement.classList.remove('v5rv');
  }
  function fail() {
    failed = true;
    mediaLog("fallback");
    release();
    stopLoops();
  }
  function glInit() {
    try {
      gl = cv.getContext('webgl', {
        premultipliedAlpha: true,
        alpha: true,
        antialias: false,
        preserveDrawingBuffer: true,
      });
    } catch (e) {}
    if (!gl) return false;
    const sh = (t, s) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        return o;
      },
      p = gl.createProgram();
    gl.attachShader(
      p,
      sh(
        gl.VERTEX_SHADER,
        'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
      ),
    );
    gl.attachShader(
      p,
      sh(
        gl.FRAGMENT_SHADER,
        'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(u.x,u.y*.5)).rgb;float a=texture2D(t,vec2(u.x,.5+u.y*.5)).r;gl_FragColor=vec4(c,a);}',
      ),
    );
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
    gl.useProgram(p);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, 'a');
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [a, c] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, c);
    gl.disable(gl.BLEND);
    return true;
  }
  function draw(v) {
    if (!v || v.readyState < 2 || v.seeking) return false;
    if (v === lastVideo && v.currentTime === lastVideoTime) return true;
    try {
      gl.viewport(0, 0, 600, 900);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      lastVideo = v;
      lastVideoTime = v.currentTime;
    } catch (e) {
      fail();
      return false;
    }
    return true;
  }
  function place() {
    const b = document.querySelector('#g3 .sp img[src*="Rambo_Happy"]');
    if (!b) return false;
    const sp = b.parentNode;
    if (!host || !host.isConnected) {
      host = document.createElement('div');
      host.id = 'v5rv';
      cv = document.createElement('canvas');
      cv.width = 600;
      cv.height = 900;
      host.appendChild(cv);
      sp.parentNode.insertBefore(host, sp.nextSibling);
      if (!glInit()) {
        fail();
        return false;
      }
      V.A1 = mk('idleA');
      V.A2 = mk('idleA');
      act = { k: 'A', el: V.A1 };
    }
    Object.assign(host.style, {
      left: sp.offsetLeft + 'px',
      top: sp.offsetTop + 'px',
      width: sp.offsetWidth + 'px',
      height: sp.offsetHeight + 'px',
      zIndex: getComputedStyle(sp).zIndex,
    });
    Object.assign(cv.style, {
      left: b.offsetLeft + 'px',
      top: b.offsetTop + 'px',
      width: b.offsetWidth + 'px',
      height: b.offsetHeight + 'px',
    });
    return true;
  }
  const fe = window.frameElement,
    away = () =>
      document.hidden || !on() || !!(fe && fe.classList.contains('off') && !fe.classList.contains('peek'));
  const play = (v) => {
    try {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  };
  const at = (v, k) => {
    try {
      v.pause();
      v.currentTime = (k + 0.02) / FPS;
    } catch (e) {}
  };
  // Keep idle pair plus at most one other decoder. Decode only the requested clip.
  function prime() {
    for (const n of ['A2', ...Object.keys(V).filter((k) => k !== 'A1' && k !== 'A2')]) {
      const v = V[n];
      if (!v || primed.has(n) || v.__pr || v === act.el) continue;
      if (v.readyState < 2) continue;
      v.__pr = 1;
      const done = () => {
        if (V[n] !== v || v === act?.el) return;
        at(v, n === 'A2' && act.k === 'C' ? M[act.name].exitTo : 0);
        primed.add(n);
      };
      try {
        const p = v.play();
        if (p && p.then)
          p.then(() => setTimeout(done, 40)).catch(() => {
            if (V[n] === v) v.__pr = 0;
          });
        else setTimeout(done, 40);
      } catch (e) {
        v.__pr = 0;
      }
      return;
    }
  }
  const spare = () => (act.el === V.A1 ? V.A2 || V.A1 : V.A1);
  const LOG = [];
  function cut(k, el, name) {
    const old = act.el;
    try {
      LOG.push([
        act.k + (act.name ? ':' + act.name : ''),
        fi(old),
        k + (name ? ':' + name : ''),
        fi(el),
        Math.round(performance.now()),
      ]);
      if (LOG.length > 200) LOG.shift();
    } catch (e) {}
    act = { k, el, name };
    play(el);
    draw(el);
    if (old && old !== el) {
      try {
        old.pause();
      } catch (e) {}
    }
  }
  function step() {
    if (!act) return;
    const now = performance.now(),
      el = act.el;
    if (act.k === 'A') {
      const i = fi(el);
      if (want) retainExtra(want);
      else if (!endgame && aRuns >= 1) retainExtra('B');
      else retainExtra(null);
      if (want && V[want] && primed.has(want) && M[want].enter.indexOf(i) >= 0 && !V[want].seeking) {
        const n = want;
        want = null;
        lastReact = now;
        const old = el;
        cut('C', V[n], n);
        at(spare(), M[n].exitTo);
        at(old, M[n].exitTo);
        return;
      }
      if (el.ended || (i >= 28 && el.currentTime >= el.duration - 0.01)) {
        const nx = spare();
        if (!want && !endgame && aRuns >= 2 && V.B && primed.has('B') && !V.B.seeking) {
          aRuns = 0;
          const old = el;
          cut('B', V.B, null);
          at(old, 0);
          at(nx, 0);
        } else if (!nx.seeking && nx.readyState >= 2 && (nx === V.A1 || primed.has('A2'))) {
          aRuns++;
          const old = el;
          cut('A', nx, null);
          at(old, 0);
        }
      }
    } else if (act.k === 'B') {
      if (el.ended) {
        const nx = spare();
        if (!nx.seeking) {
          cut('A', nx, null);
          drop('B');
        }
      }
    } else {
      const m = M[act.name],
        i = fi(el);
      if (act.name === 'disappointment' && disbackPending && el.ended) {
        if (clipErrors.has('disback')) {
          reset();
          return;
        }
        if (V.A2) drop('A2');
        const back = retainExtra('disback');
        if (back && primed.has('disback') && !back.seeking) {
          cut('C', back, 'disback');
          drop('disappointment');
          disbackPending = false;
          V.A2 = mk('idleA');
          at(V.A1, M.disback.exitTo);
          return;
        }
      }
      if (!m.hold && (i >= m.exitAt || el.ended)) {
        // A newly primed A2 may still be at zero after disback. Never cut to it.
        const nx = [V.A1, V.A2].find((v) => v && !v.seeking && v.readyState >= 2 && fi(v) === m.exitTo);
        if (!nx) {
          // A stalled seek must not leave the final reaction frame pinned forever.
          if (!act.waiting) act.waiting = now;
          if (now - act.waiting > 1500) {
            reset();
            return;
          }
          for (const v of [V.A1, V.A2]) if (v && !v.seeking && v.readyState >= 2) at(v, m.exitTo);
          return;
        }
        {
          const old = el;
          cut('A', nx, null);
          for (const k of Object.keys(V)) if (V[k] === old) drop(k);
          at(nx === V.A1 ? V.A2 : V.A1, 0);
        }
      }
    }
  }
  function frame() {
    frameId = 0;
    if (stopped || failed || document.hidden) return;
    frameId = requestAnimationFrame(frame);
    if (!gl || !host || !act || away()) return;
    step();
    const ok = draw(act.el);
    const now = performance.now();
    if (ok) lastDraw = now;
    if (ok && !ready && act.el.currentTime > 0) {
      ready = true;
      mediaLog("first decoded frame");
    }
    const show = ready && now - lastDraw < 450;
    if (show !== shown) {
      shown = show;
      document.documentElement.classList.toggle('v5rv', show);
    } // never leave him invisible
    if (ready && act) prime();
    // Prime the two idle clips on entry, then stop drawing behind Ready.
    if (covered && shown) {
      stopLoops();
      act.el.pause();
    }
  }
  function go(n) {
    if (failed || clipErrors.has(n) || !M[n] || n === 'disback') return;
    if (!ready) {
      if (PRI[n] > 1) want = n;
      return;
    }
    const now = performance.now();
    if (act.k === 'C' && PRI[n] <= PRI[act.name]) return;
    if (want && PRI[n] <= PRI[want] && n !== want) return;
    if (PRI[n] === 1 && now - lastReact < 2600) return;
    if (act.k === 'C' && PRI[n] > PRI[act.name]) {
      want = n;
      return;
    }
    want = n;
  }
  function reset() {
    if (reactionTimer) clearTimeout(reactionTimer);
    won = lost = concernDone = antDone = false;
    init = 0;
    lastMoves = -1;
    pend = false;
    want = null;
    disbackPending = false;
    if (act && act.k !== 'A' && V.A1) {
      const old = act.el;
      at(V.A1, 0);
      act = { k: 'A', el: V.A1 };
      play(V.A1);
      try {
        old.pause();
        at(old, 0);
      } catch (e) {}
      retainExtra(null);
      if (!V.A2) V.A2 = mk('idleA');
    }
  }
  function sync() {
    try {
      if (preparing || failed || stopped) return;
      if (away()) {
        if (host) release();
        return;
      }
      if (!host && !place()) return;
      if (act && act.el.paused && !act.el.ended) play(act.el);
      const S = window.S_ && window.S_();
      if (!S) return;
      const lk = S.li + '|' + (S.goals ? S.goals.length : 0);
      if (lk !== lastS) {
        lastS = lk;
        reset();
      }
      const left = (S.goals || []).reduce((a, g) => a + Math.max(0, g.left || 0), 0);
      if (!init && left) init = left;
      const done = !!(S.goals && S.goals.length && left === 0);
      endgame = done || S.moves <= 4 || (init && left <= Math.ceil(init * 0.2));
      if (done && !won) {
        won = true;
        go('victory');
        return;
      }
      if (S.over && !done && !lost && S.moves <= 0) {
        lost = true;
        go('disappointment');
        return;
      }
      if (lost && !S.over && S.moves > 0) {
        lost = false;
        if (want === 'disappointment') want = null;
        if (act && act.name === 'disappointment') {
          disbackPending = true;
          want = null;
        }
      }
      if (S.over) return;
      if (!concernDone && S.moves > 0 && S.moves <= 3) {
        concernDone = true;
        go('concern');
      }
      if (!antDone && init && left > 0 && S.moves > 3 && left <= Math.max(2, Math.ceil(init * 0.15))) {
        antDone = true;
        go('anticipation');
      }
      const now = performance.now();
      if (lastMoves >= 0 && S.moves < lastMoves) {
        moveAt = now;
        pend = true;
        if (reactionTimer) clearTimeout(reactionTimer);
        reactionTimer = setTimeout(sync, 760);
      }
      lastMoves = S.moves;
      if (pend && now - moveAt > 750) {
        pend = false;
        if (lastReact < moveAt && now - lastReact > 5000 && !want) go('pleased');
      }
    } catch (e) {}
  }
  ['touchstart', 'pointerdown'].forEach((e) =>
    addEventListener(
      e,
      () => {
        try {
          if (!routing && !covered && !away() && act && act.el.paused && !act.el.ended) play(act.el);
        } catch (x) {}
      },
      { capture: true, passive: true },
    ),
  );
  function stopLoops() {
    stopped = true;
    if (reactionTimer) clearTimeout(reactionTimer);
    if (frameId) cancelAnimationFrame(frameId);
    reactionTimer = frameId = 0;
  }
  // A newly requested frame is kept behind the shell until Ready has art.
  // Its two detached decoders and WebGL surface can wait for that handoff.
  let preparing = !!fe?.classList.contains('hid');
  let inVictory = false;
  let routing = false;
  function mediaLog(event) {
    window.parent?.GBBD?.log('rambo', event + ' videos=' + Object.keys(V).length +
      ' frame=' + (act ? fi(act.el) : '-') + ' covered=' + !!covered);
  }
  function startLoops() {
    if (preparing || inVictory || routing || failed || document.hidden || (covered && shown)) return;
    stopped = false;
    sync();
    if (!frameId) frameId = requestAnimationFrame(frame);
  }
  addEventListener('pagehide', () => {
    stopLoops();
    release();
  });
  addEventListener('pageshow', startLoops);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoops();
      release();
    } else startLoops();
  });
  startLoops();
  window.GBB_RV = {
    reveal() {
      preparing = false;
      startLoops();
    },
    suspend() {
      routing = true;
      stopLoops();
      release();
    },
    routePause(value) {
      routing = value;
      if (value) {
        stopLoops();
        act?.el.pause();
      } else startLoops();
    },
    cover(kind) {
      const resume = covered;
      inVictory = kind === 'clear';
      covered = kind === 'ready' || kind === 'clear';
      if (kind === 'clear') {
        stopLoops();
        release();
      } else if (!covered && resume) {
        startLoops();
        mediaLog("uncovered");
      }
    },
    reset,
    sync,
    go,
    V: () => V,
    log: () => LOG.slice(),
    state: () => ({
      ready,
      failed,
      shown,
      k: act && act.k,
      name: act && act.name,
      f: act && fi(act.el),
      want,
      primed: [...primed].length,
    }),
  };
})();
