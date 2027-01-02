// Player Profile (restored account experience, Dec 31): ChatGPT's painted frame and buttons, driven by the unchanged
// cloud-save contract (window.GBB_CLOUD). States: signed out, signed in (who + real last-save time), working, error
// with Try Again, and a Delete Account confirmation. Nothing is faked: sign-in, save times and deletion all come
// from GBB_CLOUD; on the web preview (no iPhone app) it says so instead of offering buttons that cannot work.
import { modal, pic, words, button, NAVY } from './ui.js';
import { crop } from './glyphs.js';
import { log } from './diag.js';

const C = 'art26/account/';
const BTN = { green: [C + 'button_green_blank.png', [259, 117], [58, 58]], blue: [C + 'button_blue.png', [600, 260], [130, 130]], red: [C + 'button_red.png', [600, 260], [130, 130]] };
const when = (t) => { try { const d = new Date(t), now = new Date(); const same = d.toDateString() === now.toDateString(); return (same ? 'today ' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ') + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
const who = (st) => (st.name ? st.name : 'Signed in') + (st.provider ? ' with ' + (st.provider === 'apple' ? 'Apple' : st.provider === 'facebook' ? 'Facebook' : st.provider) : '');

export function openAccount(App) {
  const C2 = window.GBB_CLOUD, avail = !!(C2 && C2.available);
  let off = null, mode = null, spinT = 0;
  const M = modal(C + 'account_frame.png', 'Player Profile', { onClose: () => { off && off(); cancelAnimationFrame(spinT); } });
  const body = document.createElement('div');
  body.style.cssText = 'position:absolute;left:0;top:0;width:1080px;height:1320px';
  M.card.insertBefore(body, M.card.lastChild.previousSibling);
  const title = (t) => { const n = words(t, [94, 170, 892, 124], { color: '#fff', edge: NAVY, size: 0.66 }); M.card.replaceChild(n, M.card._title); M.card._title = n; n._fit(); };
  const add = (e) => (body.appendChild(e), e);
  const btn = (kind, r, t, fn) => { const [p, s, caps] = BTN[kind]; return button(p, s, caps, r, t, fn, body); };
  const icon = (r) => add(crop(C + 'profile_icon.png', [12, 12, 408, 368], [432, 392], r));

  // view: null follows the cloud state; 'confirm' shows the delete confirmation until the player decides
  let view = null;
  function render(force) {
    const st = avail ? C2.state() : null;
    const next = !avail ? 'web' : st.busy ? 'busy' : view === 'confirm' ? 'confirm' : st.error ? 'error' : st.signedIn ? 'in' : 'out';
    if (next === mode && !force) return;
    mode = next; body.replaceChildren(); cancelAnimationFrame(spinT);
    title(next === 'confirm' ? 'Delete Account?' : 'Player Profile');
    if (next === 'web') {
      icon([448, 373, 184, 167]);
      add(words('Saving online works in the iPhone app. Your progress is saved on this device.', [120, 580, 840, 190], { lines: 3, size: 0.78 }));
      btn('blue', [250, 900, 580, 137], 'Close', M.close);
    } else if (next === 'out') {
      icon([448, 373, 184, 167]);
      add(words('Connect to save your progress and play on any iPhone.', [120, 580, 840, 150], { lines: 2, size: 0.78 }));
      btn('green', [250, 788, 580, 137], 'Connect', () => C2.signIn('apple'));
      btn('blue', [250, 956, 580, 137], 'Close', M.close);
    } else if (next === 'in') {
      icon([448, 355, 184, 167]);
      add(words(who(st), [120, 548, 840, 118], { size: 0.52 }));
      add(crop(C + 'saved_icon.png', [12, 12, 453, 329], [477, 353], [145, 714, 98, 71]));
      add(words(st.saved ? 'Saved: ' + when(st.saved) : 'Not synced yet', [263, 690, 670, 115], { size: 0.5, align: 'left' }));
      btn('blue', [250, 846, 580, 137], 'Sign Out', () => { M.close(); C2.signOut(); App.toast('Signed out. Your progress stays on this phone.'); });
      btn('red', [195, 1015, 690, 137], 'Delete Account', () => { view = 'confirm'; render(); });
    } else if (next === 'confirm') {
      add(words('This permanently deletes your account and your online save. Your progress on this phone stays. You will confirm with Apple first. This cannot be undone.', [125, 420, 830, 360], { lines: 5, size: 0.72 }));
      btn('red', [195, 820, 690, 137], 'Delete Account', async () => {
        view = null;
        const ok = await C2.deleteAccount();
        log('account delete', ok);
        if (ok) { M.close(); App.toast('Your account and online save were deleted.'); } else render(true);
      });
      btn('blue', [250, 990, 580, 137], 'Cancel', () => { view = null; render(); });
    } else if (next === 'busy') {
      const sp = add(pic(C + 'spinner.png', [390, 470, 300, 300]));
      let a = 0; const spin = () => { a = (a + 5) % 360; sp.style.transform = `rotate(${a}deg)`; spinT = requestAnimationFrame(spin); }; spin();
      add(words('Working…', [120, 828, 840, 130], { size: 0.6 }));
    } else if (next === 'error') {
      add(words(st.error, [135, 444, 810, 270], { lines: 4, size: 0.74 }));
      btn('green', [250, 810, 580, 137], 'Try Again', () => { if (st.signedIn) { view = 'confirm'; render(); } else C2.signIn('apple'); });
      btn('blue', [250, 980, 580, 137], 'Close', M.close);
    }
    M.fit();
  }
  if (avail) off = C2.on(() => render());
  render(true);
  return M;
}
