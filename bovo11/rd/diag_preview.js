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
  if (window.PerformanceObserver?.supportedEntryTypes?.includes('longtask')) {
    new PerformanceObserver((list) => {
      for (const item of list.getEntries())
        GBBD.log('longtask', Math.round(item.duration) + 'ms on ' + GBB_APP.cur);
    }).observe({ type: 'longtask' });
  }
})();
