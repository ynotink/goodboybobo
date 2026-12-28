// Only the approved plate and aerial bursts are needed in this route.
(function () {
  const P = GBPILOT,
    RMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let st = null;
  const MV = 'a/v5/victory2/',
    CC = 'bovo11/rd/pop/03_Level_Clear/',
    GV = 'a/v5/victory3/',
    MI = {};
  const VP = 'a/v5/victory4/',
    VPL = [
      'victory_backplate',
      'rambo_happy_trimmed',
      'star_gold',
      'star_silver',
      'bone_gold',
      'continue_button',
    ],
    VPI = {};
  const plateReady = () => VPL.every((n) => VPI[n] && VPI[n].complete && VPI[n].naturalWidth && VPI[n]._ok);
  function plateFit() {
    const { W, H } = dims();
    let s = Math.max(W / 852, H / 1846);
    const n0 = 50,
      n1 = 1565;
    if ((n1 - n0) * s > H) s = H / (n1 - n0); // never lose the title or Continue
    const w = 852 * s,
      h = 1846 * s,
      x = (W - w) / 2;
    let y = H / 2 - ((n0 + n1) / 2) * s;
    if (h >= H) y = Math.min(0, Math.max(H - h, y));
    else y = (H - h) / 2;
    return { s, x, y, w, h };
  }
  let approvedPromise = null,
    approvedReady = false;
  function approvedImage(url, onImage) {
    return new Promise((resolve) => {
      const im = document.createElement('img');
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        if (ok) im._ok = 1;
        resolve(ok);
      };
      onImage(im);
      im.onload = () => finish(im.naturalWidth > 0);
      im.onerror = () => finish(false);
      im.decoding = 'async';
      im.src = url;
      if (im.decode)
        im.decode().then(
          () => finish(im.naturalWidth > 0),
          () => {
            if (im.complete) finish(im.naturalWidth > 0);
          },
        );
      if (im.complete && im.naturalWidth) finish(true);
    });
  }
  function prepareApproved() {
    if (approvedPromise) return approvedPromise;
    const images = VPL.map((n) => approvedImage(VP + n + '.webp?v=1', (im) => (VPI[n] = im)));
    // Both painted reward labels and aerial-burst atlas are dependencies of victory4, not obsolete variants.
    ['08_Reward_Plus', '09_Reward_Bones_Label'].forEach((n) =>
      images.push(approvedImage(CC + n + '.webp', (im) => (MI[n] = im))),
    );
    images.push(approvedImage(MV + 'celebration_atlas.png?v=1', (im) => (MI.atlas = im)));
    const sky = new Promise((resolve) => {
      if (window.BoboVictorySky) return resolve(true);
      const sc = document.createElement('script');
      sc.src = GV + 'victory-sky.js?v=1';
      sc.onload = () => resolve(!!window.BoboVictorySky);
      sc.onerror = () => resolve(false);
      document.head.appendChild(sc);
    });
    approvedPromise = Promise.all([...images, sky]).then(
      (ok) => (approvedReady = ok.every(Boolean) && plateReady()),
      () => false,
    );
    return approvedPromise;
  }
  const root = () => document.getElementById('g3pop'),
    dims = () => {
      const r = root();
      return { W: 390, H: (r && r.clientHeight) || 845 };
    };
  function scene() {
    if (st && st.el.isConnected) return st;
    if (!approvedReady) return null;
    const r = root();
    if (!r || !r.parentNode) return null;
    const el = document.createElement('div');
    el.id = 'v5vic';
    el.style.cssText =
      'position:absolute;left:0;top:0;width:390px;height:100%;z-index:599;overflow:hidden;opacity:0;transition:opacity .22s ease-out;pointer-events:none;background:#4aa6e6';
    const fill = document.createElement('div');
    fill.style.cssText = `position:absolute;inset:-30px;background:url(${VPI.victory_backplate.src}) 48% 34%/cover;filter:blur(18px) saturate(1.1)`;
    el.appendChild(fill);

    const show = () => requestAnimationFrame(() => (el.style.opacity = '1'));
    {
      fill.style.display = 'none';
      const f = plateFit(),
        { H } = dims();
      const bp = document.createElement('img');
      bp.src = VPI.victory_backplate.src;
      bp.alt = '';
      bp.style.cssText = `position:absolute;left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px;pointer-events:none`;
      if (f.w < 389.5) {
        fill.style.display = 'block';
        fill.style.backgroundImage = `url(${VPI.victory_backplate.src})`;
        fill.style.backgroundPosition = '50% 50%';
      }
      el.appendChild(bp);
      const cv = document.createElement('canvas');
      cv.style.cssText = 'position:absolute;left:0;top:0;width:390px;height:' + H + 'px;pointer-events:none';
      el.appendChild(cv);
      r.parentNode.insertBefore(el, r);
      const k = Math.min(
        3,
        Math.max(1, (el.getBoundingClientRect().width / 390 || 1) * (devicePixelRatio || 1)),
      );
      cv.width = Math.round(390 * k);
      cv.height = Math.round(H * k);
      const cx = cv.getContext('2d');
      let done = false;
      // existing aerial bursts, on the same clock as before, in the sky band down to Rambo's ears; cleared once they have burned out
      const fr = () => {
        if (!cv.isConnected || done) return;
        cx.setTransform(k, 0, 0, k, 0, 0);
        cx.clearRect(0, 0, 390, H);
        if (st && st.ui) {
          const ge = performance.now() - st.uiT0;
          try {
            if (window.BoboVictorySky && MI.atlas && MI.atlas.complete)
              BoboVictorySky.draw(
                cx,
                MI.atlas,
                {
                  x: 0,
                  y: 0,
                  width: 390,
                  height: H,
                  elapsed: ge - 30,
                  starCount: st.stars || 1,
                  reduceMotion: !!RMO,
                },
                { y: f.y + 380 * f.s },
              );
          } catch (x) {}
          try {
            st.ui.tick(ge);
            st.ui.place(ge);
          } catch (x) {}
          if (ge > 3600 && st.ui.settled) {
            cx.clearRect(0, 0, 390, H);
            done = true;
            return;
          }
        }
        requestAnimationFrame(fr);
      };
      fr();
      show();
    }

    return (st = { el });
  }
  const smooth01 = (x) => {
    x = Math.min(1, Math.max(0, x));
    return x * x * (3 - 2 * x);
  };
  function buildPlateUI(card, r, stars) {
    const pic = card.querySelector('img.pic');
    if (pic) pic.style.setProperty('opacity', '0', 'important');
    card.style.setProperty('visibility', 'hidden', 'important');
    card.style.setProperty('transition', 'none', 'important');
    [...card.children]
      .filter((c) => c.tagName === 'DIV' && !c.classList.contains('hit') && c.querySelector('.nm'))
      .forEach((nb) => (nb.style.display = 'none'));
    const d = r.querySelector('.dim');
    if (d) d.style.setProperty('background', 'rgba(4,22,60,0)', 'important');
    const f = plateFit(),
      X = (v) => f.x + v * f.s,
      Y = (v) => f.y + v * f.s,
      S = (v) => v * f.s;
    const ui = document.createElement('div');
    ui.id = 'v5gripui';
    ui.style.cssText =
      'position:absolute;left:0;top:0;width:390px;height:100%;pointer-events:none;opacity:0;z-index:2';
    r.appendChild(ui);
    const img = (n, cx, top, w, h) => {
      const im = document.createElement('img');
      im.src = VPI[n].src;
      im.alt = '';
      im.draggable = false;
      im.style.cssText = `position:absolute;left:${X(cx) - S(w) / 2}px;top:${Y(top)}px;width:${S(w)}px;height:${S(h)}px;pointer-events:none;max-width:none`;
      ui.appendChild(im);
      return im;
    };
    // Rambo: the existing sprite, uniform size only; soft contact shadow where his paws meet the panel lip
    const sh = document.createElement('div');
    sh.style.cssText = `position:absolute;left:${X(426) - S(200)}px;top:${Y(986)}px;width:${S(400)}px;height:${S(30)}px;border-radius:50%;background:radial-gradient(closest-side,rgba(8,24,70,.32),rgba(8,24,70,0));pointer-events:none`;
    ui.appendChild(sh);
    const rw = (620 * 1023) / 1527,
      ram = img('rambo_happy_trimmed', 426, 380, rw, 620);
    ram.style.transformOrigin = '50% 100%';
    // three slots: silver for every slot, gold laid over the earned ones (same registration), revealed on the existing clock
    const L = [
        [218, 1132, 184],
        [426, 1114, 219],
        [634, 1132, 184],
      ],
      ui2 = { stars: [], settled: false };
    L.forEach(([cx, cy, w], i) => {
      const h = (w * 710) / 745;
      img('star_silver', cx, cy - h / 2, w, h);
      if (i < stars) {
        const g = img('star_gold', cx, cy - h / 2, w, h);
        g.style.opacity = '0';
        ui2.stars[i] = { el: g, x: X(cx), y: Y(cy), w: S(w) };
      }
    });
    // reward row: approved bone + the game's own reward lettering (plus, painted digits, "bones" word), kept centred for any amount
    const row = document.createElement('div');
    row.style.cssText = 'position:absolute;left:0;top:0;height:0;pointer-events:none;transform-origin:0 0';
    ui.appendChild(row);
    // Existing tight WebPs of the same lettering. Preserve the plate's eight-pixel left inset.
    const piece = (name, w, h, top, left) => {
      const slot = document.createElement('div'),
        im = MI[name];
      slot.style.cssText =
        'position:absolute;overflow:hidden;width:' + w + 'px;height:' + h + 'px;top:' + top + 'px';
      im.alt = '';
      im.style.cssText = 'position:absolute;max-width:none;left:' + left + 'px;top:0';
      slot.appendChild(im);
      row.appendChild(slot);
      return slot;
    };
    const plus = piece('08_Reward_Plus', 58, 82, -43, 0),
      word = piece('09_Reward_Bones_Label', 291, 105, -56, -8);
    const K = 69 / 105,
      BW = 125 / K,
      BH = (BW * 467) / 633,
      GAP = 12 / K; // card-lettering units -> reference units: "bones" word box = 69 ref px tall
    const bone = document.createElement('img');
    bone.src = VPI.bone_gold.src;
    bone.alt = '';
    bone.style.cssText = `position:absolute;width:${BW}px;height:${BH}px;top:${-BH / 2}px;max-width:none`;
    row.appendChild(bone);
    const amt = document.createElement('div');
    amt.style.cssText =
      'position:absolute;display:flex;align-items:center;white-space:nowrap;top:-65px;height:122px';
    row.appendChild(amt);
    const relay = () => {
      const aw = amt.firstChild ? amt.firstChild.offsetWidth : 0,
        tot = BW + GAP + 58 + 16 + aw + 20 + 291;
      let x = -tot / 2;
      bone.style.left = x + 'px';
      x += BW + GAP;
      plus.style.left = x + 'px';
      x += 58 + 16;
      amt.style.left = x + 'px';
      x += aw + 20;
      word.style.left = x + 'px';
      const sc = Math.min(K, 510 / tot) * f.s;
      row.style.transform = `translate(${X(426)}px,${Y(1277)}px) scale(${sc})`;
    };
    ui2.setAmt = (v) => {
      amt.innerHTML = G3.pn(v, 'white', 97.6);
      relay();
    };
    ui2.setAmt(0);
    // Continue: the existing tap area (handler, press feedback, routing unchanged) wearing the approved button art
    const cw = 584,
      ch = (cw * 566) / 1990,
      hits = [...card.querySelectorAll('.hit')];
    hits.forEach((hb) => {
      ui.appendChild(hb);
      hb.style.pointerEvents = 'auto';
      Object.assign(hb.style, {
        left: X(426) - S(cw) / 2 + 'px',
        top: Y(1446) - S(ch) / 2 + 'px',
        width: S(cw) + 'px',
        height: S(ch) + 'px',
        borderRadius: S(ch) / 2 + 'px',
      });
      const pr = hb.querySelector('img.pr');
      if (pr) {
        const set = () => {
          pr.src = VPI.continue_button.src;
          Object.assign(pr.style, {
            left: '0px',
            top: '0px',
            width: S(cw) + 'px',
            height: S(ch) + 'px',
            transformOrigin: '50% 50%',
            maxWidth: 'none',
          });
        };
        set();
        hb._sync = set;
      }
    });
    // entrance on the existing clock: everything fades in with Rambo rising a few px into place (no stretch); settled by 350 ms
    ui2.place = (ge) => {
      const rm = !!RMO,
        t = rm ? 1 : Math.min(1, Math.max(0, ge / 350)),
        e = 1 - Math.pow(1 - t, 3);
      ui.style.opacity = String(e);
      ram.style.transform = `translateY(${(1 - e) * S(26)}px) scale(${0.965 + 0.035 * e})`;
      sh.style.opacity = String(e);
      if (ge > 1300) ui2.settled = true;
    };
    ui2.tick = () => {};
    return ui2;
  }
  // everything on one clock (ms since Rambo + card start entering): stars at 380/580/780, count from the first star to 1200
  function revealGrip(ui, bones) {
    const list = ui.stars.filter(Boolean),
      rm = !!RMO;
    let last = -1;
    ui.tick = (ge) => {
      list.forEach((s, i) => {
        if (s.t) return;
        if (rm || ge >= 380 + i * 200) {
          s.t = performance.now();
          s.el.style.opacity = '1';
          if (!rm)
            try {
              if (window.GBBMotion) {
                GBBMotion.star(s.el);
                let gl = ui.__gl;
                if (!gl) {
                  const r0 = document.getElementById('v5gripui');
                  if (r0) {
                    gl = document.createElement('div');
                    gl.className = 'gbb-glint-layer';
                    r0.appendChild(gl);
                    ui.__gl = gl;
                  }
                }
                if (gl && s.w) GBBMotion.glints(gl, s.x, s.y, 'small');
              } else
                s.el.animate(
                  [
                    { transform: 'scale(.3)', opacity: 0 },
                    { transform: 'scale(1.15)', opacity: 1, offset: 0.6 },
                    { transform: 'scale(1)', opacity: 1 },
                  ],
                  { duration: 220, easing: 'ease-out' },
                );
            } catch (e) {}
          try {
            window.BA && BA.play('starland' + i, { __v5: 1 });
          } catch (e) {}
        }
      });
      const c0 = list.length ? 380 : 150,
        c1 = 1200,
        v = rm || ge >= c1 ? bones : ge < c0 ? 0 : Math.round(bones * smooth01((ge - c0) / (c1 - c0)));
      if (v !== last) {
        last = v;
        try {
          ui.setAmt(v);
        } catch (e) {}
      }
    };
  }

  P.prepareVictory = prepareApproved;
  P.present = (card, r, stars, bones) => {
    const sc = scene();
    sc.stars = stars;
    const ui = buildPlateUI(card, r, stars);
    sc.uiT0 = performance.now();
    sc.ui = ui;
    revealGrip(ui, bones);
  };
})();
