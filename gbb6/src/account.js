// Player Profile (restored account experience; Option C premium frame Jan 2 2027), driven by the unchanged
// cloud-save contract (window.GBB_CLOUD). States: signed out, signed in (who + real last-save time), working, error
// with Try Again, and a Delete Account confirmation. Nothing is faked: sign-in, save times and deletion all come
// from GBB_CLOUD; on the web preview (no iPhone app) it says so instead of offering buttons that cannot work.
import { modal, pic, words, button, NAVY, CREAM } from './ui.js';
import { crop } from './glyphs.js';
import { log } from './diag.js';

const C = 'art26/account/premium_home/';
// Premium Player Profile (B6-19 Home completion package, Jan 2 2027): recovered premium cyan/gold frame (969 x 1323) with paw crest and navy title
// plaque, wide 700 x 154 buttons, existing icon / saved icon / spinner; five states per its placement.json
const BTN = { green: C + 'button_green_blank_wide.png', blue: C + 'button_blue_wide.png', red: C + 'button_red_wide.png' };
const when = (t) => { try { const d = new Date(t), now = new Date(); if (now - d < 90e3) return 'Just now'; const same = d.toDateString() === now.toDateString(); return (same ? 'Today ' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ') + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
const who = (st) => (st.name ? st.name : 'Signed in') + (st.provider ? ' with ' + (st.provider === 'apple' ? 'Apple' : st.provider === 'facebook' ? 'Facebook' : st.provider) : '');
const B1 = [135, 835, 699, 154], B2 = [135, 1043, 699, 154];

export function openAccount(App) {
  const C2 = window.GBB_CLOUD, avail = !!(C2 && C2.available);
  let off = null, mode = null, spinT = 0;
  const M = modal(C + 'profile_frame.png', { size: [969, 1323], title: 'Player Profile', titleRect: [173, 135, 626, 130], titleSize: 77 / 130, closeRect: [800, 138, 150, 150], closeArt: true, label: 'Player Profile', width: 0.9, onClose: () => { off && off(); cancelAnimationFrame(spinT); } });
  const body = M.body;
  const add = (e) => (body.appendChild(e), e);
  const W = (t, r, pt, o = {}) => add(words(t, r, Object.assign({ color: CREAM, edge: NAVY, size: (pt * (o.lines || 1)) / r[3] }, o)));
  const btn = (kind, r, t, fn, pt = 68) => button(BTN[kind], [700, 154], [0, 0], r, t, fn, body, { color: CREAM, size: (1.15 * pt) / (r[3] - r[3] * 0.14 * 1.6) });
  const icon = (r) => add(crop(C + 'profile_icon.png', [12, 12, 408, 368], [432, 392], r));
  // copy that may need more room than one line: spread over the placement's stacked copy rects
  const copy = (t, rects, pt) => { const r = [rects[0][0], rects[0][1], Math.max(...rects.map((q) => q[2])), rects[rects.length - 1][1] + rects[rects.length - 1][3] - rects[0][1]]; W(t, r, pt, { lines: rects.length }); };

  // view: null follows the cloud state; 'confirm' shows the delete confirmation until the player decides
  let view = null;
  function render(force) {
    const st = avail ? C2.state() : null;
    const next = !avail ? 'web' : st.busy ? 'busy' : view === 'confirm' ? 'confirm' : st.error ? 'error' : st.signedIn ? 'in' : 'out';
    if (next === mode && !force) return;
    mode = next; body.replaceChildren(); cancelAnimationFrame(spinT);
    M.title(next === 'confirm' ? 'Delete Account?' : 'Player Profile');
    if (next === 'web') {
      icon([343, 322, 283, 240]);
      copy('Saving online works in the iPhone app. Your progress is saved on this device.', [[125, 572, 716, 95], [125, 663, 716, 90], [125, 753, 716, 70]], 56);
      btn('blue', B2, 'Close', M.close);
    } else if (next === 'out') {
      icon([343, 322, 283, 240]);
      copy('Connect to save your progress.', [[125, 572, 716, 95], [125, 663, 716, 90]], 64);
      btn('green', B1, 'Connect', () => C2.signIn('apple'));
      btn('blue', B2, 'Close', M.close);
    } else if (next === 'in') {
      icon([371, 309, 227, 192]);
      W(who(st), [108, 512, 753, 103], 66);
      add(crop(C + 'saved_icon.png', [12, 12, 453, 329], [477, 353], [161, 628 + (94 - 68) / 2, 94, 68]));
      W(st.saved ? 'Progress saved' : 'Not synced yet', [255, 615, 545, 90], 56, { align: 'left' });
      if (st.saved) W(when(st.saved), [250, 707, 535, 65], 44);
      btn('blue', B1, 'Sign Out', () => { M.close(); C2.signOut(); App.toast('Signed out. Your progress stays on this phone.'); });
      btn('red', B2, 'Delete Account', () => { view = 'confirm'; render(); }, 53);
    } else if (next === 'confirm') {
      copy('This permanently deletes your account and online saved progress. Your progress on this phone stays. Continue?', [[85, 360, 797, 112], [85, 466, 797, 112], [85, 572, 797, 112], [85, 678, 797, 112]], 60);
      btn('red', B1, 'Delete Account', async () => {
        view = null;
        const ok = await C2.deleteAccount();
        log('account delete', ok);
        if (ok) { M.close(); App.toast('Your account and online save were deleted.'); } else render(true);
      }, 53);
      btn('blue', B2, 'Cancel', () => { view = null; render(); });
    } else if (next === 'busy') {
      const sp = add(pic(C + 'spinner.png', [277, 395, 415, 415]));
      let a = 0; const spin = () => { a = (a + 5) % 360; sp.style.transform = `rotate(${a}deg)`; spinT = requestAnimationFrame(spin); }; spin();
      W('Working…', [155, 854, 658, 154], 90);
    } else if (next === 'error') {
      copy(st.error, [[83, 455, 802, 110], [100, 568, 770, 110], [100, 681, 770, 110]], 58);
      btn('green', B1, 'Try Again', () => { if (st.signedIn) { view = 'confirm'; render(); } else C2.signIn('apple'); });
      btn('blue', B2, 'Close', M.close);
    }
    M.fit();
  }
  if (avail) off = C2.on(() => render());
  render(true);
  return M;
}
