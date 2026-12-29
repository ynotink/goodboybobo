// WKWebView-style page events plus Chromium freeze/restore. All data is in an isolated context.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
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
    const base = process.env.BASE || 'http://127.0.0.1:3000/';
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const cdp = await page.context().newCDPSession(page);
    const visible = (key) =>
      page.waitForFunction(
        (key) =>
          window.GBB_APP?.cur === key &&
          !GBB_APP.pending &&
          GBB_APP.timings.at(-1)?.key === key &&
          GBB_APP.timings.at(-1).viewportMs != null,
        key,
      );
    await page.addInitScript(() => {
      if (window !== top || localStorage.gbb_play) return;
      localStorage.gbb_lifeprev = '1';
      Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
      localStorage.gbb_play = JSON.stringify({ stars: { 36: 2 }, boost: [4, 3, 2, 1] });
      localStorage.zdiag_hb = String(Date.now() - 1000);
    });
    await page.goto(base + 'index.html?v5=1');
    await visible('home');
    const saved = await page.evaluate(() => localStorage.gbb_play);
    await page.waitForFunction(() => !GBB_APP.S.home.root.querySelector('video').paused);
    await page.waitForFunction(() => GBB_APP.S.home.root.querySelector('video').style.opacity === '1');
    assert.equal(page.frames().length, 1);
    const lifecycle = (name) =>
      page.evaluate((name) => dispatchEvent(new PageTransitionEvent(name, { persisted: true })), name);
    await lifecycle('pagehide');
    await page.waitForFunction(
      () => !GBB_APP.S.home.active && !GBB_APP.S.home.root.querySelector('video').hasAttribute('src'),
    );
    assert(await page.evaluate(() => GBB_APP.S.home.prefetch.signal.aborted));
    await lifecycle('pageshow');
    await page.waitForFunction(() => !GBB_APP.S.home.root.querySelector('video').paused);
    let unblock;
    const stall = new Promise((ok) => (unblock = ok));
    await page.route(
      '**/screens/friends.html*',
      async (r) => {
        await stall;
        await r.continue().catch(() => {});
      },
      { times: 1 },
    );
    await page.evaluate(() => {
      GBB_APP.go('bovo11/rd/friends_v3.html');
    });
    await page.waitForFunction(() => GBB_APP.pending === 'friends');
    await lifecycle('pagehide');
    unblock();
    await lifecycle('pageshow');
    await page.waitForFunction(() => GBB_APP.cur === 'home' && !GBB_APP.pending && GBB_APP.S.home.active);
    assert.deepEqual(await page.evaluate(() => Object.keys(GBB_APP.S).filter(k=>GBB_APP.S[k].active)), ['home']);
    await page.evaluate(() => GBB_APP.go('map.html'));
    await visible('map');
    await page.waitForFunction(() => GBB_APP.S.map.root.querySelector('canvas').width > 300);
    await lifecycle('pagehide');
    assert.equal(await page.evaluate(() => GBB_APP.S.map.root.querySelector('canvas').width), 0);
    await lifecycle('pageshow');
    await page.waitForFunction(() => GBB_APP.S.map.root.querySelector('canvas').width > 300);
    // Exercise the original campaign fallback without relying on the browser's codec.
    await page.route('**/v5/campaign.bin*', (r) => r.abort());
    await page.getByRole('button', { name: /^Play/ }).tap();
    await visible('game');
    const f = page.frames()[1];
    assert.equal(await f.evaluate(() => T.LEVELS.length), 500);
    assert.equal(await f.evaluate(() => T.S.lv.n), 38);
    await f.locator('[aria-label=Play]').tap();
    await f.waitForFunction(() => !document.querySelector('#g3pop.on') && GBB_RV.state().shown);
    const frame = await f.evaluate(() => GBB_RV.state().f);
    await f.waitForFunction((frame) => GBB_RV.state().f !== frame, frame);
    assert.equal(await f.locator('video').count(), 0);
    await lifecycle('pagehide');
    assert(await f.evaluate(() => !Object.keys(GBB_RV.V()).length && !document.querySelector('#v5rv')));
    await lifecycle('pageshow');
    await f.waitForFunction(() => GBB_RV.state().shown);
    await cdp.send('Page.setWebLifecycleState', { state: 'frozen' });
    await cdp.send('Page.setWebLifecycleState', { state: 'active' });
    await f.waitForFunction(() => GBB_RV.state().shown);
    await page.reload();
    await visible('home');
    assert.equal(await page.evaluate(() => localStorage.gbb_play), saved);
    const log = await page.evaluate(() => GBBD.get());
    assert(!log.some((r) => /UNEXPECTED RELOAD|memory\?/.test(r[2])));
    const startups = log.filter((r) => r[1] === 'startup').map((r) => JSON.parse(r[2]));
    assert(startups.length >= 2 && startups.every((r) => r.paint >= r.uncover && r.uncover >= r.shell));
    assert(log.some((r) => r[1] === 'home-video' && r[2].startsWith('frame ')));
    const assets = log.filter((r) => r[1] === 'assets').map((r) => JSON.parse(r[2]));
    assert(assets.some((a) => a.key === 'game' && a.slow.length));
    for (const a of assets) {
      assert(a.slow.length <= 4);
      for (const m of a.slow) assert(!/[/?]/.test(m.file) && m.wait >= 0 && /^\d+x\d+$/.test(m.px));
    }
    assert(log.some((r) => r[1] === 'rambo'));
    assert(log.some((r) => r[1] === 'art-ready'));
    assert.deepEqual(errors, []);
    console.log(
      'PASS pagehide during navigation, Home, Map, campaign fallback, animated level 38, resume, reload, progress',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
