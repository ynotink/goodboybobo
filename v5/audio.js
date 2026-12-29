window.GBB_BUILD = 26;
/* Good Boy Bobo — audio engine.
   Music: seamless loops, songs fade in from their start, crossfade when the song changes,
   fade out before leaving a page, and only continue mid-song when hopping straight between screens
   that share the same song. Effects: decoded ahead of time (never late), musical ones pre-rendered
   in the key of the song that is playing. Voice and barks gently dip the music. */
(function () {
  /* inside the app shell: every screen shares the shell's one audio engine, so music never restarts and nothing pops between screens */
  let SH = null;
  try {
    if (window.parent !== window && window.parent.GBB_SHELL) SH = window.parent.GBB_SHELL;
  } catch (e) {}
  if (SH) {
    const P = window.parent.BA;
    let mine = null;
    window.GBB_FRAMED = true;
    window.BA = {
      music: (n) => {
        mine = n;
        if (SH.active(window)) P.music(n);
      },
      play: (n, o) => {
        if (SH.active(window)) return P.play(n, o);
      },
      apply: () => P.apply(),
      nav: (u) => SH.go(new URL(u, location.href).href, window),
      MUS: P.MUS,
      chMusic: (c) => P.chMusic(c),
      unlock: () => P.unlock(),
      get mine() {
        return mine;
      },
      get shift() {
        return P.shift;
      },
      get playing() {
        return P.playing;
      },
      get state() {
        return P.state;
      },
      get ready() {
        return P.ready;
      },
    };
    ['pointerdown', 'touchstart', 'touchend', 'keydown'].forEach((e) =>
      addEventListener(e, () => P.unlock(), { capture: true, passive: true }),
    );

    // Only the shell owns audio and the navigation clock.
    window.GBB_show = () => {
      window.GBB_BFX?.load();
      if (mine) P.music(mine);
    };
    window.GBB_hide = () => dispatchEvent(new PageTransitionEvent('pagehide'));
    return;
  }
  const AB = new URL('../', document.currentScript.src).href;
  const MUS = {
    home: 'Theme',
    rooms: 'inside_myself',
    ch: [
      'Backyard_Groove',
      'Things_to_Do',
      'On_My_Mind',
      'Breezy_Love',
      'Groove',
      'Rainy_Day_Love',
      'Groove_2',
      'Find_a_Way',
      'Love_on_the_Way',
      'Always_with_You',
    ],
  };
  const TONAL = [
    'swap',
    'match',
    'special',
    'rainbow',
    'star',
    'win',
    'lose',
    'buy',
    'combo0',
    'combo1',
    'combo2',
    'combo3',
    'combo4',
    'combo5',
    'combo6',
    'combo7',
    'starland0',
    'starland1',
    'starland2',
  ];
  const VOICE = ['voice_m6', 'voice_m9'],
    BARK = ['rambo_bark', 'rambo_bark2', 'rambo_double', 'rambo_triple'];
  const LV = { music: 0.42, sfx: 1, voice: 0.5, bark: 0.48, tap: 0.4 };
  const FADE_IN = 1.8,
    XFADE = 1.6,
    RESUME_WINDOW = 25;
  const lastPos = {};
  let AC = null,
    bus = {},
    META = null,
    buf = {},
    loading = {},
    cur = null,
    shift = 0,
    unlocked = false,
    want = null,
    last = {},
    leaving = false;
  const ST = () => {
    let s = { music: 70, sounds: 80, barks: 1 };
    try {
      Object.assign(s, JSON.parse(localStorage.getItem('gbb_settings') || '{}'));
    } catch (e) {}
    return s;
  };
  const muted = () => {
    try {
      const p = JSON.parse(localStorage.getItem('gbb_play') || '{}');
      return p.sound === 0 || p.sound === false;
    } catch (e) {
      return false;
    }
  };
  // iPhone: play the game's music and sounds even when the ring/silent switch is on silent (like other games do)
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
  } catch (e) {}
  function ctx() {
    if (AC) return AC;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try {
      AC = new C({ latencyHint: 'interactive' });
    } catch (e) {
      AC = new C();
    }
    bus.master = AC.createGain();
    const comp = AC.createDynamicsCompressor();
    comp.threshold.value = -6;
    comp.knee.value = 6;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.15; // safety glue, never clips
    bus.master.connect(comp);
    comp.connect(AC.destination);
    for (const k of ['music', 'sfx', 'voice']) {
      bus[k] = AC.createGain();
      bus[k].connect(bus.master);
    }
    bus.duck = AC.createGain();
    bus.duck.connect(bus.music);
    apply();
    return AC;
  }
  function apply() {
    if (!AC) return;
    const s = ST(),
      m = muted() ? 0 : 1,
      t = AC.currentTime;
    bus.music.gain.setTargetAtTime(LV.music * (s.music / 100) * m, t, 0.08);
    bus.sfx.gain.setTargetAtTime(LV.sfx * (s.sounds / 100) * m, t, 0.08);
    bus.voice.gain.setTargetAtTime((s.sounds / 100) * m, t, 0.08);
  }
  let gameAudio;
  const gameCues = new Set();
  function load(path, signal) {
    if (buf[path]) return Promise.resolve(buf[path]);
    if (loading[path]) return loading[path];

    if (signal && signal === gameAudio?.signal) gameCues.add(path);
    const request = fetch(path, { signal, priority: path.startsWith(AB + 'au/mus/') ? 'low' : 'auto' })
      .then((r) => {
        if (!r.ok) throw Error('Sound unavailable: ' + path);
        return r.arrayBuffer();
      })
      .then((a) => (signal?.aborted ? null : ctx().decodeAudioData(a)))
      .then((b) => (signal?.aborted ? null : (buf[path] = b)))
      .catch(() => null)
      .finally(() => {
        if (loading[path] === request) delete loading[path];
      });
    return (loading[path] = request);
  }
  const pathOf = (n) => (TONAL.includes(n) ? `${AB}au/k${shift}/${n}.mp3` : `${AB}au/${n}.mp3`);
  async function meta() {
    if (META) return META;
    try {
      META = await (await fetch(AB + 'au/mus/music.json?v=' + window.GBB_BUILD)).json();
    } catch (e) {
      META = {};
    }
    return META;
  }

  // Cache the small shared cues. Gameplay assets are requested only on Play.
  let qBusy = false;
  const queue = [];
  function preloadAll() {
    for (const name of ['moonstone', 'happy_strum', 'gift_claim', 'purchase_confirm']) load(v5p(name));
  }
  function releaseGame() {
    gameAudio?.abort();
    gameAudio = null;
    queue.length = 0;
    for (const path of gameCues) {
      delete buf[path];
      delete loading[path];
    }
    gameCues.clear();
  }
  function prepareGame() {
    if (gameAudio) return;
    gameAudio = new AbortController();
    // Bonus and shimmer are gameplay cues. They otherwise compete with the
    // very first destination when iOS unlocks audio on the first touch.
    for (const name of ['bonus1', 'bonus2', 'bonus3', 'charm1'])
      load(pathOf('kids/' + name), gameAudio.signal);
    v5preload();
    for (const n of VOICE) load(pathOf(n), gameAudio.signal);
    pump();
  }
  async function pump() {
    if (qBusy) return;
    qBusy = true;
    while (queue.length) {
      const p = queue.shift();
      await load(p, gameAudio?.signal);
      await new Promise((r) => setTimeout(r, 25));
    }
    qBusy = false;
  }
  // ---------- music ----------
  function ramp(g, to, dur) {
    const t = AC.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(to, t + dur);
  }
  // blend the end of the loop into the audio just before the loop start (equal-power), so the jump back is seamless
  function bake(b, m) {
    if (b._baked) return;
    b._baked = 1;
    const sr = b.sampleRate,
      N = Math.round((m.xf || 0.05) * sr),
      e = Math.round(m.loopEnd * sr),
      s0 = Math.round(m.loopStart * sr);
    const e2 = Math.min(e, b.length);
    if (e2 !== e) {
      m.loopEnd = e2 / sr;
    }
    if (s0 < N || e2 < N) return;
    for (let c = 0; c < b.numberOfChannels; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < N; i++) {
        const t = (i + 0.5) / N,
          g1 = Math.cos((t * Math.PI) / 2),
          g2 = Math.sin((t * Math.PI) / 2);
        d[e2 - N + i] = d[e2 - N + i] * g1 + d[s0 - N + i] * g2;
      }
    }
  }
  // A screen can disappear while a multi-megabyte track is in flight.
  // Abort its transfer before decode. An already playing source remains
  // audible until the normal crossfade. Its PCM can be reused during the fade.
  const fading = new Set();
  let pendingMusic;
  function cancelMusicLoad() {
    want = null;
    if (!pendingMusic) return;
    const { controller, path } = pendingMusic;
    pendingMusic = null;
    controller.abort();
    delete loading[path];
  }
  addEventListener('v5-leave', cancelMusicLoad);
  async function music(name) {
    if (pendingMusic && pendingMusic.name !== name) cancelMusicLoad();
    want = name;
    if (!unlocked || cur?.name === name || pendingMusic?.name === name) return;
    const ac = ctx();
    if (!ac) return;
    const M = await meta();
    const m = M[name];
    if (!m || name !== want || cur?.name === name || pendingMusic || document.hidden) return;
    const path = AB + 'au/mus/' + m.file + '?v=' + window.GBB_BUILD;
    const job = pendingMusic = { controller: new AbortController(), path, name };
    const reuse = [...fading].find(o => o.name === name);
    const b = reuse?.src.buffer || await load(path, job.controller.signal);
    if (pendingMusic !== job) return;
    pendingMusic = null;
    if (!b || want !== name || leaving) return;
    // The outgoing source owns its buffer through the fade. Do not retain every chapter.
    for (const path of Object.keys(buf))
      if (path.startsWith(AB + 'au/mus/') && buf[path] !== b) delete buf[path];
    bake(b, m);
    const newShift = m.shift || 0;
    if (newShift !== shift) {
      shift = newShift;
      preloadAll();
    }
    let pos = 0,
      fade = FADE_IN;
    try {
      const r = JSON.parse(sessionStorage.getItem('gbb_mus') || 'null');
      if (r && r.name == name && (Date.now() - r.at) / 1000 < RESUME_WINDOW) {
        pos = r.pos;
        fade = 0.7;
      }
    } catch (e) {}
    if (pos >= m.loopEnd) pos = m.loopStart + ((pos - m.loopStart) % (m.loopEnd - m.loopStart));
    const src = ac.createBufferSource();
    src.buffer = b;
    src.loop = true;
    src.loopStart = m.loopStart;
    src.loopEnd = m.loopEnd;
    const g = ac.createGain();
    g.gain.value = 0;
    src.connect(g);
    g.connect(bus.duck);
    const t = ac.currentTime + 0.05;
    if (!pos) {
      const lp = lastPos[name];
      if (lp && (Date.now() - lp.at) / 1000 < RESUME_WINDOW * 4) {
        pos = lp.pos;
        fade = Math.max(0.7, fade * 0.5);
      }
    }
    if (pos >= m.loopEnd) pos = m.loopStart + ((pos - m.loopStart) % (m.loopEnd - m.loopStart));
    if (cur) {
      const o = cur;
      lastPos[o.name] = { pos: musPos(), at: Date.now() };
      ramp(o.g, 0, XFADE);
      fading.add(o);
      o.src.onended = () => {
        fading.delete(o);
        o.src.disconnect();
        o.g.disconnect();
        o.src.onended = null;
      };
      setTimeout(
        () => {
          try {
            o.src.stop();
          } catch (e) {}
        },
        XFADE * 1000 + 200,
      );
      fade = Math.max(fade, XFADE);
    }
    src.start(t, pos);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + fade);
    cur = { name, src, g, m, t0: t - pos };
  }
  function musPos() {
    if (!cur || !AC) return 0;
    let p = AC.currentTime - cur.t0;
    const m = cur.m;
    if (p > m.loopEnd) p = m.loopStart + ((p - m.loopStart) % (m.loopEnd - m.loopStart));
    return Math.max(0, p);
  }
  function remember() {
    if (cur)
      try {
        sessionStorage.setItem('gbb_mus', JSON.stringify({ name: cur.name, pos: musPos(), at: Date.now() }));
      } catch (e) {}
  }

  function nav(url) {
    location.href = new URL('bovo11/rd/app_v5.html?start=' + encodeURIComponent(url), AB);
  }
  addEventListener('pagehide', remember);
  addEventListener('pageshow', (e) => {
    if (e.persisted && AC) {
      leaving = false;
      ramp(bus.master, 1, 0.4);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!AC) return;
    if (document.hidden) {
      remember();
      const t = AC.currentTime;
      bus.master.gain.cancelScheduledValues(t);
      bus.master.gain.setValueAtTime(bus.master.gain.value, t);
      bus.master.gain.linearRampToValueAtTime(0, t + 0.04);
      setTimeout(() => {
        if (document.hidden) AC.suspend();
      }, 60);
    } else if (unlocked) {
      AC.resume();
      ramp(bus.master, 1, 0.25);
    }
  });
  // ---------- one-shots ----------
  // Antonio's picked sounds (Kids Game pack, Royal Match tone): game event name -> picked sound, rotating so nothing repeats every time
  const KM = {
    squeak: 3,
    plush: 4,
    duck: 3,
    ball: 3,
    dbl: 6,
    button: 1,
    pop: 2,
    combo: 1,
    special: 2,
    blast: 1,
    crate: 3,
    dirt: 4,
    metal: 4,
    click: 1,
    win: 3,
    star: 4,
    lose: 3,
    warn: 2,
    bonk: 1,
    bonus: 3,
    charm: 1,
    goodhorn: 1,
    horn: 1,
  };
  const KPREV = true;
  const KNEW = (n) =>
    !KPREV
      ? null
      : n == 'squeak'
        ? 'squeak'
        : n == 'sq_plush'
          ? 'plush'
          : n == 'sq_duck'
            ? 'duck'
            : n == 'sq_ball'
              ? 'ball'
              : n == 'swap'
                ? 'dbl'
                : n == 'leash'
                  ? 'button'
                  : null;
  const KRULE = (n) =>
    KNEW(n) || /^(match|combo\d)$/.test(n)
      ? 'pop'
      : n == 'special'
        ? 'special'
        : /^(striped|blast|bomb|boom)$/.test(n)
          ? 'blast'
          : /^(mega|rainbow)$/.test(n)
            ? 'goodhorn'
            : n == 'crate'
              ? 'crate'
              : /^(dirt|crunch\d)$/.test(n)
                ? 'dirt'
                : n == 'leash'
                  ? 'metal'
                  : n == 'tap'
                    ? 'click'
                    : n == 'win'
                      ? 'win'
                      : /^(star|starland\d)$/.test(n)
                        ? 'star'
                        : n == 'lose'
                          ? 'lose'
                          : n == 'lowmoves'
                            ? 'warn'
                            : /^(bad|badswap)$/.test(n)
                              ? 'bonk'
                              : /^(popper|buy)$/.test(n)
                                ? 'bonus'
                                : n == 'shimmer'
                                  ? 'charm'
                                  : null;
  const KLAST = {};
  function kidsName(n, o) {
    const r = KRULE(n);
    if (!r) return null;
    const c = KM[r],
      m = /^starland(\d)$/.exec(n);
    let i = m ? Math.min(c, +m[1] + 1) : 1 + Math.floor(Math.random() * c);
    if (!m && c > 1 && i === KLAST[r]) i = (i % c) + 1;
    KLAST[r] = i;
    const o2 = Object.assign({}, o);
    const cm = /^combo(\d)$/.exec(n);
    if (cm) o2.rate = 1 + Math.min(6, +cm[1] + 1) * 0.045;
    return ['kids/' + r + i, o2];
  }
  // ---------- V5 Immersive Audio 1.0 (ChatGPT package; V5 sessions only, classic untouched) ----------
  // Supplied mono cues, gains from sound_profile.json applied once before the Sounds slider (sfx bus), panned per playback.
  const V5A = {
      toy_red_ball: [0.38, 30],
      toy_blue_rope: [0.38, 30],
      toy_green_tennis: [0.38, 30],
      toy_gold_paw: [0.38, 30],
      toy_purple_bone: [0.38, 30],
      toy_treat_blocker: [0.44, 65],
      toy_ice: [0.44, 65],
      toy_crate: [0.44, 65],
      toy_dirt: [0.44, 65],
      toy_green_ring: [0.44, 65],
      toy_ticket: [0.44, 65],
      moonstone: [0.24, 80],
      happy_strum: [0.189, 80],
      swap_valid: [0.38, 75],
      match_generic: [0.36, 65],
      special_create: [0.54, 90],
      line_comet: [0.72, 100],
      bomb_blast: [0.84, 120],
      flyer_travel: [0.63, 100],
      rainbow_activate: [0.78, 160],
      victory_star: [0.67, 100],
      victory_finale: [0.88, 300],
      swap_invalid: [0.29, 120],
      combo_4: [0.5, 500],
      combo_6: [0.58, 500],
      special_combo: [0.65, 600],
      leash_release: [0.4, 90],
      goal_complete: [0.48, 250],
      gift_claim: [0.52, 250],
      purchase_confirm: [0.54, 250],
      low_moves: [0.28, 1000],
      level_fail: [0.48, 500],
      flyer_impact: [0.45, 80],
      victory_start: [0.53, 500],
    },
    V5D = AB + 'au/v5/',
    v5p = (id) => V5D + id + '.mp3?v=' + (id === 'moonstone' || id === 'happy_strum' ? 'mix2' : '1'); // button cues, Royal Match tone (Dec 29)
  const V5MAP = {
    tap: 'moonstone',
    swap: 'swap_valid',
    badswap: 'swap_invalid',
    special: 'special_create',
    striped: 'line_comet',
    bomb: 'bomb_blast',
    rainbow: 'rainbow_activate',
    mega: 'special_combo',
    'kids/combo1': 'combo_4',
    'kids/horn1': 'combo_6',
    leash: 'leash_release',
    star: 'victory_star',
    lowmoves: 'low_moves',
    lose: 'level_fail',
    win: 'victory_start',
    starland0: 'victory_star',
    starland1: 'victory_star',
    starland2: 'victory_star',
    match: null,
    combo0: null,
    combo1: null,
    combo2: null,
    combo3: null,
    combo4: null,
    combo5: null,
    combo6: null,
    combo7: null,
    crate: null,
    dirt: null,
    crunch0: null,
    crunch1: null,
    crunch2: null,
    blast: null,
    boom: null,
  };
  const V5RATE = { starland0: 1, starland1: 1.06, starland2: 1.12 };
  const V5BIG = { line_comet: 1, bomb_blast: 1, rainbow_activate: 1, special_combo: 1, flyer_travel: 1 };
  const v5last = {},
    v5mat = [];
  let v5grp = { t: 0, n: 0 },
    v5bigAt = -1e9;
  function v5preload() {
    for (const id in V5A) if (!buf[v5p(id)] && !queue.includes(v5p(id))) queue.push(v5p(id));
    for (const n of BARK) {
      const q = V5D + n + '.mp3?v=1';
      if (!buf[q] && !queue.includes(q)) queue.unshift(q);
    }
  }
  // Three original takes per button cue, 14,976 samples apart at 48 kHz.
  // Keep one buffer per cue and advance only after the duplicate-tap guard.
  const buttonTake = { moonstone: 0, happy_strum: 0 };
  const takeSeconds = 14976 / 48000;
  function v5play(id, opt) {
    const b = buf[v5p(id)];
    if (!b) {
      load(v5p(id), gameAudio?.signal);
      return false;
    }
    const A = V5A[id],
      now = performance.now();
    if (v5last[id] && now - v5last[id] < A[1]) return true;
    let g = A[0] * (opt.gain || 1);
    const mat = /^toy_|^match_generic/.test(id);
    const obst = /^toy_(crate|dirt|ice|treat_blocker|ticket|green_ring)$/.test(id); // obstacle hits: each sounds once at full gain
    if (mat) {
      if (!obst) {
        if (now - v5grp.t > 30) v5grp = { t: now, n: 0 };
        const k = v5grp.n++;
        if (k >= 3) return true;
        if (k > 0) g *= 0.58;
      }
      for (let i = v5mat.length - 1; i >= 0; i--) if (v5mat[i] < now) v5mat.splice(i, 1);
      if (v5mat.length >= 6 && !opt.priority) return true;
      v5mat.push(now + b.duration * 1000);
      if (now - v5bigAt < 500) g *= 0.7;
    }
    if (V5BIG[id]) v5bigAt = now;
    v5last[id] = now;
    try {
      if (window.__v5log)
        window.__v5log.push([
          Math.round(now),
          id,
          +g.toFixed(3),
          opt.pan != null ? +(+opt.pan).toFixed(2) : opt.pan0 != null ? 'travel' : 'c',
          +(opt.rate || V5RATE[opt._from] || 1).toFixed(3),
        ]);
    } catch (e) {}
    const src = AC.createBufferSource();
    src.buffer = b;
    const r = opt.rate || V5RATE[opt._from] || 1;
    if (r !== 1) src.playbackRate.value = r;
    const gn = AC.createGain(),
      t = AC.currentTime + (opt.delay || 0);
    let out = gn;
    src.connect(gn);
    if (AC.createStereoPanner && (opt.pan != null || opt.pan0 != null)) {
      const pn = AC.createStereoPanner();
      const c = (v, m) => Math.max(-m, Math.min(m, v));
      if (opt.pan0 != null) {
        pn.pan.setValueAtTime(c(opt.pan0, 0.78), t);
        pn.pan.linearRampToValueAtTime(c(opt.pan1, 0.78), t + (opt.panDur || 0.4));
      } else pn.pan.setValueAtTime(c(opt.pan, 0.65), t);
      gn.connect(pn);
      out = pn;
    }
    out.connect(bus.sfx);
    gn.gain.setValueAtTime(0, t);
    gn.gain.linearRampToValueAtTime(g, t + 0.004);
    if (id in buttonTake) {
      src.start(t, buttonTake[id] * takeSeconds, takeSeconds);
      buttonTake[id] = (buttonTake[id] + 1) % 3;
    } else src.start(t);
    return true;
  }
  function play(name, opt = {}) {
    if (!unlocked || muted() || leaving || !AC) return;

    if (!opt.v5keep) {
      const id = V5A[name] ? name : V5MAP[name];
      if (id === null) return;
      if (id) {
        v5play(id, { _from: name, ...opt });
        return;
      }
    }
    const _tap = name == 'tap';
    const _k = kidsName(name, opt);
    if (_k) {
      name = _k[0];
      opt = _k[1];
    }
    const s = ST();
    const isB = BARK.includes(name),
      isV = VOICE.includes(name);
    if (isB && !s.barks) return;

    const p = isB ? V5D + name + '.mp3?v=1' : pathOf(name),
      b = buf[p];
    if (!b) {
      load(p, gameAudio?.signal);
      return;
    }
    const now = performance.now();
    if (last[name] && now - last[name] < (opt.gap ?? 45)) return;
    last[name] = now;
    const src = AC.createBufferSource();
    src.buffer = b;
    if (opt.rate) src.playbackRate.value = opt.rate;
    const g = AC.createGain(),
      vol = (opt.vol ?? 1) * (isB ? LV.bark : isV ? LV.voice : _tap ? LV.tap : 1);
    src.connect(g);
    g.connect(isB || isV ? bus.voice : bus.sfx);
    const t = AC.currentTime + (opt.delay || 0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    src.start(t);
    if (isB || isV) {
      bus.duck.gain.cancelScheduledValues(t);
      bus.duck.gain.setValueAtTime(bus.duck.gain.value, t);
      bus.duck.gain.linearRampToValueAtTime(0.72, t + 0.08);
      bus.duck.gain.setValueAtTime(0.72, t + b.duration * 0.85);
      bus.duck.gain.linearRampToValueAtTime(1, t + b.duration * 0.85 + 0.5);
    }
  }
  function unlock() {
    if (unlocked) return;
    const ac = ctx();
    if (!ac) return;
    // iOS: play a silent buffer inside the gesture so the context truly starts
    try {
      const s = ac.createBufferSource();
      s.buffer = ac.createBuffer(1, 1, 22050);
      s.connect(ac.destination);
      s.start(0);
    } catch (e) {}
    ac.resume();
    unlocked = true;
    meta().then(() => {
      if (want) music(want);
    });
    preloadAll();
  }
  ['pointerdown', 'touchstart', 'touchend', 'keydown'].forEach((e) =>
    addEventListener(e, unlock, { capture: true, passive: true }),
  );
  // start the music as soon as the game opens (the iPhone app allows sound without a tap; a plain browser may still wait for the first tap)
  function autoStart() {
    if (unlocked) return;
    const ac = ctx();
    if (!ac) return;
    const go = () => {
      if (unlocked || ac.state !== 'running') return;
      unlocked = true;
      meta().then(() => {
        if (want) music(want);
      });
      preloadAll();
    };
    // Decode the two short UI cues while waiting for the first iOS gesture.
    // Loading does not start playback or bypass the Sounds setting.
    if (ac.state !== 'running') for (const id of Object.keys(buttonTake)) load(v5p(id));
    if (ac.state === 'running') go();
    else {
      const p = ac.resume();
      p && p.then && p.then(go).catch(() => {});
      setTimeout(go, 300);
    }
  }
  if (location.pathname.endsWith('/game_v5.html')) prepareGame();
  autoStart();
  addEventListener('load', autoStart);
  addEventListener('pageshow', autoStart);
  // soft tap on buttons (only real buttons, never the game board)
  addEventListener(
    'click',
    (e) => {
      const el = e.target.closest && e.target.closest('.tap,.imgbtn,.bimg,.gnav .it,.nav .it,.qb,.btn');
      if (el && !el.dataset.nosnd) play(el.dataset.snd || 'tap', { gap: 80 });
    },
    true,
  );
  window.BA = {
    prepareGame,
    releaseGame,
    music,
    play,
    apply,
    nav: (u) => (window.GBB_SHELL ? GBB_SHELL.go(new URL(u, location.href).href) : nav(u)),
    unlock,
    MUS,
    get shift() {
      return shift;
    },
    get playing() {
      return cur ? cur.name + '@' + musPos().toFixed(1) : null;
    },
    get state() {
      return AC ? AC.state : 'none';
    },
    get ready() {
      return Object.keys(buf).length;
    },
    chMusic: (ci) => MUS.ch[Math.floor(ci / 3) % MUS.ch.length],
  };
})();
