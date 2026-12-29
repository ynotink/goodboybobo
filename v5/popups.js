/* Good Boy Bobo - approved pop-ups (PREVIEW ONLY). Each pop-up is ONE complete picture from ChatGPT (exactly the approved
   design, number spots left empty), shown as-is - nothing is cut out. The game adds the live painted numbers and the level's
   real goal pieces in the empty spots, and makes the painted buttons tappable. One picture per state (stars, switches, booster). */
(function () {
  const PP = 'bovo11/rd/pop3/',
    H = {
      ready: {
        play: [212, 1052, 693, 219],
        map: [296, 1266, 509, 131],
        icons: [
          [182, 630, 205, 199],
          [446, 632, 211, 201],
          [706, 629, 222, 202],
        ],
        slots: {
          level: [672, 428, 242, 178],
          crate_goal: [230, 830, 112, 104],
          ball_goal: [472, 828, 158, 108],
          rope_goal: [742, 830, 160, 106],
          moves: [370, 960, 150, 66],
        },
      },
      paused: {
        resume: [120, 380, 875, 269],
        restart: [206, 656, 703, 171],
        quit: [196, 826, 723, 171],
        music: [606, 1034, 257, 99],
        sound: [606, 1180, 257, 99],
      },
      clear: { cont: [170, 1088, 781, 229], slots: { bone_reward: [458, 950, 154, 122] } },
      oom: {
        buy: [166, 950, 783, 297],
        give: [290, 1248, 531, 135],
        icons: [
          [212, 674, 181, 171],
          [458, 672, 187, 177],
          [712, 671, 199, 180],
        ],
        slots: {
          crate_remaining: [252, 848, 106, 100],
          ball_remaining: [502, 848, 102, 100],
          rope_remaining: [762, 848, 102, 100],
          price: [552, 1104, 138, 94],
          extra: [305, 988, 165, 108],
        },
      },
      nolives: {
        refill: [202, 998, 709, 265],
        map: [292, 1256, 521, 131],
        slots: { timer: [366, 896, 388, 106], price: [538, 1130, 166, 84] },
      },
      booster: {
        x: [922, 54, 186, 191],
        buy: [140, 958, 835, 359],
        slots: {
          quantity_in_label: [370, 830, 94, 114],
          quantity_badge: [668, 644, 118, 130],
          price: [550, 1166, 225, 98],
        },
      },
      soclose: { again: [200, 1004, 721, 216], map: [301, 1255, 520, 131] },
      bones: {
        shop: [222, 1058, 672, 195],
        not: [300, 1272, 505, 125],
        slots: { you_have: [748, 683, 222, 105], need: [748, 845, 222, 105] },
      },
    };
  const W = 372,
    K = W / 1122,
    HT = 1402 * K;
  const css = document.createElement('style');
  css.textContent = `
#g3pop{position:absolute;left:0;top:0;width:390px;height:100%;z-index:600;display:none}
#g3pop.on{display:block}
#g3pop .dim{position:absolute;inset:0;background:rgba(4,22,60,.55);opacity:0;transition:opacity .18s}
#g3pop.on .dim{opacity:1}
#g3pop .card{position:absolute;left:${(390 - W) / 2}px;width:${W}px;height:${HT}px;transform:scale(.82);opacity:0;transition:transform .26s cubic-bezier(.3,1.5,.5,1),opacity .15s}
#g3pop.on .card{transform:none;opacity:1}#g3pop.out .card{transform:scale(.9);opacity:0;transition:transform .12s,opacity .12s}
#g3pop .unavailable{display:flex;flex-direction:column;justify-content:center;gap:12px;padding:20px;background:#103664;border-radius:28px}
#g3pop .unavailable>*:not(.hit){display:none}
#g3pop .unavailable .hit{position:static!important;width:100%!important;height:auto!important;padding:14px;text-align:center;color:white;background:#176dc6}
#g3pop .pic{position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none;-webkit-user-drag:none}
#g3pop .hit{position:absolute;pointer-events:auto;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;overflow:hidden}
#g3pop .hit .pr{position:absolute;display:block;pointer-events:none;transition:transform .08s;transform-origin:50% 50%}
#g3pop .hit.dn .pr{transform:scale(.95)}
#g3pop .nm{position:absolute;display:flex;align-items:center;justify-content:center;pointer-events:none}
#g3pop .pn{display:inline-flex;align-items:flex-end;white-space:nowrap;transform-origin:50% 60%}
#g3pop .pn img{position:static;display:block;flex:none}
#g3pop .gi{position:absolute;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,20,60,.35))}`;
  document.head.appendChild(css);
  let root = document.getElementById('g3pop'),
    card = null,
    pic = null,
    busy = false,
    kind = null;

  const tap = (cue = 'tap') => {
    try {
      window.BA && BA.play && BA.play(cue, { gap: 60 });
    } catch (e) {}
  };
  const px = (v) => v * K + 'px';
  const RPOP = new Set(['ready', 'clear', 'oom', 'nolives', 'soclose', 'bones']); // pop-ups whose approved picture already shows Rambo: the doghouse Rambo steps out of view while they are open, so only one Rambo shows
  (() => {
    const st = document.createElement('style');
    st.textContent =
      '#g3 img[src*="/Rambo_"]{transition:opacity .18s}html.g3rpop #g3 img[src*="/Rambo_"]{opacity:0!important}';
    document.head.appendChild(st);
  })();
  function open(name, file) {
    GBB_RV.cover(name);
    document.documentElement.classList.toggle('g3rpop', RPOP.has(name));
    root.className = '';
    root.innerHTML = '<div class="dim"></div><div class="card"></div>';
    card = root.lastChild;
    kind = name;
    busy = false;
    card.style.top = (window.G2OFF || 0) + (845 - HT) / 2 + 'px';
    pic = new Image();
    pic.className = 'pic';
    pic.alt = '';
    if (file) {
      const panel = card;
      pic.onerror = () => {
        if (panel !== card) return;
        // Keep actions usable if a painted card is unavailable.
        panel.classList.add('unavailable');
        panel.querySelectorAll('.hit').forEach((hit) => (hit.textContent = hit.getAttribute('aria-label')));
      };
      pic.src = (file === '01_Ready' ? 'bovo11/rd/phone2/pop3/' : PP) + file + '.webp?v=7';
      card.appendChild(pic);
    }
    void root.offsetWidth;
    root.classList.add('on');
    try {
      navigator.vibrate && navigator.vibrate(12);
    } catch (e) {}
    return card;
  }
  function close() {
    GBB_RV.cover(null);
    document.documentElement.classList.remove('g3rpop');
    if (root) {
      root.className = '';
      root.innerHTML = '';
    }
    kind = null;
    busy = false;
  }
  function shut(fn, cue) {
    if (busy) return;
    busy = true;
    tap(cue);
    root.classList.add('out');
    setTimeout(() => {
      close();
      fn && fn();
    }, 130);
  }
  /* hotfix: leaving the level keeps this card on screen until the Map has taken over (no board flash between them) */
  const HFX = (() => {
    try {
      return (
        !!(parent && parent.GBB_APP5) ||
        localStorage.getItem('gbb_lifeprev') === '1' ||
        localStorage.getItem('zhf') === '1'
      );
    } catch (e) {
      return false;
    }
  })();
  function shutNav(fn) {
    if (!HFX) return shut(fn);
    if (busy) return;
    busy = true;
    tap();
    fn && fn();
    setTimeout(() => {
      busy = false;
    }, 1500);
  }
  // tappable painted button: the button's own pixels (cut to its pill shape) press in when touched
  function btn(b, label, fn, round) {
    const [x, y, w, h] = b;
    const d = document.createElement('div');
    d.className = 'hit';
    d.setAttribute('role', 'button');
    d.setAttribute('aria-label', label);
    Object.assign(d.style, {
      left: px(x),
      top: px(y),
      width: px(w),
      height: px(h),
      borderRadius: round ? '50%' : (h * K) / 2 + 'px',
    });
    const i = new Image();
    i.className = 'pr';
    i.alt = '';
    if (pic.src) i.src = pic.src;
    Object.assign(i.style, {
      left: px(-x),
      top: px(-y),
      width: W + 'px',
      height: HT + 'px',
      transformOrigin: px(x + w / 2) + ' ' + px(y + h / 2),
    });
    d.appendChild(i);
    const sync = () => {
      i.src = pic.src;
    };
    d._sync = sync;
    d.addEventListener('pointerdown', () => d.classList.add('dn'));
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((e) =>
      d.addEventListener(e, () => d.classList.remove('dn')),
    );
    d.addEventListener('click', () => {
      if (!busy) fn();
    });
    card.appendChild(d);
    return d;
  }
  function num(box, v, st, hs, al, par) {
    const d = document.createElement('div');
    d.className = 'nm';
    const [x, y, w, h] = box;
    Object.assign(d.style, {
      left: px(x),
      top: px(y),
      width: px(w),
      height: px(h),
      justifyContent: al === 'l' ? 'flex-start' : al === 'r' ? 'flex-end' : 'center',
    });
    d.innerHTML = G3.pn(v, st, h * K * (hs || 0.8), st === 'navy' ? -0.03 : 0.08);
    (par || card).appendChild(d);
    requestAnimationFrame(() => {
      const s = d.firstChild;
      if (!s) return;
      const ww = s.offsetWidth,
        lim = w * K * 1.35;
      if (ww > lim) s.style.transform = 'scale(' + lim / ww + ')';
    });
    return d;
  }
  function goals(icons, slots, list, key) {
    const n = list.length,
      pick = n === 1 ? [1] : n === 2 ? [0, 2] : [0, 1, 2];
    list.slice(0, 3).forEach((g, i) => {
      const b = icons[pick[i]],
        cx = b[0] + b[2] / 2,
        cy = b[1] + b[3] / 2,
        sz = Math.max(b[2], b[3]);
      const im = new Image();
      im.className = 'gi';
      im.src = v5GoalAsset(goalImg(g));
      im.alt = '';
      Object.assign(im.style, { left: px(cx - sz / 2), top: px(cy - sz / 2), width: px(sz), height: px(sz) });
      card.appendChild(im);
      num(slots[pick[i]], g[key] != null ? g[key] : g.n, 'white', 0.82);
    });
  }
  const goMap = () => {
    S.over = true;
    window.BA && BA.nav ? BA.nav('map.html') : (location.href = 'map.html');
  };
  // READY
  window.showIntro = function () {
    if (window.Eco && Eco.hearts() < 1 && !window.GBB_REVIEW_FREE) return gpNoLives();
    if (typeof S === 'undefined' || !S || S.over) return;
    document.documentElement.classList.remove('gmwait');
    const h = H.ready,
      sl = h.slots;
    open('ready', '01_Ready');
    num(sl.level, S.li + 1, 'white', 0.86, 'l');
    goals(h.icons, [sl.crate_goal, sl.ball_goal, sl.rope_goal], S.goals, 'n');
    num(sl.moves, S.moves, 'navy', 0.72);
    btn(h.play, 'Play', () =>
      shut(() => {
        window.hintArm && hintArm();
      }, 'happy_strum'),
    );
    btn(h.map, 'Back to Map', () => shutNav(goMap));
  };
  // PAUSED - one picture per switch combination
  const STG = () => {
    try {
      return Object.assign(
        { music: 70, sounds: 80 },
        JSON.parse(localStorage.getItem('gbb_settings') || '{}'),
      );
    } catch (e) {
      return { music: 70, sounds: 80 };
    }
  };
  const PZ = (m, s) =>
    m && s
      ? '02_Paused_Music_ON_Sound_ON'
      : !m && s
        ? '03_Paused_Music_OFF_Sound_ON'
        : m && !s
          ? '04_Paused_Music_ON_Sound_OFF'
          : '05_Paused_Music_OFF_Sound_OFF';
  window.g2pause = function () {
    if (typeof S === 'undefined' || !S || S.over) return;
    const st = STG(),
      h = H.paused;
    open('paused', PZ(st.music > 0, st.sounds > 0));
    const bs = [];
    const flip = (key) => {
      const v = !(st[key] > 0);
      if (!v) {
        st['_' + key] = st[key];
        st[key] = 0;
      } else st[key] = st['_' + key] || (key == 'music' ? 70 : 80);
      try {
        localStorage.setItem('gbb_settings', JSON.stringify(st));
      } catch (_) {}
      window.BA && BA.apply && BA.apply();
      pic.src = PP + PZ(st.music > 0, st.sounds > 0) + '.webp';
      bs.forEach((b) => b._sync());
      tap();
    };
    bs.push(
      btn(h.music, 'Music', () => flip('music')),
      btn(h.sound, 'Sound', () => flip('sounds')),
    );
    bs.push(btn(h.resume, 'Resume', () => shut()));
    bs.push(
      btn(h.restart, 'Restart, uses one life', () =>
        shut(() => {
          window.Eco && Eco.loseHeart();
          if (window.Eco && Eco.hearts() < 1) return gpNoLives();
          startLevel(S.li);
        }),
      ),
    );
    bs.push(
      btn(h.quit, 'Quit to map, uses one life', () =>
        shutNav(() => {
          window.Eco && Eco.loseHeart();
          goMap();
        }),
      ),
    );
  };
  // OUT OF MOVES
  window.lose = function (again) {
    S.over = true;
    if (!again) window.fx && window.fx('lose');
    GBB_RV.sync();
    const PM = window.Eco ? Eco.movesPrice(S.buys || 0) : 90,
      MV = window.Eco && Eco.movesGive ? Eco.movesGive(S.buys || 0) : 5,
      h = H.oom,
      sl = h.slots;
    open('oom', '10_Out_of_Moves');
    goals(
      h.icons,
      [sl.crate_remaining, sl.ball_remaining, sl.rope_remaining],
      S.goals.filter((x) => x.left > 0),
      'left',
    );
    btn(h.buy, 'Get ' + MV + ' more moves for ' + PM + ' bones', () => {
      if (window.Eco && !Eco.spend(PM)) {
        shut(() => needBones(PM, () => lose(1)));
        return;
      }
      shut(() => {
        S.buys = (S.buys || 0) + 1;
        moreMoves(MV);
      });
    });
    num(sl.extra, '+' + MV, 'white', 0.78, 'r');
    num(sl.price, PM, 'white', 0.8, 'l');
    btn(h.give, 'Give up, costs one life', () =>
      shut(() => {
        window.Eco && Eco.loseHeart();
        showFail();
      }),
    );
  };
  // NO LIVES
  let lvT = 0;
  window.gpNoLives = function () {
    if (typeof S !== 'undefined' && S) S.over = true;
    const PL = window.Eco ? Eco.PRICE.lives : 300,
      h = H.nolives,
      sl = h.slots;
    open('nolives', '11_No_Lives_Left');
    const tb = document.createElement('div');
    card.appendChild(tb);
    let last = '';
    const tick = () => {
      if (kind !== 'nolives' || !window.Eco) return;
      if (Eco.hearts() > 0 && !window.GBB_MTEST) {
        close();
        if (S) S.over = false;
        showIntro();
        return;
      }
      const t = Eco.fmt(Eco.nextIn());
      if (t !== last) {
        last = t;
        tb.innerHTML = '';
        num(sl.timer, t, 'yellow', 0.86, null, tb);
      }
      clearTimeout(lvT);
      lvT = setTimeout(tick, 1000);
    };
    tick();
    if (kind !== 'nolives') return;
    btn(h.refill, 'Refill lives for ' + PL + ' bones', () => {
      if (!Eco.spend(PL)) {
        shut(() => needBones(PL, () => gpNoLives()));
        return;
      }
      shut(() => {
        Eco.refillHearts();
        if (S) S.over = false;
        showIntro();
      });
    });
    num(sl.price, PL, 'white', 0.82, 'l');
    btn(h.map, 'Back to Map', () => shutNav(goMap));
  };
  // GET A BOOSTER - one picture per booster; one purchase = 3 (approved design)
  const BF = [
    '12_Get_a_Booster_Paw_Taps',
    '13_Get_a_Booster_Free_Swaps',
    '14_Get_a_Booster_Bombs',
    '15_Get_a_Booster_Shuffles',
  ];
  window.gpBuy = function (bk) {
    const P = window.Eco ? Eco.PRICE.boost[bk] : 50,
      Q = 3,
      h = H.booster,
      sl = h.slots;
    open('booster', BF[bk] || BF[0]);
    num(sl.booster_badge || sl.quantity_badge, Q, 'white', 0.72);
    num(sl.quantity_in_label, Q, 'white', 0.8);
    btn(h.x, 'Close', () => shut(), true);
    btn(h.buy, 'Buy ' + Q + ' for ' + P + ' bones', () => {
      if (!Eco.spend(P)) {
        shut(() => needBones(P, () => gpBuy(bk)));
        return;
      }
      shut(() => {
        if (typeof SAVE !== 'undefined' && SAVE.boost) {
          SAVE.boost[bk] = (SAVE.boost[bk] || 0) + Q;
          typeof save === 'function' && save();
        } else Eco.addBoost(bk, Q);
        window.drawBoosters && drawBoosters();
      });
    });
    num(sl.price, P, 'white', 0.95, 'l');
  };
  // LEVEL CLEAR - picture with the earned stars; runs after the bonus animation

  window.g2results = async function (stars, bones) {
    const ready = await Promise.race([
      GBPILOT.prepareVictory(),
      new Promise((resolve) => setTimeout(resolve, 2500, false)),
    ]);
    open(
      'clear',
      ready ? null : ['', '07_Level_Clear_1_Star', '08_Level_Clear_2_Stars', '09_Level_Clear_3_Stars'][stars],
    );
    btn(H.clear.cont, 'Continue', () => shutNav(goMap));
    if (ready) GBPILOT.present(card, root, stars, bones);
    else num(H.clear.slots.bone_reward, bones, 'white', 0.8);
  };
  // SO CLOSE
  window.showFail = function () {
    if (typeof S !== 'undefined' && S) S.over = true;
    const h = H.soclose;
    open('soclose', '16_So_Close');
    btn(h.again, 'Try again', () =>
      shut(() => {
        if (window.Eco && Eco.hearts() < 1) return gpNoLives();
        startLevel(S.li);
      }),
    );
    btn(h.map, 'Back to Map', () => shutNav(goMap));
  };
  // NEED MORE BONES
  window.needBones = function (need, back) {
    const have = window.Eco ? Eco.bones() : 0,
      h = H.bones,
      sl = h.slots;
    open('bones', '17_Need_More_Bones');
    const fmt = (n) => Number(n).toLocaleString('en-US');
    num(sl.you_have, fmt(have), 'white', 0.8, 'l');
    num(sl.need, fmt(need), 'white', 0.8, 'l');
    btn(h.shop, 'Go to shop', () => shut(() => BA.nav('bovo11/shop.html')));
    btn(h.not, 'Not now', () => shut(() => back && back()));
  };
})();
