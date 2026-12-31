// Settings (b6-5): the approved final static scene (title, crest, Cardinal, Rambo, panels, medallions) drawn once into a
// canvas, then the painted row labels, the approved icons, live switches, arrows, Connect, language and version on top,
// all at the placement JSON positions (1290 x 2796 page). Shared HUD and tab bar cover the excluded strips.
// Switches use the game's existing settings storage (gbb_settings) and rules; Connect uses the existing cloud sign-in.
import { Screen, el, paintBand, freeCanvas } from '../screen.js';
import { crop } from '../glyphs.js';
import { Bars } from '../bars.js';
import { Audio } from '../audio.js';
import { log } from '../diag.js';
const D = 'art26/settings/', L = D + 'labels/GBB_Settings_Label_', C = D + 'controls/GBB_Settings_';
const SIZES = {
  Icon_Music: [520, 483], Icon_Sound_Effects: [605, 453], Icon_Vibration: [661, 463], Icon_Notifications: [569, 529], Icon_Player_Profile: [432, 392],
  Icon_Save_Progress: [477, 353], Icon_Language: [408, 399], Icon_Help_Support: [438, 382], Icon_Privacy_Terms: [401, 427],
  Toggle_On: [1144, 504], Toggle_Off: [1144, 504], Navigation_Arrow: [255, 386], Connect_Button: [1236, 398],
};
const TRIM = { Toggle_On: [12, 12, 1120, 479] };
// [row, label rect, icon rect, switch key | null, arrow rect | null]
const ROWS = [
  ['Music', [354, 954, 201, 78], [189, 948, 123, 98], 'music'],
  ['Sound_Effects', [357, 1064, 435, 80], [183, 1058, 138, 98], 'sounds'],
  ['Vibration', [357, 1173, 320, 78], [174, 1167, 158, 96], 'vib'],
  ['Notifications', [357, 1283, 420, 78], [192, 1275, 122, 98], 'notif'],
  ['Player_Profile', [330, 1505, 407, 68], [155, 1488, 126, 99], null, [1113, 1517, 36, 51]],
  ['Save_Progress', [329, 1617, 444, 69], [146, 1602, 144, 99], null],
  ['Language', [330, 1731, 308, 74], [152, 1713, 132, 105], null, [1113, 1745, 36, 51]],
  ['Help_Support', [330, 1842, 477, 74], [152, 1826, 134, 108], null, [1113, 1859, 36, 51]],
  ['Privacy_Terms', [330, 1955, 515, 74], [162, 1941, 111, 108], null, [1113, 1973, 36, 51]],
];
const SW = { y: { music: 956, sounds: 1065, vib: 1175, notif: 1284 }, x: 902, w: 209, h: 89 };
const LABEL = { music: 'Music', sounds: 'Sound Effects', vib: 'Vibration', notif: 'Notifications' };
// the game's existing settings and rules (same as the current Settings screen)
const read = () => { const s = { music: 70, sounds: 80, barks: 1, vib: 1, hints: 1, notif: 0 }; try { Object.assign(s, JSON.parse(localStorage.getItem('gbb_settings') || '{}')); } catch (e) {} return s; };
const isOn = (s, k) => (k === 'vib' || k === 'notif' ? !!s[k] : s[k] > 0);
const trimmed = (name, rect) => { const [w, h] = SIZES[name], t = TRIM[name] || [12, 12, w - 24, h - 24]; return crop(C + name + '_Approved.png', t, [w, h], rect); };
const contain = (name, [x, y, w, h]) => { const [sw, sh] = SIZES[name], tw = sw - 24, th = sh - 24, k = Math.min(w / tw, h / th); return trimmed(name, [x + (w - tw * k) / 2, y + (h - th * k) / 2, tw * k, th * k]); };
const VERSION = () => {
  const m = /GoodBoyBobo\/([0-9][0-9.]*)/.exec(navigator.userAgent || '');
  if (m) return 'Version ' + m[1];
  return window.GBB_CLOUD && GBB_CLOUD.available ? 'Version 1.1' : 'Version 1.1 (web preview)';
};
export class Settings extends Screen {
  constructor(root, App) {
    super(root, App);
    this.tab = 'settings';
    root.style.background = '#173a6b';
    const st = (this.stage = document.createElement('div'));
    st.className = 'layer'; st.style.cssText += ';width:1290px;height:2796px';
    root.appendChild(st);
    // the painted page occupies y 260..2481 of the master; only that band is decoded
    // the band continues 420 units above and below as a mirror of its own edge rows, so no page colour shows behind the
    // bars' curved edges or on taller phones
    this.scene = document.createElement('canvas');
    this.scene.style.cssText = 'position:absolute;left:0;top:-121px;width:1290px;height:3021px';
    st.appendChild(this.scene);
    // the scene's upper paw medallion is clipped flat by the lower panel; the approved medallion piece is placed over it
    // at its exact approved position so it is whole again (matches the approved Settings page)
    st.appendChild(crop(C + 'Paw_Medallion_Approved.png', [12, 12, 458, 454], [482, 478], [580, 1373, 129, 128]));
    this.sw = {};
    for (const [row, lr, ir, key, ar] of ROWS) {
      st.appendChild(el(L + row + '_Approved.png', `left:${lr[0]}px;top:${lr[1]}px;width:${lr[2]}px;height:${lr[3]}px`));
      st.appendChild(contain('Icon_' + row, ir));
      if (ar) st.appendChild(trimmed('Navigation_Arrow', ar));
      if (key) {
        const box = document.createElement('div');
        box.style.cssText = `position:absolute;left:${SW.x}px;top:${SW.y[key]}px;width:${SW.w}px;height:${SW.h}px;pointer-events:none;transition:transform .08s`;
        st.appendChild(box); this.sw[key] = box;
      }
      // the whole row is the touch target, as on the current screen
      const b = document.createElement('button');
      b.className = 'hit';
      const top = key ? SW.y[key] - 10 : ir[1] - 6, h = key ? SW.h + 20 : Math.max(ir[3] + 12, 110);
      b.style.cssText = `position:absolute;left:150px;top:${top}px;width:1000px;height:${h}px;pointer-events:auto`;
      if (key) { b.setAttribute('role', 'switch'); b.setAttribute('aria-label', LABEL[key]); this.listen(b, 'click', () => this.flip(key)); this.sw[key]._b = b; }
      else if (row !== 'Save_Progress') { b.setAttribute('aria-label', row.replace('_', ' ').replace('Help Support', 'Help & Support').replace('Privacy Terms', 'Privacy & Terms')); this.listen(b, 'click', () => this.row(row)); }
      if (row !== 'Save_Progress') st.appendChild(b);
    }
    // Connect (existing cloud save sign-in); the button art and its painted label
    this.cBox = document.createElement('div');
    this.cBox.style.cssText = 'position:absolute;left:0;top:0;width:1290px;height:2796px;pointer-events:none;transition:opacity .15s';
    this.cBox.appendChild(trimmed('Connect_Button', [837, 1608, 329, 99]));
    this.cBox.appendChild(el(L + 'Connect_Approved.png', 'left:875px;top:1622px;width:260px;height:65px'));
    st.appendChild(this.cBox);
    const cb = document.createElement('button');
    cb.className = 'hit'; cb.setAttribute('aria-label', 'Save Progress, Connect');
    cb.style.cssText = 'position:absolute;left:150px;top:1596px;width:1030px;height:116px;pointer-events:auto';
    this.listen(cb, 'pointerdown', () => { this.cBox.firstChild.style.transform = 'scale(.96)'; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => this.listen(cb, e, () => (this.cBox.firstChild.style.transform = '')));
    this.listen(cb, 'click', () => this.connect());
    st.appendChild(cb);
    // language value: the painted "English" (only language today)
    st.appendChild(el(L + 'English_Approved.png', 'left:879px;top:1736px;width:207px;height:65px'));
    // version: live text in the approved lettering face
    const v = (this.ver = document.createElement('div'));
    v.style.cssText = 'position:absolute;left:471px;top:2072px;width:344px;height:66px;display:flex;align-items:center;justify-content:center;white-space:nowrap;font:44px BoboBubble,system-ui,sans-serif;color:#fff;text-shadow:0 3px 0 #0d2a6e,3px 0 0 #0d2a6e,-3px 0 0 #0d2a6e,0 -3px 0 #0d2a6e;pointer-events:none';
    st.appendChild(v);
    this.ready = Promise.resolve();
    if (window.GBB_CLOUD && GBB_CLOUD.on) this._off = GBB_CLOUD.on(() => this.cloud());
  }
  layout() {
    const f = Bars.fitFull(300, 2330);
    this.stage.style.transform = `translate(${f.ox}px,${f.oy}px) scale(${f.s})`;
    this.k = f.s;
    if (this.attached) this.paintScene(); else freeCanvas(this.scene); // size changed while away: redraw on return
  }
  paintScene() {
    // only the painted band (y 260..2481) of the master is used; drawn at screen resolution then the decode is dropped
    const t0 = performance.now();
    return (this._paint = paintBand(this.scene, D + 'GBB_Settings_Final_Static_Scene_Approved.png', 1290, 2181, 299 / 2796, 2480 / 2796, 420, this.k || 0.33))
      .then(() => log('settings art ready', Math.round(performance.now() - t0) + 'ms')).catch((e) => log('settings scene', e && e.message));
  }
  show() {
    Audio.theme();
    if (!this.scene.width) this.paintScene();
    this.draw(); this.cloud();
    this.ver.textContent = VERSION();
  }
  // the drawn canvas is kept while this screen is the one before the current (instant return); freed when destroyed
  onDestroy() { freeCanvas(this.scene); }
  destroy() { if (this._off) this._off(); super.destroy(); }
  draw() {
    const s = read();
    for (const k in this.sw) {
      const on = isOn(s, k), box = this.sw[k];
      if (box._on === on) continue;
      box._on = on; box.textContent = '';
      box.appendChild(trimmed(on ? 'Toggle_On' : 'Toggle_Off', [0, 0, SW.w, SW.h]));
      box._b.setAttribute('aria-checked', String(on));
    }
  }
  flip(k) {
    const s = read(), v = !isOn(s, k);
    if (k === 'vib' || k === 'notif') s[k] = v ? 1 : 0;
    else if (!v) { s['_' + k] = s[k]; s[k] = 0; } else s[k] = s['_' + k] || (k === 'music' ? 70 : 80);
    try { localStorage.setItem('gbb_settings', JSON.stringify(s)); } catch (e) {}
    Audio.levels(); Audio.tap();
    if (k === 'vib' && v) try { navigator.vibrate && navigator.vibrate(30); } catch (e) {}
    if (k === 'notif') this.App.toast(v ? 'Notifications on' : 'Notifications off');
    this.draw();
  }
  cloud() {
    const C2 = window.GBB_CLOUD, st = C2 && C2.available ? C2.state() : null;
    this.cBox.style.opacity = 1; // always the approved glossy button (signed-in state is shown in Player Profile)
  }
  connect() {
    Audio.tap();
    const C2 = window.GBB_CLOUD;
    if (!(C2 && C2.available)) { this.App.toast('Saving online works in the iPhone app'); return; }
    const s = C2.state();
    if (s.signedIn) { this.App.toast('Your progress is saved' + (s.name ? ' to ' + s.name : '') + '.'); return; }
    C2.signIn('apple');
  }
  // Player Profile: account status, sign in / sign out, and account deletion (existing cloud-save account functions)
  profile() {
    const C2 = window.GBB_CLOUD, avail = !!(C2 && C2.available), st = avail ? C2.state() : null;
    const sheet = document.createElement('div');
    sheet.className = 'gsheet';
    sheet.innerHTML = '<div class="gs-dim"></div><div class="gs-card" role="dialog" aria-label="Player Profile"><div class="gs-t">Player Profile</div><div class="gs-b"></div><div class="gs-btns"></div></div>';
    const body = sheet.querySelector('.gs-b'), btns = sheet.querySelector('.gs-btns');
    const close = () => sheet.remove();
    const btn = (label, cls, fn) => { const b = document.createElement('button'); b.textContent = label; b.className = 'gs-btn ' + cls; b.addEventListener('click', () => { Audio.tap(); fn(); }); btns.appendChild(b); };
    if (!avail) { body.textContent = 'Signing in to save your progress online works in the iPhone app. Your progress is saved on this device.'; btn('Close', 'gs-blue', close); }
    else if (!st.signedIn) { body.textContent = 'You are playing without an account. Your progress is saved on this phone. Sign in to keep it safe and play on any iPhone.'; btn('Sign in with Apple', 'gs-green', () => { close(); C2.signIn('apple'); }); btn('Close', 'gs-blue', close); }
    else {
      body.textContent = 'Signed in' + (st.name ? ' as ' + st.name : '') + (st.provider ? ' with ' + (st.provider === 'apple' ? 'Apple' : st.provider) : '') + '. Your progress is saved online.';
      btn('Sign out', 'gs-blue', () => { close(); C2.signOut(); this.App.toast('Signed out. Your progress stays on this phone.'); });
      btn('Delete account', 'gs-red', () => {
        body.textContent = 'Delete your account and your online save? Your progress on this phone stays. This cannot be undone.';
        btns.replaceChildren();
        btn('Delete my account', 'gs-red', async () => { body.textContent = 'Confirm with Apple to delete…'; btns.replaceChildren(); const ok = await C2.deleteAccount(); close(); this.App.toast(ok ? 'Your account and online save were deleted.' : (C2.state().error || 'The account was not deleted.')); this.cloud(); });
        btn('Keep my account', 'gs-blue', close);
      });
      btn('Close', 'gs-blue', close);
    }
    sheet.querySelector('.gs-dim').addEventListener('click', close);
    this.root.appendChild(sheet);
  }
  row(r) {
    Audio.tap();
    const C2 = window.GBB_CLOUD, s = C2 && C2.available ? C2.state() : null;
    if (r === 'Player_Profile') this.profile();
    else if (r === 'Language') this.App.toast('More languages are coming soon!');
    else if (r === 'Help_Support') location.href = 'mailto:support@goodboybobo.com?subject=' + encodeURIComponent('Good Boy Bobo help');
    else if (r === 'Privacy_Terms') { try { window.open('https://goodboybobo.com/privacy', '_blank'); } catch (e) { log('privacy', e && e.message); } } // live policy page (checked Dec 31)
  }
}
