// Accelerated route stress, or use SOAK_MS=720000 to pace seven rounds over 12 min.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
(async () => {
  const b = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 440, height: 956 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const c = await p.context().newCDPSession(p),
      bc = await b.newBrowserCDPSession();
    await p.addInitScript(() => {
      if (self === top) {
        localStorage.gbb_lifeprev = '1';
        localStorage.gbb_play = JSON.stringify({ stars: { 38: 3 } });
      }
    });
    await p.goto((process.env.BASE || 'http://127.0.0.1:3000/') + 'index.html?v5=1');
    const ready = (k) =>
      p.waitForFunction(
        (k) =>
          window.GBB_APP?.cur === k &&
          !GBB_APP.pending &&
          GBB_APP.timings.at(-1)?.key === k &&
          GBB_APP.timings.at(-1)?.viewportMs != null,
        k,
      );
    let peak = 0;
    async function memory(label) {
      let kb = 0;
      for (const { type, id } of (await bc.send('SystemInfo.getProcessInfo')).processInfo) {
        if (type === 'renderer')
          try {
            kb += +fs.readFileSync('/proc/' + id + '/status', 'utf8').match(/VmRSS:\s*(\d+)/)[1];
          } catch {}
      }
      peak = Math.max(peak, kb);
      if (label) {
        await c.send('HeapProfiler.collectGarbage');
        const stats = await c.send('Memory.getDOMCounters'),
          heap = await c.send('Runtime.getHeapUsage');
        console.log(
          label,
          kb,
          peak,
          stats.nodes,
          stats.jsEventListeners,
          stats.documents,
          heap.usedSize,
          heap.backingStorageSize,
        );
      }
    }
    await ready('home');
    const start = Date.now();
    for (let i = 0; i < 7; i++) {
      const lv = 40 + i;
      if (i === 0 || i === 6) await p.waitForTimeout(10000);
      for (const [label, k] of [
        ['Settings', 'settings'],
        ['Close settings', 'home'],
        ['Shop', 'shop'],
        ['Friends', 'friends'],
        ['Toy Box', 'toys'],
        ['Map', 'map'],
        ['Back to Home', 'home'],
      ]) {
        await p
          .locator('[aria-label="' + label + '"]')
          .first()
          .tap({ timeout: 5000 });
        await ready(k);
        assert.equal(p.frames().length, 1);
        await memory();
      }
      await p.evaluate((lv) => GBB_APP.go('game_v5.html?lv=' + lv), lv);
      await ready('game');
      const f = p.frames()[1];
      assert.equal(await f.evaluate(() => T.S.lv.n), lv);
      await f.locator('#g3pop [aria-label^="Play"]').first().tap();
      await f.waitForFunction(() => GBB_RV.state().shown);
      await f.evaluate(() => trySwap(...findMove()));
      await p.waitForTimeout(500);
      await memory('play' + lv);
      const slack = ((+process.env.SOAK_MS || 0) * (i + 1)) / 7 - (Date.now() - start);
      if (slack > 0) await p.waitForTimeout(slack);
      await p.evaluate(() => {
        GBB_APP.go('index.html');
      });
      await ready('home');
      assert.deepEqual(await p.evaluate(() => Object.keys(GBB_APP.S)), ['home']);
      assert.equal(p.frames().length, 1);
      await memory('home' + lv);
    }
    await p.waitForTimeout(4000);
    await memory('idle');
    console.log(Date.now() - start, errors);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
