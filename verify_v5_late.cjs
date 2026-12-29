// Hold two actual Level 46 board assets through Ready. No production data.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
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
    await p.addInitScript(() => {
      if (self === top) {
        localStorage.gbb_lifeprev = '1';
        Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
      }
    });
    let release;
    const wait = new Promise((ok) => (release = ok));
    let held = 0;
    const pattern = /\/(pilot_gate_count_badge|ice_overlay_intact)\.webp/;
    await p.route(pattern, async (route) => {
      held++;
      await wait;
      await route.continue();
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
    const play = () =>
      p.evaluate(() => {
        GBB_APP.go('game_v5.html?lv=46');
      });
    await ready('home');
    await play();
    await p.waitForFunction(() => GBB_APP.G.ready);
    await p.waitForTimeout(900);
    const state = await p.evaluate(() => {
      const f = GBB_APP.G.f;
      return {
        active: GBB_APP.cur,
        hidden: f.classList.contains('hid'),
        shell:
          f.inert &&
          f.contentDocument.querySelector('#pcs img') &&
          f.contentWindow.getComputedStyle(f.contentDocument.querySelector('#g3pop')).visibility === 'hidden',
        missing: [
          ...new Set(
            [...f.contentDocument.images].filter((i) => !i.complete).map((i) => i.src.split('/').pop()),
          ),
        ],
      };
    });
    console.log(state);
    assert.equal(held, 2);
    if (!process.env.BASELINE) {
      assert.equal(state.active, 'home');
      assert(!state.hidden && state.shell);
    }
    release();
    await ready('game');
    const row = await p.evaluate(
      () =>
        GBBD.get()
          .filter((r) => r[1] === 'viewport')
          .at(-1)[2],
    );
    console.log(row);
    if (process.env.BASELINE) return;
    assert.match(row, /late=0 missing=0/);
    assert.equal(await p.frames()[1].evaluate(() => T.S.lv.n), 46);
    await p.evaluate(() => {
      GBB_APP.go('index.html');
    });
    await ready('home');
    await p.unroute(pattern);
    await p.route('**/pilot_gate_count_badge.webp*', (r) => r.abort(), { times: 1 });
    await play();
    await p.waitForFunction(
      () => GBB_APP.cur === 'home' && !GBB_APP.pending && document.querySelector('.notice'),
    );
    assert.equal(p.frames().length, 1);
    await play();
    await ready('game');
    assert.equal(await p.frames()[1].evaluate(() => T.S.lv.n), 46);
    assert.deepEqual(errors, []);
    console.log('PASS failed board returned to Home, successful level 46 retry');
  } finally {
    await b.close();
  }
})();
