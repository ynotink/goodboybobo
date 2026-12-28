// Keep the same array identity for the engine and board. Both start only
// after all 500 records have arrived, including on older WKWebViews.
const V5_LEVELS = [];
const campaignReady = (async () => {
  const version = new URL(document.currentScript.src).search;
  if (typeof DecompressionStream === 'function') {
    try {
      const response = await fetch('v5/campaign.bin' + version);
      if (!response.ok) throw Error('Campaign HTTP ' + response.status);
      const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
      const levels = await new Response(stream).json();
      if (levels.length !== 500) throw Error('Incomplete campaign');
      V5_LEVELS.push(...levels);
      return;
    } catch {
      // A missing packaged response or unavailable codec uses the original data.
    }
  }
  const source = await fetch('v5/levels.js' + version);
  if (!source.ok) throw Error('Campaign HTTP ' + source.status);
  const json = (await source.text()).split('V5_LEVELS=')[1].trim().slice(0, -1);
  const levels = JSON.parse(json);
  if (levels.length !== 500) throw Error('Incomplete campaign');
  V5_LEVELS.push(...levels);
})().catch((error) => error);

// Only the requested level. Start its backdrop as soon as data is available,
// overlapping the remaining deferred scripts instead of waiting for layout.
campaignReady.then((error) => {
  if (error) return;
  const lv = Math.trunc(Number(new URLSearchParams(location.search).get('lv')) || 1);
  const bg = V5_LEVELS[Math.max(0, Math.min(499, lv - 1))].bg;
  if (!bg) return;
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = 'a/bg15/' + bg + '.webp';
  document.head.appendChild(link);
});
