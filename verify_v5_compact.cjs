const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.BASE || 'http://127.0.0.1:3000/';
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 667 }, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto(base + 'bovo11/rd/app_v5.html');
    const screen = (k) => page.waitForFunction((k) => window.GBB_APP?.cur === k, k);
    await screen('home');
    async function enter(n) {
      await page.evaluate((n) => GBB_APP.go('game_v5.html?lv=' + n), n);
      await screen('game');
      const f = page.frames()[1];
      await f.locator('[aria-label=Play]').click();
      await f.waitForFunction(() => !document.querySelector('#g3pop.on'));
      assert.equal(await f.evaluate(() => S.lv.n), n);
      return f;
    }
    const first = await enter(1);
    const run = await first.evaluate(async () => {
      let seed = 33;
      Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
      FAST = true;
      let turns = 0;
      while (!S.over && turns++ < S.lv.moves) {
        const m = findMove();
        if (!m) throw Error('No legal move');
        await trySwap(...m);
      }
      return { turns, awarded: S.awarded, goals: S.goals.map((g) => g.left), stars: SAVE.stars[0] };
    });
    console.log('unmodified level 1 goals and budget', run);
    assert(run.awarded && run.stars > 0 && run.goals.every((n) => !n));
    await first.locator('[aria-label=Continue]').click();
    await screen('map');
    for (const n of [2, 37, 122, 250, 419, 500]) {
      await page.evaluate(() => Eco.refillHearts());
      const f = await enter(n);
      const layout = await f.evaluate(() => {
        const rect = (s) => document.querySelector(s).getBoundingClientRect();
        const buttons = Array.from(document.querySelectorAll('.bs'), (b) => b.getBoundingClientRect());
        return {
          boosters: buttons.length,
          bottom: Math.max(...buttons.map((r) => r.bottom)),
          gap: Math.min(...buttons.map((r) => r.top)) - rect('#board').bottom,
          labels: document.querySelectorAll('#g3gl>div').length,
          goals: S.goals.length,
        };
      });
      assert.equal(layout.boosters, 4);
      assert.equal(layout.labels, layout.goals);
      assert(layout.gap >= -1 && layout.bottom > 610 && layout.bottom <= 668, JSON.stringify(layout));
      const hit = async (label) => {
        await f
          .locator('[aria-label^="' + label + '"]')
          .first()
          .click();
      };
      await hit('Pause');
      await hit('Restart');
      await hit('Play');
      await f.waitForFunction(() => !document.querySelector('#g3pop.on'));
      assert(await f.evaluate(() => S.moves === S.lv.moves && Eco.hearts() === 4));
      await hit('Pause');
      await hit('Quit');
      await screen('map');
      assert.equal(page.frames().length, 1);
      assert.equal(await page.evaluate(() => Eco.hearts()), 3);
      console.log('compact restart and quit', n, layout);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
