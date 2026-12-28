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
