// Exercise real touch gestures during navigation and deliberately stalled transfers.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.BASE || 'http://127.0.0.1:3000/';
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      localStorage.gbb_lifeprev = '1';
      Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
      window.hits = 0;
      window.webkit = {
        messageHandlers: {
          haptic2: {
            postMessage() {
              window.hits++;
            },
          },
        },
      };
    });
    const tap = (label) =>
      page
        .locator('button[aria-label^="' + label + '"]')
        .first()
        .tap({ timeout: 4000 });
    const active = (k) =>
      page.waitForFunction((k) => window.GBB_APP?.cur === k && !GBB_APP.pending, k, { timeout: 7000 });
    await page.goto(base + 'index.html?v5=1');
    await active('home');
    await page.waitForSelector('#v5load', { state: 'detached' });
    let release;
    const hold = new Promise((r) => (release = r));
    await page.route('**/approved_sample_frames.webp*', async (r) => {
      await hold;
      await r.continue().catch(() => {});
    });
    const stalled = '**/screens/toys.html*';
    let unblock;
    const block = new Promise((r) => (unblock = r));
    await page.route(
      stalled,
      async (r) => {
        await block;
        await r.continue().catch(() => {});
      },
      { times: 1 },
    );
    await tap('Toy Box');
    await page.waitForFunction(() => GBB_APP.pending === 'toys');
    assert(
      await page.evaluate(() => !GBB_APP.S.home.active && GBB_APP.S.home.root.querySelector('video').paused),
    );
    assert.equal(await page.evaluate(() => hits), 1);
    await tap('Home');
    await active('home');
    unblock();
    await page.waitForFunction(() => !GBB_APP.S.home.root.querySelector('video').paused);
    console.log('PASS cancelled fetch and resumed same Home');
    await tap('Friends');
    await active('friends');
    assert(await page.locator('.panel-cover').count());
    await tap('Shop');
    await active('shop');
    release();
    await page.waitForSelector('.panel-cover', { state: 'detached' });
    await tap('Get more bones');
    await page.locator('[aria-label="Restore Purchases"]').waitFor();
    assert.equal(await page.locator('.scr:not(.off) [aria-label^="Buy "][aria-label*=" for "]').count(), 1 + 8);
    await tap('Home');
    await active('home');
    console.log('PASS interrupted art load, Shop overflow and Restore controls');
    for (let i = 0; i < 12; i++) {
      const x = [39, 117, 273, 195][i % 4];
      await page.touchscreen.tap(x, 790);
      await page.waitForTimeout(50);
    }
    await active('home');
    await page.waitForTimeout(600);
    assert.deepEqual(await page.evaluate(() => Object.keys(GBB_APP.S).filter(k=>GBB_APP.S[k].active)), ['home']);
    assert.equal(await page.locator('.scr:not(.off)').count(), 1);
    assert.equal(page.frames().length, 1);
    assert.deepEqual(
      await page.evaluate(() => GBBD.get().filter((x) => ['js-error', 'route-error'].includes(x[1]))),
      [],
    );
    const session = await page.context().newCDPSession(page);
    // Release inspected elements held by DevTools before measuring the app.
    await session.send("Runtime.discardConsoleEntries");
    const samples = [];
    for (let round = 0; round < 3; round++) {
      for (const key of ['toys', 'friends', 'shop', 'settings', 'map', 'home']) {
        await page.evaluate((key) => GBB_APP.showScreen(key), key);
        await active(key);
        await page.waitForSelector('.panel-cover', { state: 'detached' });
      }
      await page.waitForTimeout(800);
      await session.send('HeapProfiler.collectGarbage');
      samples.push(await session.send('Memory.getDOMCounters'));
      assert.equal(page.frames().length, 1);
      assert.equal(await page.locator('.scr:not(.off)').count(), 1);
    }
    console.log('Home after each six-screen cycle', samples);
    assert(samples[2].jsEventListeners <= samples[0].jsEventListeners + 3);
    assert(samples[2].nodes <= samples[0].nodes + 20);
    assert.deepEqual(errors, []);
    console.log('PASS twelve rapid physical taps and single active screen');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
