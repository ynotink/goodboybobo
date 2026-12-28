const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      const create = document.createElement.bind(document),
        videos = [];
      window.mediaProbe = { peak: 0, files: [] };
      document.createElement = function (name, ...args) {
        const v = create(name, ...args);
        if (name === 'video') {
          videos.push(v);
          v.addEventListener('loadstart', () => {
            mediaProbe.peak = Math.max(mediaProbe.peak, videos.filter((x) => x.hasAttribute('src')).length);
            mediaProbe.files.push(v.src.split('/').pop());
          });
        }
        return v;
      };
    });
    const url =
      (process.env.BASE || 'http://127.0.0.1:3000/') +
      'bovo11/rd/app_v5.html?start=game_v5.html%3Fv5%3D1%26lv%3D2';
    await page.goto(url);
    await page.waitForFunction(() => window.GBB_APP?.cur === 'game');
    const f = page.frames()[1];
    const until = async (expr) => {
      try {
        await f.waitForFunction(expr, null, { timeout: 18000, polling: 80 });
      } catch (e) {
        console.error(
          await f.evaluate(() => [
            GBB_RV.state(),
            GBB_RV.log(),
            Object.entries(GBB_RV.V()).map(([k, v]) => [k, v.readyState, v.currentTime, v.seeking, v.paused]),
            mediaProbe,
          ]),
        );
        throw e;
      }
    };
    // The spare clip can still be in its 40 ms prime after the first frame.
    await until('GBB_RV.state().shown && Object.values(GBB_RV.V()).every(v=>v.paused)');
    assert(
      await f.evaluate(
        () => Object.values(GBB_RV.V()).length === 2 && Object.values(GBB_RV.V()).every((v) => v.paused),
      ),
    );
    await f.evaluate(() => document.querySelector('[aria-label=Play]').click());
    await until("GBB_RV.log().some(x=>x[0]==='B'&&x[2]==='A')");
    await f.evaluate(() => {
      S.moves = 0;
      lose();
    });
    await until("GBB_RV.state().name==='disappointment'");
    await f.evaluate(() => document.querySelector('[aria-label^=Get]').click());
    await until("GBB_RV.state().name==='disback'");
    await until("GBB_RV.state().k==='A'");
    await f.evaluate(() => {
      S.goals.forEach((g) => (g.left = 0));
      GBB_RV.sync();
    });
    await until("GBB_RV.state().name==='victory' && GBB_RV.state().f>=43");
    const { log, probe } = await f.evaluate(() => ({ log: GBB_RV.log(), probe: mediaProbe }));
    console.log(log, probe);
    assert(probe.peak <= 3);
    assert(log.some(([from, i, to, j]) => from === 'A' && i >= 28 && to === 'A' && j === 0));
    assert(log.some(([from, i, to, j]) => from === 'B' && i >= 113 && to === 'A' && j === 0));
    assert(log.some((x) => x[0] === 'A' && x[2] === 'C:disappointment' && [25, 26].includes(x[1])));
    assert(log.some((x) => x[0] === 'C:disback' && x[2] === 'A' && x[3] === 26));
    await f.evaluate(() => {
      S.goals[0].left = 1;
      S.moves = 10;
    });
    const session = await page.context().newCDPSession(page);
    await session.send('Page.setWebLifecycleState', { state: 'frozen' });
    await session.send('Page.setWebLifecycleState', { state: 'active' });
    await until('GBB_RV.state().shown');
    await f.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide')));
    assert(await f.evaluate(() => !Object.keys(GBB_RV.V()).length && !document.querySelector('#v5rv')));
    await f.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow')));
    await until('GBB_RV.state().shown');
    await page.route('**/surprise.mp4*', (r) => r.abort());
    await f.evaluate(() => GBB_RV.go('surprise'));
    await until(
      "mediaProbe.files.some(x=>x.startsWith('surprise'))&&!GBB_RV.state().want&&GBB_RV.state().shown",
    );
    assert.deepEqual(errors, []);
    console.log('PASS real playback, lifecycle, missing reaction');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
