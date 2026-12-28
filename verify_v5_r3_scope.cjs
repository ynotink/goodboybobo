const { chromium } = require('playwright');
const assert = require('node:assert/strict');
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
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto((process.env.BASE || 'http://127.0.0.1:3000/') + 'bovo11/rd/app_v5.html');
    const ready = (k) =>
      page.waitForFunction(
        (k) =>
          window.GBB_APP?.cur === k &&
          !GBB_APP.pending &&
          !GBB_APP.S[k].root.querySelector('.panel-cover') &&
          !document.querySelector('#v5load'),
        k,
      );
    await ready('home');
    await page.evaluate(() => {
      const fixed = (o, k, value) =>
        Object.defineProperty(o, k, { value, configurable: false, writable: false });
      const counters = (window.probe = { cloud: 0, motion: 0, events: 0, sign: 0 });
      const cloud = Object.freeze({
        available: true,
        state() {
          return { signedIn: false };
        },
        on(f) {
          counters.cloud++;
          f();
          return () => counters.cloud--;
        },
        signIn(provider) {
          if (provider === 'apple') counters.sign++;
        },
      });
      fixed(window, 'GBB_CLOUD', cloud);
      fixed(
        window,
        'GBBMotion',
        Object.freeze({
          ...GBBMotion,
          bindButton(el) {
            if (!el.classList.contains('gbody')) return;
            counters.motion++;
            return () => counters.motion--;
          },
        }),
      );
      fixed(document, 'querySelector', document.querySelector);
      fixed(window, 'getComputedStyle', getComputedStyle);
    });
    const tap = (label) =>
      page
        .locator('[aria-label="' + label + '"]')
        .first()
        .tap({ timeout: 4000 });
    for (let i = 0; i < 3; i++) {
      await tap('Settings');
      await ready('settings');
      await page.evaluate(() => {
        const { w, d } = GBB_APP.S.settings.ctx;
        if (
          w.parent !== w ||
          w.document !== d ||
          d.querySelector('#stg') !== GBB_APP.S.settings.root.querySelector('#stg')
        )
          throw Error('unscoped lookup');
        w.getComputedStyle(d.body);
        w.GBBMotion.bindButton(d.body);
        w.addEventListener('scope-probe', () => probe.events++);
        d.addEventListener('scope-probe', () => probe.events++);
      });
      for (const name of ['Music', 'Vibration', 'Sound Effects', 'Notifications']) {
        const button = page.getByRole('switch', { name, exact: true });
        const checked = await button.getAttribute('aria-checked');
        await button.tap();
        assert.notEqual(await button.getAttribute('aria-checked'), checked);
        await button.tap();
        assert.equal(await button.getAttribute('aria-checked'), checked);
      }
      await tap('Connect');
      await tap('Language, English');
      assert.equal(await page.evaluate(() => probe.cloud), 1);
      await tap('Close settings');
      await ready('home');
      const data = await page.evaluate(() => {
        dispatchEvent(new Event('scope-probe'));
        document.dispatchEvent(new Event('scope-probe'));
        return probe;
      });
      assert.deepEqual(data, { events: 0, motion: 0, cloud: 0, sign: i + 1 });
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(
      await page.evaluate(() =>
        GBBD.get().filter((x) => ['js-error', 'promise', 'route-error'].includes(x[1])),
      ),
      [],
    );
    console.log('PASS frozen host and services, Settings toggles, stubbed Connect and event disposal');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
