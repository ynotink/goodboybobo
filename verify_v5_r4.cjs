const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const base = process.env.BASE || 'http://127.0.0.1:3000/';
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 440, height: 956 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
    const c = await p.context().newCDPSession(p);
    if (process.env.SAFE_AREA === '1')
      await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 62, bottom: 34 } });
    await c.send('Network.enable');
    await c.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 40,
      downloadThroughput: 1500000,
      uploadThroughput: 500000,
    });
    await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(() => {
      if (self !== top) return;
      localStorage.gbb_lifeprev = '1';
      performance.setResourceTimingBufferSize(5000);
      addEventListener(
        'pointerdown',
        (e) => {
          window.tap = e.timeStamp;
          requestAnimationFrame(() => (window.fb = performance.now() - tap));
        },
        true,
      );
      window.tasks = [];
      new PerformanceObserver((l) => tasks.push(...l.getEntries())).observe({ type: 'longtask' });
    });
    await p.goto(base + 'index.html?v5=1');
    const ready = (k) =>
      p.waitForFunction(
        (k) =>
          window.GBB_APP?.cur === k && !GBB_APP.pending && !GBB_APP.S[k]?.root.querySelector('.panel-cover'),
        k,
      );
    await ready('home');
    async function test(key, n, label) {
      if (label) {
        const xy = await p.evaluate((label) => {
          const r = GBB_APP.S.home.root
            .querySelector('[aria-label^="' + label + '"]')
            .getBoundingClientRect();
          return [r.x + r.width / 2, r.y + r.height / 2];
        }, label);
        await p.touchscreen.tap(...xy);
      } else
        await p.evaluate((n) => {
          window.fb = null;
          window.tap = performance.now();
          GBB_APP.go('game_v5.html?v5=1&lv=' + n);
        }, n);
      await ready(key);
      const row = await p.evaluate(
        async ({ key, n }) => {
          const app = GBB_APP,
            w = key === 'game' ? app.G.f.contentWindow : window,
            r = key === 'game' ? w.document : app.S[key].root;
          if (key === 'game' && w.T.S.lv.n !== n) throw Error('level');
          const pics = [...r.querySelectorAll('img[src]')].filter((i) => {
            const b = i.getBoundingClientRect();
            return (
              b.bottom > 0 &&
              b.top < 956 &&
              b.left < 440 &&
              b.right > 0 &&
              i.checkVisibility({ visibilityProperty: true, opacityProperty: true })
            );
          });
          const late = pics.filter((i) => !i.complete).map((i) => i.src.split('/').pop());
          await Promise.all(pics.map((i) => i.decode()));
          await w.document.fonts.ready;
          await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
          const button = r.querySelector('[aria-label^="' + (key === 'settings' ? 'Music' : 'Play') + '"]'),
            box = button.getBoundingClientRect();
          if (
            button.disabled ||
            !button.contains(r.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
          )
            throw Error('blocked');
          const end = performance.now(),
            t = app.timings.at(-1);
          const urls = w.performance
            .getEntriesByType('resource')
            .filter((e) => e.startTime + w.performance.timeOrigin >= tap + performance.timeOrigin);
          return {
            key,
            n,
            fb: Math.round(window.fb || 0),
            complete: Math.round(end - tap),
            late,
            worst: Math.max(0, ...tasks.filter((e) => e.startTime >= tap).map((e) => e.duration)),
            bytes: urls.reduce((s, e) => s + e.transferSize, 0),
            trace: t,
            images: pics.map((i) => [
              i.src.split('/').pop(),
              i.naturalWidth,
              i.naturalHeight,
              i.parentNode.id || i.parentNode.className,
            ]),
            files: urls
              .filter((e) => e.transferSize)
              .map((e) => [e.name.split('/').pop(), e.transferSize, Math.round(e.responseEnd)]),
          };
        },
        { key, n },
      );
      console.log(JSON.stringify(row));
      if (!process.env.BASELINE) assert.deepEqual(row.late, []);
      if (key === 'settings' && !process.env.BASELINE)
        assert(!row.files.some(([url]) => url.startsWith('header_nobar.webp')));
      if (process.env.SHOTS && (n === 0 || n === 46))
        await p.screenshot({ path: process.env.SHOTS + n + '.png' });
      assert.equal(p.frames().length, key === 'game' ? 2 : 1);
      await p.evaluate(() => {
        GBB_APP.go('index.html');
      });
      await ready('home');
    }
    for (let i = 0; i < 5; i++) await test('settings', i, 'Settings');
    for (const lv of [46, 40, 41, 42, 43, 44, 45, 40, 41, 42, 43, 44, 45, 46]) await test('game', lv);
    await c.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    for (let i = 5; i < 10; i++) await test('settings', i, 'Settings');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
