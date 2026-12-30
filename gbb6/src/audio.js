// Sound: one Web Audio context, three buses (music / sfx / voice) at the approved mix levels.
// Music streams through two HTML media elements routed through the existing Web Audio mix.
// Only short sound effects are decoded into whole-track PCM; Home and the current chapter use
// browser-managed streaming buffers, and the old chapter source is removed on chapter changes.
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
const THEME = 'Theme';
let AC = null, bus = {}, buf = {}, loading = {}, last = {}, meta = null, cur = null, wantMusic = null, requestId = 0, slots = null;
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

// Two fixed slots. Do not cache decoded music in buf and never create a third media element.
function makeSlot(c) {
  const el = document.createElement('audio');
  el.preload = 'none'; el.playsInline = true;
  const source = c.createMediaElementSource(el), gain = c.createGain();
  gain.gain.value = 0; source.connect(gain); gain.connect(bus.music);
  const slot = { el, source, gain, name: null, path: null, config: {}, active: false, timer: 0, fade: 0 };
  // Seek at the approved loop boundary. Default media looping remains the fallback.
  const checkLoop = () => {
    clearTimeout(slot.timer); slot.timer = 0;
    if (!slot.active || el.paused || document.hidden) return;
    const { loopStart, loopEnd } = slot.config;
    if (!loopEnd || !Number.isFinite(el.duration)) return;
    const end = Math.min(loopEnd, el.duration);
    if (el.currentTime >= end - .015) {
      try { el.currentTime = loopStart + Math.max(0, el.currentTime - end); } catch (e) {}
    }
    slot.timer = setTimeout(checkLoop, Math.max(20, Math.min(1000, (end - el.currentTime) * 1000 - 12)));
  };
  slot.checkLoop = checkLoop;
  for (const ev of ['playing', 'timeupdate', 'seeked']) el.addEventListener(ev, checkLoop);
  el.addEventListener('pause', () => { clearTimeout(slot.timer); slot.timer = 0; });
  return slot;
}
function musicSlots(c) { return slots ||= [makeSlot(c), makeSlot(c)]; }
function stopSlot(slot, unload = false) {
  if (!slot) return;
  clearTimeout(slot.fade); clearTimeout(slot.timer); slot.fade = slot.timer = 0;
  slot.active = false; slot.el.pause();
  const t = AC.currentTime; slot.gain.gain.cancelScheduledValues(t); slot.gain.gain.setValueAtTime(0, t);
  if (unload) { slot.el.removeAttribute('src'); slot.el.load(); slot.path = slot.name = null; }
}
function prepare(slot, name, path, config) {
  if (slot.path === path) return;
  stopSlot(slot, true);
  slot.path = path; slot.name = name; slot.config = config;
  slot.el.loop = true; slot.el.src = A(path);
}
function fadeOut(slot, seconds = .45) {
  if (!slot) return;
  clearTimeout(slot.fade);
  const t = AC.currentTime;
  slot.gain.gain.cancelScheduledValues(t);
  slot.gain.gain.setValueAtTime(slot.gain.gain.value, t);
  slot.gain.gain.linearRampToValueAtTime(0, t + seconds);
  slot.fade = setTimeout(() => { if (cur !== slot) stopSlot(slot); }, seconds * 1000 + 30);
}

export const Audio = {
  init() {
    const unlock = () => { const c = ctx(); if (!c) return; if (c.state !== 'running') c.resume().then(() => { if (wantMusic) this.music(wantMusic); }).catch(() => {}); else if (wantMusic && (!cur || cur.name !== wantMusic || cur.el.paused)) this.music(wantMusic); };
    addEventListener('pointerdown', unlock, { capture: true, passive: true });
    addEventListener('storage', levels);
    // the small shared cues are cached up front
    setTimeout(() => ['soft_rubber', 'swap_valid', 'match_generic', 'swap_invalid'].forEach((id) => load(sfxPath(id))), 800);
  },
  levels,
  tap() { this.play('soft_rubber'); try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} },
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
    s.onended = () => { s.disconnect(); g.disconnect(); };
    s.start(c.currentTime + (o.delay || 0));
  },
  preload(ids) { ids.forEach((id) => load(sfxPath(id))); },
  // Resume Home at its previous position, restart a chapter song on re-entry just as before.
  async music(name) {
    wantMusic = name;
    const id = ++requestId;
    const c = ctx();
    if (!c || c.state !== 'running' || document.hidden) return;
    if (cur && cur.name === name && !cur.el.paused) return;
    const config = (await getMeta())[name] || {};
    if (id !== requestId) return;
    const path = 'au/mus/' + (config.file || name + '.mp3'), pair = musicSlots(c);
    const slot = name === THEME ? pair[0] : pair[1];
    const old = cur;
    prepare(slot, name, path, config);
    clearTimeout(slot.fade); slot.fade = 0;
    if (name !== THEME && old !== slot && slot.el.currentTime) try { slot.el.currentTime = 0; } catch (e) {}
    slot.active = true;
    try { await slot.el.play(); } catch (e) { if (id === requestId) stopSlot(slot); return; }
    if (id !== requestId || document.hidden) { if (cur !== slot && slot.name !== wantMusic) stopSlot(slot); return; }
    cur = slot;
    if (old && old !== slot) fadeOut(old, 1.2);
    const t = c.currentTime, g = slot.gain.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(1, t + (old ? 1.2 : 1.8));
    slot.checkLoop();
  },
  theme() { return this.music(THEME); },
  visibility(on) {
    if (!AC) return;
    if (on) AC.resume().then(() => { if (wantMusic) this.music(wantMusic); }).catch(() => {});
    else { requestId++; if (slots) for (const slot of slots) stopSlot(slot); AC.suspend().catch(() => {}); }
  },
  musicState() { return slots ? slots.map(s => ({name:s.name, paused:s.el.paused, time:s.el.currentTime, ready:s.el.readyState, error:s.el.error?.code || 0})) : []; },
  mem() { let n = 0; for (const k in buf) if (buf[k]) n += buf[k].length * buf[k].numberOfChannels * 4; return Math.round(n / 1e6); },
};
