const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 440, height: 956 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 3,
    });
    const errors = [],
      requests = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      if (/\/(ui_tap|moonstone|happy_strum|tap|soft_rubber)\.(mp3|wav)/.test(r.url()))
        requests.push(r.url().split('/').pop());
    });
    await page.addInitScript(() => {
      window.__v5log = [];
      window.takes = [];
      const proto = AudioBufferSourceNode.prototype,
        start = proto.start;
      proto.start = function (...args) {
        if (this.buffer && Math.abs(this.buffer.duration - 0.215) < 0.0001) {
          const sr = this.buffer.sampleRate,
            data = this.buffer.getChannelData(0);
          const peak = (lo, hi) =>
            Math.max(...data.slice(Math.round(lo * sr), Math.round(hi * sr)).map(Math.abs));
          takes.push([peak(0, 0.05), peak(0.06, 0.087), peak(0.089, 0.15)]);
        }
        return start.apply(this, args);
      };
    });
    await page.goto((process.env.BASE || 'http://127.0.0.1:3000/') + 'index.html?v5=1');
    const ready = (k) =>
      page.waitForFunction(
        (k) =>
          window.GBB_APP?.cur === k && !GBB_APP.pending && !GBB_APP.S[k]?.root.querySelector('.panel-cover'),
        k,
      );
    const cues = () =>
      page.evaluate(() =>
        __v5log
          .map((a) => a[1])
          .filter((n) => ['moonstone', 'happy_strum', 'ui_tap', 'soft_rubber'].includes(n)),
      );
    const check = async (fn, cue) => {
      await page.waitForTimeout(120);
      const before = (await cues()).length;
      await fn();
      await page.waitForTimeout(110);
      assert.deepEqual((await cues()).slice(before), cue ? [cue] : []);
    };
    const button = (name) => page.getByRole('button', { name, exact: true });
    await ready('home');
    await check(() => button('Settings').tap(), 'soft_rubber');
    await ready('settings');
    await check(() => button('Close settings').tap(), 'soft_rubber');
    await ready('home');
    const homePlay = page.locator('button[data-a=play]');
    await check(async () => {
      const box = await homePlay.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(5, 5);
      await page.mouse.up();
      await ready('home');
    }, null);
    await check(() => homePlay.tap(), 'soft_rubber');
    await ready('game');
    const game = page.frames()[1];
    await check(() => game.locator('[aria-label=Play]').tap(), 'soft_rubber');
    await game.waitForFunction(() => !document.querySelector('#g3pop.on'));
    await check(() => game.locator('.pz').tap(), 'soft_rubber');
    await page.evaluate(() => GBB_APP.go('map.html'));
    await ready('map');
    await check(() => page.locator('button[data-play-level]').press('Enter'), 'soft_rubber');
    await ready('game');
    await page.evaluate(() => GBB_APP.go('index.html'));
    await ready('home');
    await check(
      () =>
        page.evaluate(() => {
          localStorage.gbb_play = JSON.stringify({ sound: 0 });
          BA.play('tap');
        }),
      null,
    );
    const takes = await page.evaluate(() => window.takes);
    console.log(requests, await cues(), takes);
    assert.equal(takes.length, 6);
    assert(takes.every(([press, gap, pop]) => press > 0.2 && gap < 0.12 && pop > 0.4));
    assert.deepEqual(requests, ['soft_rubber.wav?v=1']);
    assert.deepEqual(errors, []);
    console.log('PASS Soft Rubber press and pop, one cue per action, cancelled Play, mute and navigation');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
