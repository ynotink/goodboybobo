const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const base = process.env.BASE || 'http://127.0.0.1:3000/';
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  const userAgent =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148';
  async function exercise(iphone) {
    console.log(iphone ? 'iPhone' : 'non-iPhone');
    const effective = (t, b) => (iphone ? [t || 62, b || 34] : [t, b]);
    const p = await browser.newPage({
      ...(iphone && { userAgent }),
      viewport: { width: 440, height: 956 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.stack));
    const c = await p.context().newCDPSession(p);
    const frames = () =>
      p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
          ),
      );
    async function inset(top, bottom) {
      await c.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { top, bottom, left: 0, right: 0, topMax: top, bottomMax: bottom },
      });
      await frames();
      assert.deepEqual(await p.evaluate(() => [GBB_SHELL.sat, GBB_SHELL.sab]), effective(top, bottom));
      const diagnostic = await p.evaluate(() => {
        const key = GBB_APP.cur === 'game' ? 'level' : GBB_APP.cur;
        const row = GBBD.get().findLast(([, tag, msg]) => tag === 'safe-area' && msg.startsWith(key + ' '));
        return JSON.parse(row[2].slice(key.length + 1));
      });
      assert.deepEqual(diagnostic, {
        measuredTop: top,
        measuredBottom: bottom,
        fallbackTop: iphone && !top,
        fallbackBottom: iphone && !bottom,
        top: effective(top, bottom)[0],
        bottom: effective(top, bottom)[1],
      });
    }
    async function nav(k, u) {
      if (u)
        await p.evaluate((url) => {
          GBB_APP.go(url);
        }, u);
      await p.waitForFunction(
        (k) =>
          window.GBB_APP?.cur === k && !GBB_APP.pending && !GBB_APP.S[k]?.root.querySelector('.panel-cover'),
        k,
      );
      await frames();
    }
    const shot = async (name) => {
      if (process.env.SHOTS)
        await p.screenshot({ path: process.env.SHOTS + '/' + name + '.png', scale: 'css' });
    };
    await p.goto(base + 'index.html?v5=1');
    await nav('home');
    await p.evaluate(() => {
      window.resizes = 0;
      addEventListener('resize', () => resizes++);
    });
    for (const k of ['home', 'settings', 'friends', 'shop', 'toys', 'map']) {
      if (k !== 'home') await nav(k, 'bovo11/rd/' + k + '_v3.html');
      for (const [rawTop, rawBottom] of [
        [0, 0],
        [62, 34],
        [44, 0],
        [0, 21],
        [62, 52],
        [0, 0],
      ]) {
        await inset(rawTop, rawBottom);
        const [t, b] = effective(rawTop, rawBottom);
        const geo = await p.evaluate((k) => {
          const root = GBB_APP.S[k].root,
            top = root.querySelector('#gbTop').getBoundingClientRect();
          return [
            top.top,
            ...Array.from(root.querySelectorAll('#gbTab button'), (el) => el.getBoundingClientRect().bottom),
          ];
        }, k);
        assert.equal(geo[0], t + 2, k + ' top');
        assert.equal(geo.length, k === 'map' ? 1 : 6);
        for (const y of geo.slice(1)) assert(Math.abs(y - (956 - b)) < 0.1, k + ' bottom ' + y);
        if (k === 'map') {
          const play = await p.evaluate(
            () =>
              GBB_APP.S.map.root.querySelector('[aria-label^="Play level"]').getBoundingClientRect().bottom,
          );
          assert(play <= 956 - b + 0.1, 'Map Play ' + play);
        }
        if (b === 34) await shot(k);
      }
      console.log(k, 'OK');
    }
    assert.equal(await p.evaluate(() => resizes), 0);
    await nav('game', 'game_v5.html?lv=46');
    const f = p.frames()[1];
    await f.waitForFunction(() => window.GBB_RV?.state().shown);
    await f.evaluate(() => {
      document.querySelector('[aria-label=Play]').click();
      window.initial = [T.S, T.S.cells, T.S.moves];
    });
    await f.waitForFunction(() => !document.querySelector('#g3pop.on'));
    async function level(t, b) {
      await inset(t, b);
      [t, b] = effective(t, b);
      const g = await f.evaluate(() => {
        const rect = (q) => document.querySelector(q).getBoundingClientRect();
        const arch = rect('#v5arch'),
          board = rect('#board'),
          boost = rect('.bs'),
          pause = rect('.pz');
        return {
          top: arch.top,
          arch: arch.bottom,
          pause: pause.top,
          board: board.top,
          left: board.left,
          end: board.bottom,
          boost: boost.top,
          bot: boost.bottom,
          W: innerWidth,
          H: innerHeight,
          stable: T.S === initial[0] && T.S.cells === initial[1] && T.S.moves === initial[2],
          dog: GBB_RV.state().shown,
          hit: [...document.querySelectorAll('.pz,.bs')].filter((el) => {
            const r = el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          }).length,
        };
      });
      console.log(g);
      assert(
        g.top >= t - 0.1 &&
          g.pause >= t &&
          g.arch <= g.board &&
          g.end <= g.boost &&
          g.bot <= g.H - b + 0.1 &&
          g.left > 0 &&
          g.hit === 5 &&
          g.stable &&
          g.dog,
      );
    }
    await level(0, 0);
    await level(44, 0);
    await level(0, 21);
    await level(62, 34);
    await shot('level');
    await level(0, 0);
    await p.setViewportSize({ width: 375, height: 667 });
    await level(20, 16);
    await shot('compact');
    await p.setViewportSize({ width: 440, height: 956 });
    await level(62, 34);
    await f.evaluate(async () => {
      await trySwap(...findMove());
    });
    assert.equal(await f.evaluate(() => T.S.moves), await f.evaluate(() => initial[2] - 1));
    await nav('home', 'index.html');
    assert.equal(
      await p.evaluate(() => GBB_APP.S.home.root.querySelector('#gbTop').getBoundingClientRect().top),
      64,
    );
    assert.equal(p.frames().length, 1);
    await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, bottom: 0 } });
    await p.goto(base + 'game_v5.html?v5=1&lv=46');
    await p.waitForFunction(() => window.T?.S?.cells && window.GBB_RV?.state().shown);
    assert.deepEqual(await p.evaluate(() => window.__v5cmp?.safe ?? GBPILOT.safe()), effective(0, 0));
    for (const [top, bottom] of [
      [62, 34],
      [52, 44],
      [0, 0],
    ]) {
      await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top, bottom } });
      await frames();
      assert.deepEqual(await p.evaluate(() => window.__v5cmp?.safe ?? GBPILOT.safe()), effective(top, bottom));
    }
    assert.deepEqual(errors, []);
    console.log('PASS late insets, bottom-only change, reset, compact, gameplay and return');
    await p.close();
  }
  try {
    for (const [width, height, expected] of [
      [375, 667, 0],
      [375, 812, 47],
      [414, 896, 47],
      [393, 852, 59],
      [430, 932, 59],
      [402, 874, 62],
      [956, 440, 0],
    ]) {
      const page = await browser.newPage({
        userAgent,
        viewport: { width, height },
        screen: { width, height },
      });
      await page.addScriptTag({ path: __dirname + '/v5/insets.js' });
      assert.deepEqual(
        await page.evaluate(() => {
          const { top, bottom } = GBBInsets(0, 0);
          return [top, bottom];
        }),
        [expected, expected ? 34 : 0],
      );
      await page.close();
    }
    for (const iphone of [false, true]) await exercise(iphone);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
