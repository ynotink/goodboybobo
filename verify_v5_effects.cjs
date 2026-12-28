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
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.stack);
    });
    const wait = (k) => page.waitForFunction((k) => window.GBB_APP?.cur === k, k);
    await page.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}));
    await page.goto(base + 'bovo11/rd/app_v5.html');
    await wait('home');
    await page.route('**/screens/map.html*', (r) => r.abort(), { times: 1 });
    await page.evaluate(() => GBB_APP.go('map.html'));
    await page.waitForSelector('.notice');
    assert.equal(await page.evaluate(() => GBB_APP.cur), 'home');
    await page.evaluate(() => GBB_APP.go('map.html'));
    await wait('map');
    await page.evaluate(() => GBB_APP.go('index.html'));
    await wait('home');
    await page.route('**/01_Ready.webp*', async (r) => {
      await new Promise((resolve) => setTimeout(resolve, 550));
      await r.continue();
    });
    await page.route('**/victory4/star_gold.webp*', (r) => r.abort());
    await page.locator('button[data-a=play]').click();
    await wait('game');
    const f = page.frames()[1];
    await f.locator('[aria-label=Play]').click();
    await f.waitForFunction(() => !document.querySelector('#g3pop.on') && GBB_BFX.load());
    const effects = await f.evaluate(async () => {
      let seed = 23;
      Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
      startLevel(1, { noIntro: true });
      window.__bfxlog = [];
      await trySwap(...findMove());
      const ordinary = __bfxlog.map((e) => e.k);
      const restart = () => {
        startLevel(1, { noIntro: true });
        S.busy = true;
        S.tag++;
      };
      for (const sp of ['row', 'col', 'bomb', 'flyer', 'rainbow']) {
        restart();
        const c = cellAt(3, 3),
          p = c.p;
        Object.assign(p, { sp, t: -1, dc: 2 });
        drawPiece(p);
        c.p = null;
        await fire(p, c);
      }
      restart();
      const a = cellAt(3, 3),
        b = cellAt(3, 4);
      a.p.sp = 'row';
      b.p.sp = 'bomb';
      await special2(a, b, a.p, b.p);
      return [ordinary, [...new Set(__bfxlog.map((e) => e.k))]];
    });
    console.log(effects);
    assert(effects[0].includes('jewel'));
    for (const name of ['streak', 'bomb', 'combo', 'flyer', 'link']) assert(effects[1].includes(name), name);
    await f.evaluate(async () => {
      startLevel(1, { noIntro: true });
      S.moves = 2;
      S.goals.forEach((g) => (g.left = 0));
      await win();
    });
    await f.locator('[aria-label=Continue]').click();
    await wait('map');
    assert.equal(page.frames().length, 1);
    assert.deepEqual(errors, []);
    console.log('PASS failed screen retry, delayed Ready, live effects, bonus, failed victory art fallback');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
