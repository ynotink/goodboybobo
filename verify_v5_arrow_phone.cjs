// Same tap probe on the deployed branch and the candidate. No app diagnostic dependencies.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await b.newPage({
      viewport: { width: 440, height: 956 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const c = await page.context().newCDPSession(page);
    await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await c.send('Network.enable');
    await c.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 40,
      downloadThroughput: 1500000,
      uploadThroughput: 500000,
    });
    await page.addInitScript(() => {
      localStorage.gbb_lifeprev = '1';
      localStorage.gbb_play = JSON.stringify({ stars: { 36: 3 } });
      addEventListener(
        'pointerdown',
        (e) => {
          window.down = e.timeStamp;
          requestAnimationFrame(() => (window.feedback = performance.now() - down));
        },
        true,
      );
    });
    await page.goto((process.env.BASE || 'http://127.0.0.1:3000/') + 'bovo11/rd/app_v5.html?start=map.html');
    await page.waitForFunction(
      () => window.GBB_APP?.cur === 'map' && !GBB_APP.S.map.root.querySelector('.panel-cover'),
    );
    const tap = async (direction) => {
      const [x, y] = await page.evaluate((dir) => {
        const r = GBB_APP.S.map.root
          .querySelector('[aria-label="' + dir + ' destination"]')
          .getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      }, direction);
      await page.touchscreen.tap(x, y);
    };
    let n = 4;
    for (const dest of [5, 6, 5, 4, 3, 2, 3, 4]) {
      await page.waitForTimeout(450);
      await tap(dest > n ? 'Next' : 'Previous');
      n = dest;
      const result = await page.evaluate(async (n) => {
        const root = GBB_APP.S.map.root,
          raf = () => new Promise((r) => requestAnimationFrame(r));
        const level = n === 4 ? 38 : (n - 1) * 10 + 1;
        const weather = { 4: 'Rain', 5: 'Dawn' }[n] || 'Day';
        while (
          !root.querySelector('[aria-label="Level ' + level + '"]') ||
          ![...root.querySelectorAll('#stg>img')].some((i) =>
            (i.dataset.asset || i.src).includes('Map_' + weather),
          )
        ) {
          if (performance.now() - down > 7000) throw Error('Not ready ' + n);
          await raf();
        }
        await Promise.all([...root.querySelectorAll('#plat img,#stg>img,.slot img')].map((i) => i.decode()));
        await raf();
        await raf();
        const paint = performance.now() - down;
        await Promise.all(
          root
            .querySelector('#plat')
            .getAnimations()
            .map((a) => a.finished),
        );
        await raf();
        return [n, Math.round(feedback), Math.round(paint), Math.round(performance.now() - down)];
      }, n);
      console.log(result);
    }
    const transfers = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .filter((e) => /plateaus50|bglocked/.test(e.name) && e.transferSize > 0)
        .map((e) => e.name.split('/').pop()),
    );
    console.log('Transferred island and sky files', transfers);
    if (!process.env.BASELINE) {
      assert.equal(new Set(transfers).size, transfers.length, 'Duplicate art transfer');
      const samples = await page.evaluate(() =>
        GBBD.get()
          .filter((r) => r[1] === 'chapter')
          .map((r) => JSON.parse(r[2]))
          .filter((s) => s.status === 'paint'),
      );
      assert.deepEqual(
        samples.map((s) => s.to),
        [5, 6, 5, 4, 3, 2, 3, 4],
      );
      assert(samples[0].warm && samples[1].warm);
      assert(samples.every((s) => s.loaded <= s.decoded && s.decoded <= s.commit && s.commit <= s.paint));
    }
    await tap('Next');
    await tap('Next');
    await page.waitForTimeout(1600);
    const level = await page.evaluate(() => GBB_APP.S.map.root.querySelector('.slot[aria-label]').ariaLabel);
    console.log('rapid ++ from 4', level);
    if (!process.env.BASELINE) assert.equal(level, 'Level 51');
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
