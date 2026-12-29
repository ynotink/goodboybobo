// BASELINE=1 checks R4. MEMORY=1 repeats six unthrottled Map/Play cycles
// and samples Linux Chromium renderer RSS (KiB) separately from JS heap.
const fs = require('node:fs'),
  measure = process.env.MEMORY === '1';
const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const base = process.env.BASE || 'http://127.0.0.1:3000/',
  baseline = !!process.env.BASELINE;
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 440, height: 956 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
    const c = await p.context().newCDPSession(p),
      errors = [];
    p.on('pageerror', (e) => {
      console.error(e);
      errors.push(e.message);
    });
    await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 62, bottom: 34 } });
    const bc = await browser.newBrowserCDPSession();
    await c.send('Network.enable');
    await c.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: measure ? 0 : 40,
      downloadThroughput: measure ? -1 : 1500000,
      uploadThroughput: measure ? -1 : 500000,
    });
    await c.send('Emulation.setCPUThrottlingRate', { rate: measure ? 1 : 4 });
    await p.addInitScript(() => {
      if (self !== top) return;
      localStorage.gbb_lifeprev = '1';
      localStorage.gbb_play = JSON.stringify({ stars: { 44: 2 } });
      performance.setResourceTimingBufferSize(5000);
      window.games = 0;
      new MutationObserver((ms) => {
        for (const m of ms) for (const n of m.addedNodes) if (n.tagName === 'IFRAME') games++;
      }).observe(document, { childList: true, subtree: true });
    });
    const ready = (k) =>
      p.waitForFunction(
        (k) =>
          window.GBB_APP?.cur === k &&
          !GBB_APP.pending &&
          !GBB_APP.S[k]?.root.querySelector('.panel-cover') &&
          GBB_APP.timings.at(-1)?.key === k,
        k,
      );
    const nav = async (k) => {
      await p.evaluate((k) => GBB_APP.go(k === 'home' ? 'index.html' : 'map.html'), k);
      await ready(k);
    };
    const button = () => p.getByRole('button', { name: 'Play level 46' });
    const point = async () => {
      const r = await button().boundingBox();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    };
    const touch = (type, pt) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [pt] : [] });
    await p.goto(base + 'index.html?v5=1');
    await ready('home');
    await nav('map');
    const geo = await p.evaluate(() => {
      const r = GBB_APP.S.map.root,
        box = (q) => {
          const { left, top, right, bottom } = r.querySelector(q).getBoundingClientRect();
          return [left, top, right, bottom].map((n) => Math.round(n) || 0);
        };
      return [box('img[src*="bglocked"]'), box('[aria-label="Play level 46"]'), box('#gbTop')];
    });
    console.log({ geo });
    if (!baseline) {
      assert.deepEqual(geo[0], [0, 0, 440, 956]);
      assert.deepEqual(geo[1], [75, 819, 365, 914]);
      assert.equal(geo[2][1], 64);
    }
    await p.waitForTimeout(1800);
    const warm = await p.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .filter((r) => r.initiatorType === 'fetch' && /webp|\.png/.test(r.name))
        .map((r) => r.name.split('/').pop()),
    );
    console.log('prefetch', warm);
    if (!baseline)
      for (const name of [
        '01_Ready.webp?v=7',
        'Grammys_House_Terracotta.webp',
        'sandwich_ready.webp',
        'milk_jug_ready.webp',
        'arch_backyard.webp',
        'moves_panel_bolt_free.webp',
      ])
        assert(warm.includes(name), name);
    assert.equal(await p.evaluate(() => games), 0);
    assert.equal(p.frames().length, 1);
    let peak = 0;
    async function memory(label) {
      let kb = 0;
      for (const { type, id } of (await bc.send('SystemInfo.getProcessInfo')).processInfo) {
        if (type === 'renderer')
          try {
            kb += +fs.readFileSync('/proc/' + id + '/status', 'utf8').match(/VmRSS:\s*(\d+)/)[1];
          } catch {}
      }
      peak = Math.max(peak, kb);
      if (label) {
        await c.send('HeapProfiler.collectGarbage');
        const stats = await c.send('Memory.getDOMCounters'),
          heap = await c.send('Runtime.getHeapUsage');
        console.log(
          label,
          kb,
          peak,
          stats.nodes,
          stats.jsEventListeners,
          stats.documents,
          heap.usedSize,
          heap.backingStorageSize,
        );
      }
    }

    for (let i = 0; i < (measure ? 6 : 3); i++) {
      if (i) await nav('map');
      if (measure) {
        await p.waitForTimeout(600);
        await memory('map' + i);
      }
      const count = await p.evaluate(() => games);
      await touch('touchStart', await point());
      await p.waitForTimeout(80);
      await touch('touchEnd');
      await ready('game');
      assert.equal(await p.evaluate(() => games), count + 1);
      const row = await p.evaluate(async () => {
        const f = GBB_APP.G.f,
          w = f.contentWindow,
          s = GBB_APP.timings.at(-1);
        await Promise.all(
          [...f.contentDocument.images]
            .filter((i) => i.getClientRects().length)
            .map((i) => i.decode().catch(() => {})),
        );
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const el = f.contentDocument.querySelector('[aria-label=Play]'),
          rect = el.getBoundingClientRect();
        return {
          lv: w.T.S.lv.n,
          feedback: s.feedback,
          route: s.route,
          release: s.release,
          backdropFrame: s.backdropFrame,
          shell: s.shellPaint || s.paint,
          art: s.artReady,
          complete: Math.round(performance.now() - s.start),
          hit: el.contains(
            f.contentDocument.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2),
          ),
          imageBytes: w.performance
            .getEntriesByType('resource')
            .filter((r) => /webp|\.png/.test(r.name))
            .reduce((n, r) => n + r.transferSize, 0),
        };
      });
      console.log(JSON.stringify(row));
      if (measure) await memory('game' + i);
      assert(row.lv === 46 && row.hit);
    }
    if (measure) {
      await nav('map');
      await p.waitForTimeout(2500);
      await memory('return');
      assert.deepEqual(await p.evaluate(() => Object.keys(GBB_APP.S)), ['map']);
      assert.equal(p.frames().length, 1);
    } else if (!baseline) {
      await c.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      for (const k of ['map', 'home']) {
        await nav(k);
        const save = await p.evaluate(() => localStorage.gbb_play);
        for (const abandon of ['cancel', 'drag']) {
          const at = await point();
          await touch('touchStart', at);
          await p.waitForFunction(
            () =>
              GBB_APP.G.f?.contentDocument?.readyState === 'complete' &&
              GBB_APP.G.f.contentWindow.campaignMs != null,
          );
          assert(await p.evaluate(() => GBB_APP.pending === 'game' && !GBB_APP.G.f.contentWindow.T));
          if (abandon === 'drag') {
            await touch('touchMove', { x: at.x, y: at.y - 180 });
            await touch('touchEnd');
          } else await touch('touchCancel');
          await ready(k);
          assert.equal(await p.evaluate(() => localStorage.gbb_play), save);
          assert.equal(p.frames().length, 1);
        }
        await button().press('Enter');
        await ready('game');
        assert.equal(await p.frames()[1].evaluate(() => T.S.lv.n), 46);
      }
      await nav('map');
      let release;
      const hold = new Promise((r) => (release = r));
      await p.route('**/v5/engine.js*', async (r) => {
        await hold;
        await r.continue();
      });
      await button().tap();
      await p.waitForFunction(() => document.body.style.getPropertyValue('--play-scene'));
      await p.waitForTimeout(450);
      const state = await p.evaluate(() => {
        const f = GBB_APP.G.f;
        return {
          visibility: getComputedStyle(document.body, '::before').visibility,
          background: getComputedStyle(document.body, '::before').backgroundImage,
          started: !!f.contentWindow.T,
        };
      });
      if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/early.png', scale: 'css' });
      release();
      assert.equal(state.visibility, 'visible');
      assert.match(state.background, /Grammys_House/);
      assert(!state.started);
      await ready('game');
      console.log('PASS held engine, cancelled gestures, keyboard Play and single frame');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
