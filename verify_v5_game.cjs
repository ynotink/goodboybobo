const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const base = process.env.BASE || 'http://127.0.0.1:3000/';
(async () => {
  const b = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', (e) => {
      console.error(e.stack);
      errors.push(e.message);
    });
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const screen = (k) => page.waitForFunction((k) => window.GBB_APP?.cur === k, k);
    const shell = base + 'bovo11/rd/app_v5.html';
    await page.goto(shell);
    await screen('home');
    for (const key of ['map', 'settings', 'toys', 'shop', 'friends', 'home']) {
      await page.evaluate((k) => GBB_APP.go('bovo11/rd/' + k + '_v3.html'), key);
      await screen(key);
      assert.deepEqual(await page.evaluate(() => Object.keys(GBB_APP.S).filter(k=>GBB_APP.S[k].active)), [key]);
      assert.equal(await page.locator('.scr:not(.off) #gbTop').count(), 1);
      assert.equal(page.frames().length, 1);
      assert.deepEqual(await page.evaluate(() => GBBD.get().filter((x) => x[1] === 'js-error')), []);
    }
    const enter = async (n) => {
      await page.evaluate((n) => GBB_APP.go('game_v5.html?v5=1&lv=' + n), n);
      await screen('game');
      const f = page.frames()[1];
      assert.equal(await f.evaluate(() => S.lv.n), n);
      assert(
        !(await f.evaluate(() =>
          performance.getEntriesByType('resource').some((r) => /victory[234/]|Level_Clear/.test(r.name)),
        )),
      );
      await f.locator('[aria-label=Play]').click();
      await f.waitForFunction(() => !document.querySelector('#g3pop.on'));
      return f;
    };
    const back = async () => {
      await screen('map');
      assert.equal(page.frames().length, 1);
      assert.deepEqual(await page.evaluate(() => Object.keys(GBB_APP.S)), ['map']);
    };
    const stars = {};
    for (const [i, n] of [2, 37, 122, 250, 419, 500].entries()) {
      const f = await enter(n);
      if (!i) {
        const failures = await f.evaluate(() => {
          const bad = [];
          FAST = true;
          for (let i = 0; i < 500; i++) {
            S = newState(i);
            pcsEl.replaceChildren();
            initialFill();
            if (findGroups().length || !findMove() || !S.goals.length)
              bad.push([i + 1, findGroups().length, !!findMove()]);
          }
          startLevel(1, { noIntro: true });
          FAST = false;
          return bad;
        });
        console.log('500 openings', failures);
        assert.deepEqual(failures, []);
      }
      const delta = await f.evaluate(async () => {
        // Refill cascades can otherwise finish level 2 and consume all bonus moves.
        let seed=23;
        Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
        const before = S.moves;
        FAST = true;
        await trySwap(...findMove());
        FAST = false;
        return before - S.moves;
      });
      assert.equal(delta, 1);
      const count = (i % 3) + 1;
      const balance = await f.evaluate(() => Eco.bones());
      await f.evaluate(async (count) => {
        S.goals.forEach((g) => (g.left = 0));
        S.moves = 0;
        S.score = [0, 0, 0.7, 1][count] * target3();
        await Promise.all([win(), win()]);
      }, count);
      await f.waitForSelector('#v5gripui', { timeout: 4500 });
      assert(
        await f.evaluate(() => !document.querySelector('#v5rv') && Object.keys(GBB_RV.V()).length === 0),
      );
      await page.waitForTimeout(1300);
      assert.equal(await f.evaluate(() => Eco.bones()), balance + [0, 5, 7, 10][count]);
      stars[n - 1] = count;
      assert.deepEqual(await f.evaluate(() => JSON.parse(localStorage.gbb_play).stars), stars);
      await f.evaluate(() => {
        const c = document.querySelector('[aria-label=Continue]');
        c.click();
        c.click();
        c.click();
      });
      await back();
      console.log('swap, forced win, reward, Continue x3', n, count);
    }
    await page.reload();
    await screen('home');
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.gbb_play).stars), stars);
    console.log('saved progress survived reload');
    const f = await enter(2);
    const click = async (label) => {
      await f
        .locator('[aria-label^="' + label + '"]')
        .first()
        .click();
      await page.waitForTimeout(220);
    };
    await click('Pause');
    await click('Resume');
    await click('Pause');
    await click('Restart');
    await click('Play');
    assert.equal(await f.evaluate(() => Eco.hearts()), 4);
    await f.evaluate(() => {
      S.moves = 0;
      lose();
    });
    await click('Get');
    assert.equal(await f.evaluate(() => S.moves), 5);
    await f.evaluate(() => {
      S.moves = 0;
      lose();
    });
    await click('Give up');
    await click('Try again');
    await click('Play');
    assert.equal(await f.evaluate(() => Eco.hearts()), 3);
    await f.evaluate(async () => {
      FAST = true;
      for (const i of [0, 1, 2, 3]) {
        const before = SAVE.boost[i];
        await useBooster(i);
        if (i === 1) {
          const [a, b] = findMove();
          await tapCell(a);
          await tapCell(b);
        } else if (i !== 3) await tapCell(findMove()[0]);
        if (SAVE.boost[i] !== before - 1) throw Error('booster ' + i);
        startLevel(1, { noIntro: true });
      }
      FAST = false;
      await useBooster(2);
    });
    await click('Buy 3');
    assert.equal(await f.evaluate(() => SAVE.boost[2]), 3);
    await click('Pause');
    await click('Quit');
    await back();
    assert.equal(await page.evaluate(() => Eco.hearts()), 2);
    console.log('pause, retry, lose, extra moves, boosters, quit');
    await page.evaluate(() => {
      const calls = [];
      window.webkit = { messageHandlers: { iap: { postMessage: (o) => calls.push(o) } } };
      GBBStore.buy('gbb.bones.1300');
      GBBStore.buy('gbb.bones.1300');
      GBBStore.restore();
      if (JSON.stringify(calls) !== JSON.stringify([{ buy: 'gbb.bones.1300' }, { restore: true }]))
        throw Error(JSON.stringify(calls));
    });
    await page.goto(base + 'index.html?old=1');
    await page.waitForSelector('iframe[src*="bovo11/index.html"]');
    await page.evaluate(() => window.__gbbGo('game_new.html?lv=2'));
    await page.waitForSelector('iframe[src*="game_new.html"]');
    const classic = page.frames().find((f) => f.url().includes('game_new.html'));
    await classic.waitForFunction(() => window.T?.S && T.findMove());
    assert(
      await classic.evaluate(async () => {
        const m = S.moves;
        FAST = true;
        await trySwap(...findMove());
        return !S.lv.v5 && S.moves === m - 1;
      }),
    );
    assert.deepEqual(errors, []);
    console.log('PASS stubbed bridge and classic smoke');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
