const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 40,
      downloadThroughput: 1500000,
      uploadThroughput: 500000,
    });
    await p.addInitScript(() => {
      if (window !== top) return;
      localStorage.setItem('gbb_lifeprev', '1');
      const now = () => performance.now();
      const tasks = [],
        events = [];
      new PerformanceObserver((l) => tasks.push(...l.getEntries())).observe({ type: 'longtask' });
      new PerformanceObserver((l) => events.push(...l.getEntries())).observe({
        type: 'event',
        durationThreshold: 16,
      });
      const decode = HTMLImageElement.prototype.decode;
      HTMLImageElement.prototype.decode = function () {
        const a = window.tap;
        if (!a) return decode.call(this);
        a.firstDecode ??= now();
        a.count++;
        return decode.call(this).finally(() => (a.lastDecode = now()));
      };
      addEventListener(
        'pointerdown',
        (e) => {
          const a = (window.tap = { start: e.timeStamp, count: 0 });
          requestAnimationFrame(() => {
            a.feedback = now();
            const watch = () => {
              if (a !== window.tap) return;
              if (window.GBB_APP.cur === window.destination) {
                a.visible = now();
                requestAnimationFrame(() => (a.paint = now()));
              } else requestAnimationFrame(watch);
            };
            watch();
          });
        },
        true,
      );
      addEventListener(
        'click',
        () => {
          if (window.tap) tap.click = now();
        },
        true,
      );
      window.result = () => {
        const a = tap,
          t = a.start;
        const ms = (x) => (x ? Math.round(x - t) : null);
        const slow = tasks.filter((x) => x.startTime >= t && x.startTime < a.paint);
        const down = events.find((e) => e.name === 'pointerdown' && Math.abs(e.startTime - t) < 2);
        return {
          to: destination,
          art: a.art,
          raf: ms(a.feedback),
          event: down?.duration,
          click: ms(a.click),
          decode: a.count,
          first: ms(a.firstDecode),
          last: ms(a.lastDecode),
          visible: ms(a.visible),
          paint: ms(a.paint),
          long: slow.length,
          max: Math.round(Math.max(0, ...slow.map((x) => x.duration))),
          trace: window.GBB_APP.timings?.at(-1),
        };
      };
    });
    await p.goto((process.env.BASE || 'http://127.0.0.1:3000/') + 'index.html?v5=1');
    const ready = (k) => p.waitForFunction((k) => window.GBB_APP?.cur === k, k);
    await ready('home');
    await p.waitForTimeout(900);
    for (let i = 0; i < 2; i++) {
      for (const [k, label] of Object.entries({
        toys: 'Toy Box',
        friends: 'Friends',
        shop: 'Shop',
        settings: 'Settings',
        home: 'Home',
        map: 'Map',
        back: 'Back to Home',
        game: 'Play level',
      })) {
        const dest = k === 'back' ? 'home' : k;
        const xy = await p.evaluate(
          ([dest, label]) => {
            window.destination = dest;
            window.tap = null;
            const b = GBB_APP.S[GBB_APP.cur].root.querySelector('[aria-label^="' + label + '"]');
            const r = b.getBoundingClientRect();
            return [r.left + r.width / 2, r.top + r.height / 2];
          },
          [dest, label],
        );
        await p.touchscreen.tap(...xy);
        await p.waitForFunction(() => window.tap?.paint, null, { timeout: 18000 });
        if (process.env.WAIT_ART) {
          await p.evaluate(async (k) => {
            const root = k === 'game' ? document.querySelector('iframe').contentDocument : GBB_APP.S[k].root;
            const selectors = {
              game: '#g3pop .pic',
              home: '#hanim img,#play',
              map: '#plat img,#stg>img[src*="bglocked/"]',
              friends: 'img[src*="sample_frames"]',
              shop: '#top>img[src*="gift_approved"]',
              settings: '#stg>img[src*="panels_"]',
              toys: '#stg>img[src*="/display_"]',
            };
            const anchors = [...root.querySelectorAll(selectors[k])];
            if (!anchors.length) throw Error('No scene images ' + k);
            await Promise.all(
              anchors.map((i) =>
                i.complete
                  ? Promise.resolve()
                  : new Promise((ok, fail) => {
                      i.addEventListener('load', ok, { once: true });
                      i.addEventListener('error', () => fail(Error(i.src)), { once: true });
                    }),
              ),
            );
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            tap.art = Math.round(performance.now() - tap.start);
          }, dest);
        }
        await p.waitForTimeout(350);
        const row = await p.evaluate(() => result());
        console.log(JSON.stringify(row));
        assert(row.click != null);
        assert.equal(p.frames().length, k === 'game' ? 2 : 1);
        assert.deepEqual(await p.evaluate(() => Object.keys(GBB_APP.S).filter(k=>GBB_APP.S[k].active)), k === 'game' ? [] : [dest]);
      }
      await p.evaluate(() => GBB_APP.go('index.html'));
      await ready('home');
      await p.waitForTimeout(500);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
