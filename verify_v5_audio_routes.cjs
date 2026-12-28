// Use the real Web Audio decoder, with a held transfer to exercise cancellation.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--autoplay-policy=no-user-gesture-required'],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 440, height: 956 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 3,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(() => {
      window.musicRequests = [];
      const original = fetch;
      window.fetch = function (url, options) {
        if (String(url).includes('/au/mus/') && String(url).includes('.mp3')) {
          const record = { name: String(url).split('/').pop(), cancelled: false };
          musicRequests.push(record);
          options?.signal?.addEventListener('abort', () => (record.cancelled = true));
        }
        return original.apply(this, arguments);
      };
    });
    let blocked, release;
    const started = new Promise((r) => (blocked = r)),
      held = new Promise((r) => (release = r));
    await p.route(
      '**/au/mus/Theme.mp3*',
      async (r) => {
        blocked();
        await held;
        await r.continue().catch(() => {});
      },
      { times: 1 },
    );
    await p.goto((process.env.BASE || 'http://127.0.0.1:3000/') + 'bovo11/rd/app_v5.html');
    await p.waitForFunction(() => window.GBB_APP?.cur === 'home');
    await started;
    await p.getByLabel('Settings', { exact: true }).tap();
    await p.waitForFunction(() => GBB_APP.cur === 'settings' && musicRequests[0].cancelled);
    release();
    const song = (track) => p.waitForFunction((track) => BA.playing?.startsWith(track + '@'), track);
    await song('inside_myself');
    await p.getByLabel('Close settings').tap();
    await song('Theme');
    // Switching back during the existing 1.6s crossfade needs no third PCM copy.
    await p.getByLabel('Settings', { exact: true }).tap();
    await song('inside_myself');
    const tracks = await p.evaluate(() => musicRequests);
    console.log(tracks);
    assert.equal(tracks.filter((r) => r.name.startsWith('inside_myself')).length, 1);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
