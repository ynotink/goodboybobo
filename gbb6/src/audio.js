// Sound: one Web Audio context, three buses (music / sfx / voice) at the approved mix levels.
// Music: the Home theme plays continuously across all menu screens; a level crossfades to its chapter song;
// back on the menus the theme resumes where it left off. Exactly two songs stay decoded: the Home theme and the current
// chapter's song (about 35 MB each). They are reused level after level, so normal play never decodes a song again; a
// chapter song is replaced only when the chapter music changes. Sound effects are a fixed small set, decoded once.
import { A } from './assets.js';
const LV = { music: 0.42, sfx: 1, voice: 0.5 };
// approved per-sound gain and minimum gap (ms) between repeats
const SFX = {
  soft_rubber: [0.421, 80], swap_valid: [0.38, 75], swap_invalid: [0.29, 120], match_generic: [0.36, 65], special_create: [0.54, 90],
  line_comet: [0.72, 100], bomb_blast: [0.84, 120], flyer_travel: [0.63, 100], flyer_impact: [0.45, 80], rainbow_activate: [0.78, 160],
  special_combo: [0.65, 600], combo_4: [0.5, 500], combo_6: [0.58, 500], leash_release: [0.4, 90], goal_complete: [0.48, 250],
  victory_star: [0.67, 100], victory_start: [0.53, 500], victory_finale: [0.88, 300], low_moves: [0.28, 1000], level_fail: [0.48, 500],
  toy_red_ball: [0.38, 30], toy_blue_rope: [0.38, 30], toy_green_tennis: [0.38, 30], toy_gold_paw: [0.38, 30], toy_purple_bone: [0.38, 30],
  toy_ice: [0.44, 65], toy_crate: [0.44, 65], toy_dirt: [0.44, 65], toy_treat_blocker: [0.44, 65],
  gift_claim: [0.52, 250], purchase_confirm: [0.54, 250], rambo_bark: [0.48, 400], rambo_double: [0.48, 400],
};
export const CH_MUSIC = ['Backyard_Groove', 'Things_to_Do', 'On_My_Mind', 'Breezy_Love', 'Groove', 'Rainy_Day_Love', 'Groove_2', 'Find_a_Way', 'Love_on_the_Way', 'Always_with_You'];
const THEME = 'Theme', THEME_PATH = 'au/mus/Theme.mp3';
let AC = null, bus = {}, buf = {}, loading = {}, last = {}, meta = null, cur = null, themePos = 0, wantMusic = null, chapterPath = null;
const settings = () => { const s = { music: 70, sounds: 80 }; try { Object.assign(s, JSON.parse(localStorage.getItem('gbb_settings') || '{}')); } catch (e) {} return s; };
const muted = () => { try { const p = JSON.parse(localStorage.getItem('gbb_play') || '{}'); return p.sound === 0 || p.sound === false; } catch (e) { return false; } };
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}

function ctx() {
  if (AC) return AC;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  try { AC = new C({ latencyHint: 'interactive' }); } catch (e) { AC = new C(); }
  const master = AC.createDynamicsCompressor();
  master.threshold.value = -6; master.ratio.value = 3; master.connect(AC.destination);
  for (const k of ['music', 'sfx', 'voice']) { bus[k] = AC.createGain(); bus[k].connect(master); }
  levels();
  return AC;
}
function levels() {
  if (!AC) return;
  const s = settings(), m = muted() ? 0 : 1, t = AC.currentTime;
  bus.music.gain.setTargetAtTime(LV.music * (s.music / 100) * m, t, 0.08);
  bus.sfx.gain.setTargetAtTime(LV.sfx * (s.sounds / 100) * m, t, 0.08);
  bus.voice.gain.setTargetAtTime(LV.voice * (s.sounds / 100) * m, t, 0.08);
}
function load(path) {
  if (buf[path]) return Promise.resolve(buf[path]);
  if (loading[path]) return loading[path];
  const c = ctx();
  if (!c) return Promise.resolve(null);
  return (loading[path] = fetch(A(path)).then((r) => (r.ok ? r.arrayBuffer() : null)).then((a) => (a ? new Promise((ok, no) => c.decodeAudioData(a, ok, no)) : null))
    .then((b) => (buf[path] = b)).catch(() => null).finally(() => delete loading[path]));
}
const sfxPath = (id) => 'au/v5/' + id + (id === 'soft_rubber' ? '.wav' : '.mp3');
async function getMeta() { if (meta) return meta; try { meta = await (await fetch(A('au/mus/music.json'))).json(); } catch (e) { meta = {}; } return meta; }

