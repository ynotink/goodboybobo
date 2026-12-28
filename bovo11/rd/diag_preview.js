// Bounded phase samples. No continuous frame loop, DOM walks or interval writes.
(function () {
  let on = /[?&]diag=1/.test(location.search);
  try {
    on ||= localStorage.gbb_lifeprev === '1' || localStorage.zhf === '1';
  } catch {}
  if (!on || !window.GBBD) return;
  addEventListener('v5-render', ({ detail }) => {
    const { start, ...phases } = detail;
    GBBD.log('timing', JSON.stringify(phases));
  });
  // One observation per handoff. No polling, layout reads or forced decodes.
  // Track remaining in-viewport transfers separately from the main scene.
  addEventListener('v5-art', ({ detail: { sample, root, signal } }) => {
    if (!root || signal?.aborted) return;
    const controller = new AbortController();
    let observer, timer;
    function stop() {
      controller.abort();
      observer?.disconnect();
      clearTimeout(timer);
    }
    const opts = { once: true, signal: controller.signal };
    addEventListener('v5-leave', stop, opts);
    signal?.addEventListener('abort', stop, opts);
    const finish = (images) => {
      observer?.disconnect();
      const unique = new Map(images.map((i) => [i.src, i]));
      const pending = [...unique.values()].filter((i) => !i.complete);
      if (pending.length) {
        // IntersectionObserver already filtered these. Keep query strings,
        // profile URLs and cross-origin data out of the preview log.
        const names = pending.filter(i => i.src.startsWith(location.origin + '/'))
          .map(i => new URL(i.src).pathname.split('/').pop()).slice(0, 4);
        if (names.length) GBBD.log('late-assets', sample.key + ' ' + names.join(' '));
      }
      const report = () => {
        if (controller.signal.aborted) return;
        const failed = [...unique.values()].filter((i) => !i.naturalWidth).length;
        sample.viewportMs = Math.round(performance.now() - sample.start);
        GBBD.log(
          'viewport',
          sample.key + ' ' + sample.viewportMs + 'ms late=' + pending.length + ' missing=' + failed,
        );
        stop();
      };
      if (!pending.length) return report();
      let left = pending.length;
      const loaded = () => {
        if (--left === 0) requestAnimationFrame(() => requestAnimationFrame(report));
      };
      for (const i of pending) {
        i.addEventListener('load', loaded, opts);
        i.addEventListener('error', loaded, opts);
      }
    };
    const targets = [...root.querySelectorAll('img[src]')].filter((i) => !i.complete || !i.naturalWidth);
    if (!targets.length || !window.IntersectionObserver) return finish(targets);
    timer = setTimeout(() => {
      GBBD.log('viewport-timeout', sample.key);
      stop();
    }, 10000);
    observer = new IntersectionObserver((entries) => {
      if (!controller.signal.aborted) finish(entries.filter((e) => e.isIntersecting).map((e) => e.target));
    });
    for (const i of targets) observer.observe(i);
  });
  if (window.PerformanceObserver?.supportedEntryTypes?.includes('longtask')) {
    new PerformanceObserver((list) => {
      for (const item of list.getEntries())
        GBBD.log('longtask', Math.round(item.duration) + 'ms on ' + GBB_APP.cur);
    }).observe({ type: 'longtask' });
  }
})();
