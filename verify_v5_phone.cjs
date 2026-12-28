// Real touch events, fresh isolated save and cache. Optionally save compositor frames with SHOTS=/tmp/prefix.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 440, height: 956 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 40,
      downloadThroughput: 1500000,
      uploadThroughput: 500000,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.addInitScript(() => {
      if (window !== top) return;
      localStorage.gbb_lifeprev = '1';
      localStorage.gbb_play = JSON.stringify({
        stars: Object.fromEntries(Array.from({ length: 37 }, (_, i) => [i, 3])),
      });
      window.slow = [];
      new PerformanceObserver((l) => slow.push(...l.getEntries())).observe({ type: 'longtask' });
      performance.setResourceTimingBufferSize(3000);
      addEventListener(
        'pointerdown',
        (e) => {
          window.down = e.timeStamp;
          requestAnimationFrame(() => (window.feedback = performance.now() - down));
        },
        true,
      );
    });
    if (process.env.HOME_ONLY) {
      // Include the redirect, loading cover and a captured frame. Separate
      // document reload with a warm HTTP cache from restoring the same page.
      for (const action of ['entry', 'reload', 'resume']) {
        if (action === 'resume') await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
        const start = Date.now();
        if (action === 'entry')
          await page.goto((process.env.BASE || 'http://127.0.0.1:3000/') + 'index.html?v5=1');
        if (action === 'reload') await page.reload();
        if (action === 'resume') await cdp.send('Page.setWebLifecycleState', { state: 'active' });
        await page.waitForFunction(
          () => window.GBB_APP?.cur === 'home' && !document.querySelector('#v5load') && !document.hidden,
        );
        await page.evaluate(async () => {
          const root = GBB_APP.S.home.root;
          await Promise.all(
            [...root.querySelectorAll('#hanim img,#stage>.L,#play,#gbTab>img,#gbTop>img')].map((i) => i.decode()),
          );
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const play = root.querySelector('[data-a=play]');
          const r = play.getBoundingClientRect();
          if (!play.contains(root.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)))
            throw Error('Blocked Home Play');
        });
        const usable = Date.now() - start;
        await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
        console.log({ action, usable, captured: Date.now() - start });
        await page.waitForTimeout(500);
      }
      assert.deepEqual(errors, []);
      return;
    }
    await page.goto((process.env.BASE || 'http://127.0.0.1:3000/') + 'index.html?v5=1');
    await page.waitForFunction(() => window.GBB_APP?.cur === 'home' && !document.querySelector('#v5load'));
    const direct = !!process.env.DIRECT;
    if (!direct) await page.waitForTimeout(900);
    for (let pass = 0; pass < 2; pass++) {
      for (const [key, label] of direct
        ? [['game', 'Play level 38']]
        : [
            ['toys', 'Toy Box'],
            ['shop', 'Shop'],
            ['friends', 'Friends'],
            ['settings', 'Settings'],
            ['home', 'Home'],
            ['map', 'Map'],
            ['home', 'Back to Home'],
            ['game', 'Play level 38'],
          ]) {
        const [x, y] = await page.evaluate((label) => {
          const b = GBB_APP.S[GBB_APP.cur].root.querySelector('[aria-label^="' + label + '"]');
          const r = b.getBoundingClientRect();
          return [r.left + r.width / 2, r.top + r.height / 2];
        }, label);
        await page.touchscreen.tap(x, y);
        await page.waitForFunction((key) => GBB_APP.cur === key, key, { timeout: 20000 });
        const row = await page.evaluate(async (key) => {
          const app = GBB_APP,
            shell = performance.now() - down;
          const f = key === 'game' ? document.querySelector('iframe').contentWindow : null;
          const root = f ? f.document : app.S[key].root;
          const frame = () => new Promise((r) => requestAnimationFrame(r));
          while (root.querySelector('.panel-cover,#v5load')) {
            if (performance.now() - down > 20000) throw Error('panel timeout');
            await frame();
          }
          if (f && f.T.S.lv.n !== 38) throw Error('level mismatch');
          const shown = (i) => {
            const r = i.getBoundingClientRect();
            return (
              r.width &&
              r.height &&
              r.top < 956 &&
              r.left < 440 &&
              r.bottom > 0 &&
              r.right > 0 &&
              i.checkVisibility({ opacityProperty: true, visibilityProperty: true })
            );
          };
          const pics = [...root.querySelectorAll('img')].filter((i) => i.src && shown(i));
          await Promise.all(pics.map((i) => i.decode()));
          await (f || window).document.fonts.ready;
          await frame();
          await frame();
          const target = {
            home: 'Play level',
            game: 'Play',
            map: 'Play level',
            friends: 'Send a life',
            settings: 'Music',
            toys: 'Next toy',
            shop: 'Buy',
          }[key];
          const action = root.querySelector('[aria-label^="' + target + '"]');
          if (!action || action.disabled) throw Error('Unavailable control ' + key);
          const rect = action.getBoundingClientRect();
          const hit = root.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
          if (!action.contains(hit))
            throw Error('Blocked control ' + key + ' by ' + hit?.outerHTML.slice(0, 100));
          const painted = performance.now() - down;
          const res = (w) =>
            w.performance
              .getEntriesByType('resource')
              .filter((e) => w !== window || e.startTime >= down)
              .map((e) => [
                e.name.split('/').pop(),
                e.transferSize,
                Math.round(e.responseEnd + w.performance.timeOrigin - performance.timeOrigin - down),
              ]);
          const resources = [...res(window), ...(f ? res(f) : [])].sort((a, b) => b[1] - a[1]);
          return {
            key,
            shell,
            painted,
            feedback,
            count: pics.length,
            mp: pics.reduce((n, i) => n + i.naturalWidth * i.naturalHeight, 0) / 1e6,
            canvases: [...root.querySelectorAll('canvas')].map((c) => [c.width, c.height]),
            worst: Math.max(0, ...slow.filter((x) => x.startTime >= down).map((x) => x.duration)),
            resources,
            trace: app.timings?.at(-1),
          };
        }, key);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
        row.captured = await page.evaluate(() => performance.now() - down);
        if (process.env.SHOTS)
          require('node:fs').writeFileSync(
            process.env.SHOTS + pass + key + '.jpg',
            Buffer.from(shot.data, 'base64'),
          );
        console.log(JSON.stringify(row));
        assert.equal(page.frames().length, key === 'game' ? 2 : 1);
        await page.waitForTimeout(350);
      }
      await page.evaluate(() => GBB_APP.go('index.html'));
      await page.waitForFunction(() => GBB_APP.cur === 'home');
      await page.waitForTimeout(700);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