export const Audio = {
  init() {
    const unlock = () => { const c = ctx(); if (c && c.state !== 'running') c.resume().catch(() => {}); if (wantMusic && !cur) this.music(wantMusic); };
    addEventListener('pointerdown', unlock, { capture: true, passive: true });
    addEventListener('storage', levels);
    // the small shared cues are cached up front
    setTimeout(() => ['soft_rubber', 'swap_valid', 'match_generic', 'swap_invalid'].forEach((id) => load(sfxPath(id))), 800);
  },
  levels,
  tap() { this.play('soft_rubber'); try { if (settings().vib !== 0 && navigator.vibrate) navigator.vibrate(8); } catch (e) {} },
  play(id, o = {}) {
    const c = ctx(), d = SFX[id] || [0.5, 60];
    if (!c || c.state !== 'running') { load(sfxPath(id)); return; }
    const now = performance.now();
    if (last[id] && now - last[id] < (o.gap ?? d[1])) return;
    last[id] = now;
    const b = buf[sfxPath(id)];
    if (!b) { load(sfxPath(id)); return; }
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = b; g.gain.value = d[0] * (o.vol ?? 1);
    if (o.rate) s.playbackRate.value = o.rate;
    s.connect(g); g.connect(o.bus === 'voice' ? bus.voice : bus.sfx);
    s.start(c.currentTime + (o.delay || 0));
  },
  preload(ids) { ids.forEach((id) => load(sfxPath(id))); },
  // music: name of a song in au/mus; THEME resumes where it left off
  async music(name) {
    wantMusic = name;
    const c = ctx();
    if (!c || c.state !== 'running') return;
    if (cur && cur.name === name) return;
    const M = (await getMeta())[name] || {}, path = 'au/mus/' + (M.file || name + '.mp3');
    if (name !== THEME) chapterPath = path;
    const b = await load(path);
    if (!b || wantMusic !== name) { if (path !== THEME_PATH && path !== chapterPath) delete buf[path]; return; }
    const old = cur, t = c.currentTime;
    if (old) {
      if (old.name === THEME) themePos = old.offset + (t - old.start);
      old.g.gain.cancelScheduledValues(t); old.g.gain.setValueAtTime(old.g.gain.value, t); old.g.gain.linearRampToValueAtTime(0, t + 1.2);
      old.s.stop(t + 1.25);
      // once the crossfade is over keep only the theme and the current chapter song (kept while on Home too, so going
      // back into a level of the same chapter never decodes it again)
      setTimeout(() => { for (const k in buf) if (k.startsWith('au/mus/') && k !== THEME_PATH && k !== chapterPath) delete buf[k]; }, 1400);
    }
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = b; s.loop = true;
    if (M.loopEnd) { s.loopStart = M.loopStart; s.loopEnd = Math.min(M.loopEnd, b.duration); }
    let offset = name === THEME ? themePos : 0;
    if (M.loopEnd && offset > s.loopEnd) offset = s.loopStart + ((offset - s.loopStart) % (s.loopEnd - s.loopStart));
    else if (offset >= b.duration) offset %= b.duration;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (old ? 1.2 : 1.8));
    s.connect(g); g.connect(bus.music);
    s.start(t, offset);
    cur = { name, path, s, g, start: t, offset };
  },
  theme() { return this.music(THEME); },
  visibility(on) { if (!AC) return; if (on) AC.resume().catch(() => {}); else AC.suspend().catch(() => {}); },
  mem() { let n = 0; for (const k in buf) if (buf[k]) n += buf[k].length * buf[k].numberOfChannels * 4; return Math.round(n / 1e6); },
};
