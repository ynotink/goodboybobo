const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const base = process.env.BASE || 'http://127.0.0.1:3000/';
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    await page.addInitScript(() => performance.setResourceTimingBufferSize(5000));
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    page.on('response', (r) => {
      if (r.status() >= 400) console.log(r.status(), r.url());
    });
    const cdp = await page.context().newCDPSession(page);
    const browserCDP = await browser.newBrowserCDPSession();
    async function stats() {
      let rss = 0;
      for (const proc of (await browserCDP.send('SystemInfo.getProcessInfo')).processInfo) {
        if (proc.type !== 'renderer') continue;
        try {
          rss += Number(
            require('fs')
              .readFileSync('/proc/' + proc.id + '/status', 'utf8')
              .match(/VmRSS:\s*(\d+)/)[1],
          );
        } catch {}
      }
      console.log('renderer KiB', rss);
      await cdp.send('HeapProfiler.collectGarbage');
      console.log(await cdp.send('Memory.getDOMCounters'), await cdp.send('Runtime.getHeapUsage'));
    }
    async function nav(k) {
      const from = k === 'boot' ? null : await page.evaluate(() => GBB_APP.cur);
      const button =
        k === 'map'
          ? '[aria-label="Map"]'
          : k === 'home'
            ? '[aria-label="Back to Home"]'
            : 'button[data-a=play]';
      let pt;
      if (from && from !== 'game' && from !== k) {
        pt = await page.evaluate((sel) => {
          const r = GBB_APP.S[GBB_APP.cur].root.querySelector(sel).getBoundingClientRect();
          return [r.left + r.width / 2, r.top + r.height / 2];
        }, button);
      }
      const t = Date.now();
      if (k === 'boot') await page.goto(base + 'bovo11/rd/app_v5.html');
      else if (pt) await page.mouse.click(...pt);
      else
        await page.evaluate(
          (k) => GBB_APP.go(k === 'game' ? 'game_v5.html?v5=1&lv=2' : 'bovo11/rd/' + k + '_v3.html'),
          k,
        );
      await page.waitForFunction((k) => window.GBB_APP?.cur === k, k === 'boot' ? 'home' : k, {
        timeout: 15000,
      });
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
      );
      console.log(k, Date.now() - t);
      if (k === 'boot') await page.waitForTimeout(650);
    }
    for (const k of ['boot', 'map', 'home', 'map', 'home']) await nav(k);
    await stats();
    for (let i = 0; i < 2; i++) {
      await nav('game');
      const f = page.frames()[1];
      await page.waitForTimeout(3200);
      console.log(
        await f.evaluate(() => {
          const r = performance.getEntriesByType('resource'),
            pics = new Map(
              [...document.images]
                .filter((i) => i.naturalWidth)
                .map((i) => [i.src, i.naturalWidth * i.naturalHeight * 4]),
            );
          return {
            scripts: [...document.scripts].filter((s) => s.src).length,
            requests: r.length,
            bytes: r.reduce((a, x) => a + x.encodedBodySize, 0),
            images: pics.size,
            rgba: [...pics.values()].reduce((a, x) => a + x, 0),
            video: window.GBB_RV?.state(),
            nodes: document.querySelectorAll('*').length,
          };
        }),
      );
      await stats();
      await nav('home');
      await page.waitForTimeout(300);
    }
    for (let i = 0; i < 12; i++) {
      await page.evaluate(
        (i) => GBB_APP.go('bovo11/rd/' + ['map', 'toys', 'shop', 'friends'][i % 4] + '_v3.html'),
        i,
      );
      await page.waitForTimeout(50);
    }
    await page.waitForTimeout(1200);
    await page.evaluate(() => GBB_APP.go('index.html'));
    await page.waitForFunction(() => GBB_APP.cur === 'home');
    await page.waitForTimeout(500);
    await stats();
    console.log(
      await page.evaluate(() => [
        Object.keys(GBB_APP.S),
        document.querySelectorAll('iframe').length,
        GBBD.get().filter((x) => x[1] === 'js-error'),
      ]),
      errors,
    );
    assert.deepEqual(errors, []);
    assert.equal(page.frames().length, 1);
    assert.deepEqual(await page.evaluate(() => Object.keys(GBB_APP.S).filter(k=>GBB_APP.S[k].active)), ['home']);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
