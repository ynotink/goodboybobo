// Approved layout in 852 x 1847 design units. The arch replaces the porch.
(function () {
  const P = 'bovo11/rd/game/gb2/',
    V = '?v=1';
  const LAY = {
    counterPanels: {
      goals: { s: 'shared/goals.webp', r: [0, 0, 604, 742], d: [20, 341, 205, 252] },
    },
    pause: { spriteRect: [682, 543, 111, 111] },
    board: { innerRect: [25, 722, 802, 763] },
    boosters: [
      {
        id: 'pawTap',
        spriteRect: [28, 1548, 185, 188],
      },
      {
        id: 'freeSwap',
        spriteRect: [228, 1548, 185, 188],
      },
      {
        id: 'bomb',
        spriteRect: [428, 1548, 185, 188],
      },
      {
        id: 'shuffle',
        spriteRect: [628, 1548, 185, 188],
      },
    ],
    spr: {
      pause: { s: 'shared/05_Gameplay_Pause_Button.webp', r: [42, 45, 1117, 1112], i: [1200, 1200] },
    },
    rambo: {
      r: [26, 32, 982, 1495],
      d: [252.00923076923078, 181.35800673400672, 324.3117948717949, 493.72249158249156],
      x: { happy: 'shared/Rambo_Happy.webp' },
      i: [1024, 1536],
    },
    gly: {
      white: {
        0: { s: 'numbers/white_0.webp', r: [18, 16, 337, 398], i: [371, 432], h: 1 },
        1: { s: 'numbers/white_1.webp', r: [16, 16, 255, 400], i: [290, 432], h: 1 },
        2: { s: 'numbers/white_2.webp', r: [16, 19, 309, 395], i: [341, 432], h: 1 },
        3: { s: 'numbers/white_3.webp', r: [17, 18, 307, 395], i: [342, 432], h: 1 },
        4: { s: 'numbers/white_4.webp', r: [16, 17, 350, 398], i: [384, 432], h: 1 },
        5: { s: 'numbers/white_5.webp', r: [17, 17, 313, 399], i: [346, 432], h: 1 },
        6: { s: 'numbers/white_6.webp', r: [17, 17, 323, 399], i: [356, 432], h: 1 },
        7: { s: 'numbers/white_7.webp', r: [18, 17, 318, 399], i: [354, 432], h: 1 },
        8: { s: 'numbers/white_8.webp', r: [19, 16, 346, 397], i: [381, 432], h: 1 },
        9: { s: 'numbers/white_9.webp', r: [17, 16, 334, 398], i: [370, 432], h: 1 },
        K: { s: 'numbers/white_K.webp', r: [16, 16, 388, 400], i: [420, 432], h: 0.95 },
        ':': { s: 'numbers/white_colon.webp', r: [17, 56, 177, 320], i: [210, 432], h: 0.83 },
        ',': { s: 'numbers/white_comma.webp', r: [16, 215, 155, 199], i: [187, 432], h: 0.43 },
        '+': { s: 'numbers/white_plus.webp', r: [17, 71, 289, 288], i: [322, 432], h: 0.89 },
        '/': { s: 'numbers/white_slash.webp', r: [17, 41, 259, 349], i: [295, 432], h: 1 },
        x: { s: 'numbers/white_x.webp', r: [17, 74, 293, 284], i: [327, 432], h: 1 },
      },
      yellow: {
        0: { s: 'numbers/yellow_0.webp', r: [16, 16, 325, 400], i: [357, 432], h: 1 },
        1: { s: 'numbers/yellow_1.webp', r: [16, 16, 280, 400], i: [314, 432], h: 1 },
        2: { s: 'numbers/yellow_2.webp', r: [16, 16, 311, 399], i: [343, 432], h: 1 },
        3: { s: 'numbers/yellow_3.webp', r: [17, 16, 312, 399], i: [347, 432], h: 1 },
        4: { s: 'numbers/yellow_4.webp', r: [16, 16, 334, 400], i: [366, 432], h: 1 },
        5: { s: 'numbers/yellow_5.webp', r: [16, 16, 301, 400], i: [333, 432], h: 1 },
        6: { s: 'numbers/yellow_6.webp', r: [17, 18, 308, 397], i: [341, 432], h: 1 },
        7: { s: 'numbers/yellow_7.webp', r: [17, 17, 313, 399], i: [347, 432], h: 1 },
        8: { s: 'numbers/yellow_8.webp', r: [16, 16, 318, 400], i: [353, 432], h: 1 },
        9: { s: 'numbers/yellow_9.webp', r: [16, 16, 316, 400], i: [349, 432], h: 1 },
        ':': { s: 'numbers/yellow_colon.webp', r: [18, 56, 167, 318], i: [201, 432], h: 0.83 },
      },
    },
  };
  const KA = 390 / 852,
    RA = (r) => r.map((v) => v * KA);
  // board: fits inside the documented maximum area (innerRect), same centre; real 8 x 8 grid, real masks
  const IN = RA(LAY.board.innerRect);
  const css = document.createElement('style');
  css.textContent = `
.pc>img{scale:1 1!important}
html,body{background:#1d5fae!important}
#g3{position:absolute;left:0;top:0;width:390px;height:845px;z-index:4;pointer-events:none}
#g3 img{position:absolute;display:block;pointer-events:none;-webkit-user-drag:none;max-width:none}
#g3 .sp{position:absolute;overflow:hidden}
#g3 .tap:active{transform:scale(.93)}
#g3 .bs.on .sp{filter:drop-shadow(0 0 5px #fff6b0) drop-shadow(0 0 10px rgba(255,214,60,.95))}
#g3 .bs.on{transform:translateY(-3px) scale(1.05)}
#g3 .bs::after,#g3 .pz::after{content:'';position:absolute;inset:-4px}
#g3 .nr{position:absolute}
#g3 .bump{animation:g3pulse .3s}
#g3 .pmv.low{animation:g3pulse .8s ease-in-out infinite}
@keyframes g3pulse{50%{transform:scale(1.08)}}
#g3 .ok{position:absolute;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8ad146,#3f8a18);border:2px solid #fff;display:flex;align-items:center;justify-content:center;color:#fff;font:900 14px system-ui;box-sizing:border-box}
#g3 .tag{position:absolute;left:95px;width:200px;text-align:center;font:900 15px system-ui;color:#fff;text-shadow:0 1px 3px #000;opacity:0;transition:opacity .25s}
`;
  document.head.appendChild(css);
  const app = document.getElementById('app');
  const g3 = document.createElement('div');
  g3.id = 'g3';
  // crop a source rect of a picture into a screen box (no stretching beyond the package's own source->dest transform)
  function spr(s, r, i, box, cls) {
    const [x, y, w, h] = box,
      [a, b, sw, sh] = r,
      d = document.createElement('div');
    d.className = 'sp' + (cls ? ' ' + cls : '');
    d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    const m = new Image();
    m.alt = '';
    m.draggable = false;
    m.src = s.startsWith('shared/') && s !== 'shared/word_MOVES.webp' ? 'bovo11/rd/phone2/game/' + s.slice(7) + V : P + s + V;
    m.style.cssText = `width:${(i[0] * w) / sw}px;height:${(i[1] * h) / sh}px;left:${(-a * w) / sw}px;top:${(-b * h) / sh}px`;
    d.appendChild(m);
    return d;
  }
  // The single fallback still and the video share the same source rectangle.
  const rb = document.createElement('div');
  rb.style.cssText = 'position:absolute;inset:0';
  g3.appendChild(rb);
  rb.appendChild(spr(LAY.rambo.x.happy, LAY.rambo.r, LAY.rambo.i, RA(LAY.rambo.d)));
  const A = 'bovo11/rd/phone2/game/';
  {
    const c = LAY.counterPanels.goals;
    g3.appendChild(spr(c.s, c.r, [604, 742], RA(c.d)));
  }
  const BOOST = [
    ['pawTap', 'paw_tap', -5, [50, 40, 1100, 1120]],
    ['freeSwap', 'free_swap', 3, [56, 40, 1088, 1120]],
    ['bomb', 'bomb', -5, [49, 40, 1102, 1120]],
    ['shuffle', 'shuffle', 3, [57, 40, 1085, 1120]],
  ];
  function layer(src, r, w, h, rot) {
    const [a, b, sw, sh] = r,
      d = document.createElement('div');
    d.className = 'sp v5bl';
    d.style.cssText = `left:0;top:0;width:${w}px;height:${h}px`;
    const m = new Image();
    m.alt = '';
    m.draggable = false;
    m.src = src;
    const iw = (1200 * w) / sw,
      ih = (1200 * h) / sh,
      l = (-a * w) / sw,
      t = (-b * h) / sh;
    m.style.cssText =
      `position:absolute;width:${iw}px;height:${ih}px;left:${l}px;top:${t}px` +
      (rot ? `;transform:rotate(${rot}deg);transform-origin:${(600 * w) / sw}px ${(600 * h) / sh}px` : '');
    d.appendChild(m);
    return d;
  }
  const MPANEL = { box: [626, 330, 214, 208], img: [1303, 1207] };
  function panelRect() {
    const [x, y, w, h] = MPANEL.box,
      a = MPANEL.img[0] / MPANEL.img[1];
    let pw = w,
      ph = w / a;
    if (ph > h) {
      ph = h;
      pw = h * a;
    }
    return [x + (w - pw) / 2, y + (h - ph) / 2, pw, ph];
  }

  function pr(el, txt, fam, w, h, fill) {
    const F = LAY.gly[fam],
      ch = [...String(txt)];
    if (window.GBFB) GBFB.fill(F, ch, 'sri', fam);
    el.innerHTML = '';
    if (!ch.length || ch.some((c) => !F[c])) return false;
    const g = ch.map((c) => F[c]),
      tall = Math.max(...g.map((x) => x.h)),
      ws = g.map((x) => (x.h * x.r[2]) / x.r[3]),
      gap = 0.035,
      u = ws.reduce((a, b) => a + b, 0) + gap * (g.length - 1);
    const s = Math.min((h * (fill || 0.96)) / tall, w / u);
    let x = (w - u * s) / 2;
    const bot = (h + tall * s) / 2;
    el.setAttribute('aria-label', String(txt));
    g.forEach((p, i) => {
      const gh = p.h * s,
        gw = ws[i] * s;
      el.appendChild(spr(p.s, p.r, p.i, [x, bot - gh, gw, gh]));
      x += gw + gap * s;
    });
    return true;
  }
  const box = (r, cls) => {
    const [x, y, w, h] = r,
      d = document.createElement('div');
    d.className = 'nr' + (cls ? ' ' + cls : '');
    d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    return d;
  };
  // goals (real goal icons + counts)
  const gl = document.createElement('div');
  gl.id = 'g3gl';
  gl.style.cssText = 'position:absolute;inset:0';
  g3.appendChild(gl);
  // moves: live count + the separate MOVES word, drawn once
  const [px, py, pw, ph] = panelRect(),
    R = RA([px, py, pw, ph]);
  const panel = document.createElement('div');
  panel.className = 'sp';
  panel.id = 'v5mp';
  g3.appendChild(panel);
  panel.id = 'v5mp';
  panel.style.cssText = `left:${R[0]}px;top:${R[1]}px;width:${R[2]}px;height:${R[3]}px`;
  panel.innerHTML = `<img alt="" draggable="false" src="${A}moves_panel_bolt_free.webp" style="position:absolute;left:0;top:0;width:100%;height:100%">`;

  const cw = pw * 0.7,
    chh = ph * 0.46,
    MV = RA([px + pw / 2 - cw / 2, py + ph * 0.37 - chh / 2, cw, chh]),
    mv = box(MV, 'pmv');
  g3.appendChild(mv);
  const wa = 619 / 177;
  let ww = pw * 0.64,
    wh = ww / wa;
  if (wh > ph * 0.19) {
    wh = ph * 0.19;
    ww = wh * wa;
  }
  const Wr = RA([px + pw / 2 - ww / 2, py + ph * 0.77 - wh / 2, ww, wh]);

  const word = spr('shared/word_MOVES.webp', [14, 15, 619, 177], [647, 206], Wr);
  word.id = 'v5mw';
  g3.appendChild(word);
  // pause
  const PZ = RA(LAY.pause.spriteRect),
    pz = document.createElement('div');
  pz.className = 'pz tap';
  pz.style.cssText = `position:absolute;left:${PZ[0]}px;top:${PZ[1]}px;width:${PZ[2]}px;height:${PZ[3]}px`;
  {
    const W = LAY.spr.pause;
    pz.appendChild(spr(W.s, W.r, W.i, [0, 0, PZ[2], PZ[3]]));
  }
  pz.setAttribute('aria-label', 'Pause');
  pz.onclick = () => {
    window.BA && BA.play && BA.play('tap', { gap: 60 });
    window.g2pause && g2pause();
  };
  g3.appendChild(pz);
  // boosters: the 4 approved stickers, real inventory in the badge, real booster handler
  const bs = LAY.boosters.map((L, k) => {
    const R = RA(L.spriteRect),
      d = document.createElement('div');
    d.className = 'bs tap';
    d.style.cssText = `position:absolute;left:${R[0]}px;top:${R[1]}px;width:${R[2]}px;height:${R[3]}px`;
    const w = R[2],
      h = R[3],
      [, sym, rot, r] = BOOST[k];
    d.append(
      layer(A + 'booster_base_adaptive.webp', r, w, h, rot),
      layer(A + 'booster_symbol_' + sym + '.webp', r, w, h, 0),
      layer(A + 'booster_count_badge.webp', r, w, h, 0),
    );
    const nw = (0.72 * 274 * w) / r[2],
      nh = (0.72 * 268 * h) / r[3] / 0.9,
      cx = ((960 - r[0]) * w) / r[2],
      cy = ((907 - r[1]) * h) / r[3];
    d._n = box([cx - nw / 2, cy - nh / 2, nw, nh]);
    d.appendChild(d._n);
    d.onclick = () => {
      window.useBooster && useBooster(k);
    };
    g3.appendChild(d);
    return d;
  });
  app.appendChild(g3);
  // live numbers
  let lastGoals = '';
  function draw() {
    if (typeof S === 'undefined' || !S || !S.goals) return;
    {
      const m = Math.max(0, S.moves),
        low = m <= 5,
        k = m + (low ? 'y' : '');
      if (mv.dataset.k !== k) {
        mv.dataset.k = k;
        pr(mv, m, low ? 'yellow' : 'white', MV[2], MV[3]);
      }
      mv.classList.toggle('low', low);
    }
    const gi = goalImg,
      n = S.goals.length,
      key = S.goals.map((g) => gi(g) + '~' + g.k + g.t + ':' + g.left).join('|');
    if (key !== lastGoals) {
      const prev = lastGoals ? lastGoals.split('|').map((x) => +x.split(':')[1]) : null;
      lastGoals = key;
      gl.innerHTML = '';
      const rows = n >= 3 ? [0.2, 0.5, 0.8] : n == 2 ? [0.35, 0.65] : [0.5];
      const slot = (i) => {
        const y = 341 + 252 * rows[i],
          big = n <= 2 ? 1.1 : 1,
          w = 72 * big,
          h = 68 * big,
          cw = 205 * 0.44,
          ch = 60 * big;
        return {
          iconRect: [20 + 205 * 0.28 - w / 2, y - h / 2, w, h],
          countRect: [20 + 205 * 0.7 - cw / 2, y - ch / 2, cw, ch],
        };
      };
      S.goals.slice(0, 3).forEach((g, i) => {
        const Q = slot(i),
          [ix, iy, iw, ih] = RA(Q.iconRect),
          C = RA(Q.countRect),
          bump = prev && prev[i] !== g.left;
        const wrap = document.createElement('div');
        wrap.style.cssText = 'position:absolute;inset:0';
        if (bump) wrap.className = 'bump';
        const ic = new Image();
        ic.alt = '';
        ic.src = v5GoalAsset(gi(g));
        ic.style.cssText = `left:${ix}px;top:${iy}px;width:${iw}px;height:${ih}px;object-fit:contain;filter:drop-shadow(0 1.5px 1.5px rgba(0,20,60,.35))`;
        wrap.appendChild(ic);
        if (g.left > 0) {
          const c = box(C);
          wrap.appendChild(c);
          pr(c, g.left, 'white', C[2], C[3]);
        } else {
          const o = document.createElement('div');
          o.className = 'ok';
          o.textContent = '✓';
          o.style.left = C[0] + C[2] / 2 - 12 + 'px';
          o.style.top = C[1] + C[3] / 2 - 12 + 'px';
          wrap.appendChild(o);
        }
        wrap.style.transformOrigin = `${C[0]}px ${C[1] + C[3] / 2}px`;
        gl.appendChild(wrap);
      });
    }
    const sel = S.booster ?? -1;
    bs.forEach((d, k) => {
      const c = (typeof SAVE !== 'undefined' && SAVE && SAVE.boost && SAVE.boost[k]) || 0,
        kk = c ? String(c) : '+';
      if (d._n.dataset.k !== kk) {
        d._n.dataset.k = kk;
        pr(d._n, kk, 'white', parseFloat(d._n.style.width), parseFloat(d._n.style.height), 0.9);
      }
      d.classList.toggle('on', k === sel);
    });
  }
  // board position: centred in the package's board area
  window.boardTop = function () {
    return (window.G2OFF || 0) + IN[1] + (IN[3] - 8 * CS) / 2;
  };
  window.G3LEFT = IN[0] + (IN[2] - 8 * CS) / 2;

  let lastFit;
  function fit() {
    const insets = GBPILOT.readInsets();
    const { top, bottom, measuredTop, measuredBottom } = insets;
    const key = [innerWidth, innerHeight, top, bottom, measuredTop, measuredBottom].join('|');
    if (lastFit === key) return;
    lastFit = key;
    const detail = 'level ' + JSON.stringify(insets);
    if (parent.GBBD) parent.GBBD.log('safe-area', detail);
    else console.debug('safe-area', detail);
    document.documentElement.style.setProperty('--sat', top + 'px');
    document.documentElement.style.setProperty('--sab', bottom + 'px');
    const k = innerWidth / 390,
      D = (2796 * 390) / 1290,
      H = Math.max(D, innerHeight / k);
    app.style.setProperty('--k', k);
    app.style.height = H + 'px';
    window.G2OFF = H - D;
    window.G2K = k;
    g3.style.top = $('g2skin').style.top = G2OFF + 'px';
    if (S) {
      relayout();
      GBPILOT.layout();
    }
  }
  window.GBB_fitSafe = fit;
  addEventListener('resize', fit);
  fit();
  // Direct game entry has no shell observer.
  const probe = document.getElementById('v5safe');
  if (probe) {
    if (window.ResizeObserver) new ResizeObserver(fit).observe(probe);
    for (const event of ['orientationchange', 'pageshow', 'load'])
      addEventListener(event, () => requestAnimationFrame(fit));
    window.visualViewport?.addEventListener('resize', fit);
    requestAnimationFrame(fit);
  }
  const PO = 'bovo11/rd/game/'; // pop-up lettering (approved Dec 20), unchanged
  const LT = {
    white_0: [0.8514, 1.0],
    white_1: [0.6667, 0.9659],
    white_2: [0.7875, 0.9907],
    white_3: [0.7829, 1.0124],
    white_4: [0.8805, 0.9845],
    white_5: [0.7888, 0.9969],
    white_6: [0.8162, 0.9938],
    white_7: [0.8019, 0.9845],
    white_8: [0.8712, 0.9133],
    white_9: [0.8396, 0.9071],
    white_K: [0.9712, 0.7523],
    white_colon: [0.5763, 0.7307],
    white_comma: [0.7679, 0.5201],
    white_plus: [1.0224, 0.6904],
    white_slash: [0.7712, 0.7307],
    white_x: [1.0144, 0.6471],
    word_MOVES: [3.3548, 1],
    yellow_0: [0.8179, 1.0],
    yellow_1: [0.7067, 1.0028],
    yellow_2: [0.7899, 1.0],
    yellow_3: [0.7905, 1.0028],
    yellow_4: [0.8365, 1.028],
    yellow_5: [0.7541, 1.014],
    yellow_6: [0.7847, 1.028],
    yellow_7: [0.7851, 1.0168],
    yellow_8: [0.8021, 1.0476],
    yellow_9: [0.8033, 1.0252],
    yellow_colon: [0.5372, 0.8291],
    navy_0: [0.8967, 1.0],
    navy_1: [0.8067, 1.0],
    navy_2: [0.8567, 1.0],
    navy_3: [0.83, 1.0],
    navy_4: [0.9533, 1.0],
    navy_5: [0.88, 1.0],
    navy_6: [0.8833, 1.0],
    navy_7: [0.9067, 1.0],
    navy_8: [0.9033, 1.0],
    navy_9: [0.8867, 1.0],
  };
  const LTN = { ':': 'colon', ',': 'comma', '+': 'plus', '/': 'slash', x: 'x', K: 'K' };
  function pn(v, st, h, ov) {
    ov = ov ?? 0.07;
    const s = String(v);
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const c = s[i],
        key = st + '_' + (LTN[c] || c),
        m = LT[key];
      if (!m) continue;
      const dig = /[0-9]/.test(c),
        hh = dig ? h : h * m[1],
        ww = hh * m[0];
      let y = 0;
      if (c === ':' || c === '+' || c === 'x') y = -(h - hh) / 2;
      else if (c === ',') y = hh * 0.28;
      out += `<img src="${PO}lt/${key}.webp" alt="" style="height:${hh.toFixed(2)}px;width:${ww.toFixed(2)}px;margin-left:${i ? (-ov * h).toFixed(2) : 0}px;transform:translateY(${y.toFixed(2)}px)">`;
    }
    return `<span class="pn">${out}</span>`;
  }
  window.G3 = { draw, pn, pr };
})();
