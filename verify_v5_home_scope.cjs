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
    const legacy = !!process.env.LEGACY,
      errors = [];
    p.on('pageerror', (e) => errors.push(e.stack));
    await p.addInitScript((legacy) => {
      localStorage.gbb_lifeprev = '1';
      window.samples = [];
      // Observe violations even in code with try/catch. Do not change the result.
      const proxy = Proxy;
      window.Proxy = new proxy(proxy, {
        construct(ctor, [target, handler]) {
          if (handler.get) {
            const get = handler.get;
            handler.get = function (t, k, receiver) {
              const v = get.call(this, t, k, receiver),
                d = Object.getOwnPropertyDescriptor(t, k);
              if (d && !d.configurable && d.writable === false && v !== d.value)
                samples.push([String(k), new Error().stack.split('\n')[2]]);
              return v;
            };
          }
          return new ctor(target, handler);
        },
      });
      if (legacy)
        window.Function = new proxy(Function, {
          construct(t, args) {
            const code = args.at(-1);
            if (args[0] === 'document')
              args[args.length - 1] +=
                '\n//# sourceURL=v5-' +
                (code.includes('dgBtn') ? 'daily' : code.includes('hanim') ? 'home' : 'bars') +
                '.js';
            return new t(...args);
          },
        });
    }, legacy);
    await p.goto((process.env.BASE || 'http://127.0.0.1:3000/') + 'index.html?v5=1');
    const home = () => p.waitForFunction(() => window.GBB_APP?.cur === 'home' && GBB_APP.S.home.active);
    await home();
    console.log(
      'motion',
      await p.evaluate(() =>
        Object.fromEntries(
          ['ambient', 'bindButton', 'bounce', 'shine', 'nudge'].map((k) => {
            const d = Object.getOwnPropertyDescriptor(GBBMotion, k);
            return [k, [d.writable, d.configurable]];
          }),
        ),
      ),
    );
    for (let i = 0; i < 2; i++) {
      await p.waitForTimeout(10000);
      if (!legacy) {
        assert(
          await p.evaluate(() => {
            const { w, d } = GBB_APP.S.home.ctx;
            return (
              w.self === w &&
              w.parent === w &&
              w.top === w &&
              w.window === w &&
              w.location === location &&
              d.location === location &&
              w.document === d &&
              d.defaultView === w &&
              w.GBDaily.state() &&
              w.GBBars.geo().W > 0
            );
          }),
        );
      }
      await p.locator('#dgBtn').tap();
      if (i === 0 || legacy) await p.locator('#dgClose').tap();
      else {
        const before = await p.evaluate(() => Eco.bones());
        await p.locator('#dgClaim').tap();
        await p.locator('#dgOv').waitFor({ state: 'detached' });
        assert.equal(await p.evaluate(() => Eco.bones()), before + 20);
      }
      await p.getByLabel('Settings', { exact: true }).tap();
      await p.getByLabel('Close settings').tap();
      await home();
    }
    const samples = await p.evaluate(() => window.samples);
    console.log(samples, errors);
    if (legacy) {
      assert(samples.some(([k, stack]) => k === 'dim' && stack.includes('v5-daily.js:80:')));
      assert.equal(errors.filter((e) => e.includes('v5-daily.js:80:')).length, 2);
      return;
    }
    assert.deepEqual(samples, []);
    assert.deepEqual(errors, []);
    if (process.env.BASELINE) return;
    // Inject errors into an isolated response only, to check callback and
    // unhandled-rejection attribution even after the script has returned.
    await p.route('**/screens/home.html*', async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        '</script></body>',
        `
 setTimeout(()=>{throw Error('callback probe')},0);
 setTimeout(()=>{Promise.reject(Error('async probe'))},0);
 </script></body>`,
      );
      await route.fulfill({ response, body });
    });
    await p.reload();
    await home();
    await p.waitForFunction(() => GBBD.get().filter((r) => r[2].includes('probe')).length >= 2);
    const probes = await p.evaluate(() =>
      GBBD.get()
        .filter((r) => r[2].includes('probe'))
        .map((r) => r.slice(1)),
    );
    assert(probes.every(([, s]) => /v5-ios-r4-home.html.js:\d+:\d+/.test(s)));
    assert.deepEqual(probes.map(([k]) => k).sort(), ['js-error', 'promise']);
    console.log(probes);
  } finally {
    await b.close();
  }
})();
