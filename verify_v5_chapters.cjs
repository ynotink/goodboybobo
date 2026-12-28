const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const src = require('fs').readFileSync('bovo11/rd/screens/map.html', 'utf8');
const chapters = JSON.parse(src.match(/const M=(.+);/)[1]).dest;
const skies = JSON.parse(src.match(/const SCHED=(.+);/)[1]);
(async () => {
  const b = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 440, height: 956 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 3,
    });
    p.setDefaultTimeout(7000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(() => {
      localStorage.gbb_lifeprev = '1';
      localStorage.gbb_play = JSON.stringify({ stars: { 36: 3 } });
      Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
    });
    await p.goto((process.env.BASE || 'http://127.0.0.1:3000/') + 'bovo11/rd/app_v5.html?start=map.html');
    const ready = async (n) => {
      await p.waitForFunction((n) => {
        const s = window.GBB_APP?.S.map?.root?.querySelector('#stg');
        return (
          s?.dataset.chapter == n &&
          s.getAttribute('aria-busy') === 'false' &&
          !document.querySelector('#v5load')
        );
      }, n);
      const a = await p.evaluate(() => {
        const r = GBB_APP.S.map.root;
        const i = r.querySelector('#plat img');
        return [
          i.alt,
          i.naturalWidth,
          r.querySelector('canvas[aria-label]').getAttribute('aria-label'),
          r.querySelector('#stg').dataset.weather,
          r.querySelector('.slot').getAttribute('aria-label'),
          r.querySelector('#stg button:last-of-type').getAttribute('aria-label'),
        ];
      });
      const d = chapters[n - 1],
        lvl = n === 4 ? 38 : d.first;
      assert(a[1] > 0);
      assert.deepEqual(
        [a[0], ...a.slice(2)],
        [
          d.name,
          d.name,
          skies[d.first] || 'Day',
          'Level ' + lvl,
          (n < 4 ? 'Replay level ' : n === 4 ? 'Play level ' : 'Locked: reach level ') + lvl,
        ],
      );
    };
    await ready(4);
    const next = p.getByLabel('Next destination'),
      prev = p.getByLabel('Previous destination');
    let unblock;
    const hold = new Promise((ok) => (unblock = ok));
    await p.route(
      '**/plateaus50/05.webp*',
      async (route) => {
        await hold;
        await route.continue().catch(() => {});
      },
      { times: 1 },
    );
    await next.tap();
    assert(await p.getByLabel('Play level 38').isDisabled());
    await p.evaluate(() => GBB_APP.S.map.root.querySelector('button[aria-label="Play level 38"]').click());
    assert.equal(p.frames().length, 1);
    await next.tap();
    await ready(6);
    unblock();
    await p.route('**/plateaus50/07.webp*', (r) => r.abort(), { times: 1 });
    await next.tap();
    await p.waitForFunction(() => GBBD.get().some((x) => x[1] === 'chapter' && x[2].includes('failed')));
    await ready(6);
    await p.evaluate(() => {
      const b = GBB_APP.S.map.root.querySelectorAll('#stg button');
      for (const n of [2, 2, 2, 1, 1]) b[n].click();
    });
    await ready(7);
    for (let i = 6; i >= 1; i--) {
      await prev.tap();
      await ready(i);
    }
    await prev.tap();
    await ready(1);
    for (let i = 2; i <= 50; i++) {
      await next.tap();
      await ready(i);
    }
    await next.tap();
    await ready(50);
    const stats = await p.evaluate(() =>
      GBBD.get()
        .filter((x) => x[1] === 'chapter')
        .map((x) => JSON.parse(x[2]))
        .filter((x) => x.status === 'paint'),
    );
    console.log(
      'PASS 50 chapters, +/- bounds, reversal, failure, slow superseded Play',
      stats.length,
      stats.at(-1),
    );
    assert(stats.length >= 48);
    let release;
    const blocked = new Promise((ok) => (release = ok));
    await p.route(
      '**/plateaus50/49.webp*',
      async (r) => {
        await blocked;
        await r.continue().catch(() => {});
      },
      { times: 1 },
    );
    await prev.tap();
    await p.getByLabel('Back to Home').tap();
    release();
    await p.waitForFunction(() => GBB_APP.cur === 'home');
    await p.getByLabel('Map', { exact: true }).tap();
    await ready(4);
    assert.deepEqual(errors, []);
    console.log('PASS exit during request and fresh re-entry');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
