const fs = require('node:fs'),
  assert = require('node:assert/strict');
const read = (name) => fs.readFileSync(__dirname + '/' + name, 'utf8');
const levels = JSON.parse(read('v5/levels.js').split('V5_LEVELS=')[1].trim().slice(0, -1));
const packed = require('node:zlib').gunzipSync(fs.readFileSync(__dirname + '/v5/campaign.bin'));
assert.deepEqual(JSON.parse(packed), levels);
const original = JSON.parse(read('campaign_v5.js').split('levels:')[1].split('],TOK,')[0] + ']');
assert.deepEqual(levels, original);
assert.equal(levels.length, 500);
for (const [i, l] of levels.entries()) {
  assert.equal(l.n, i + 1);
  assert(l.v5 && l.moves > 0 && l.goals.length && l.goals.length <= 3);
  for (const rows of [l.rows, l.grid]) assert(rows.length === 8 && rows.every((r) => r.length === 8), l.n);
  for (const g of l.goals) {
    assert(g.n > 0 && fs.existsSync(__dirname + '/a/v5/' + g.img + '.webp'), l.n + ' ' + g.img);
  }
  assert(fs.existsSync(__dirname + '/a/bg15/' + l.bg + '.webp'), l.n);
}
const html = read('game_v5.html');
const scripts = Array.from(html.matchAll(/<script[^>]*src="([^"?]+)/g), (m) => m[1]);
assert.equal(new Set(scripts).size, scripts.length);
for (const s of scripts)
  assert(
    /^(v5\/|a\/v5\/|motion\/gbb-motion|bovo11\/rd\/glyphfb|bovo11\/v2\/text|v5prog|economy|tap_haptic|audio)/.test(
      s,
    ),
    s,
  );
const code = scripts
  .filter((s) => s.startsWith('v5/'))
  .map(read)
  .join('\n');
for (const name of ['startLevel', 'lose', 'drawMoves', 'showIntro', 'gpBuy', 'win', 'g2results']) {
  assert.equal(
    [...code.matchAll(new RegExp('function ' + name + '\\(|window\\.' + name + '\\s*=', 'g'))].length,
    1,
    name,
  );
}
assert(!/setInterval\(/.test(read('v5/board.js')));
assert(!/victory_backyard|victory-grip|victory-motion/.test(code));
console.log(
  'PASS all 500 campaign records identical, goals, grids, backgrounds, independent imports and single owners',
);
assert.equal(
  read('v5/economy.js').split('// Wake only')[0],
  read('economy.js').split('// keep every counter')[0],
);
for (const key of ['map', 'settings', 'toys', 'shop', 'friends', 'home']) {
  const screen = read('bovo11/rd/screens/' + key + '.html');
  assert.equal(screen.match(/GBBars.init\(/g)?.length, 1);
  assert(!/setInterval\(hud|const kill=|preload\(idx/.test(screen));
}

const runtime = read('bovo11/rd/app_v5.js');
const entry = read('bovo11/rd/app_v5.html');
const version = runtime.match(/const version\s*=\s*'([^']+)'/)[1];
assert(read('index.html').includes('app_v5.html?b=' + version));
for (const name of ['app_v5.js', 'diag_preview.js', 'v5/audio.js', 'v5/economy.js']) {
  assert(entry.includes(name + '?v=' + version), name);
}
for (const name of scripts.filter((s) => s.startsWith('v5/'))) {
  assert(html.includes(name + '?v=' + version), name);
}
assert(!/function pictures\(|lastGo|UNEXPECTED RELOAD/.test(runtime));
const gate = runtime.slice(
  runtime.indexOf('async function visible('),
  runtime.indexOf('/* ---------- the level'),
);
assert(gate.includes('anchors[key]') && !/getBoundingClientRect|querySelectorAll\(['"]img/.test(gate));
assert(runtime.includes('v5-art') && runtime.includes('suspend()'));
const diagnostics = read('bovo11/rd/diag_preview.js');
assert(!/setInterval|getBoundingClientRect|\.decode\(/.test(diagnostics));
assert(diagnostics.includes('observer?.disconnect()'));
console.log('PASS versioned V5 entry, no global image decode gate or diagnostic polling');

// Every chapter must resolve to its own packaged island and sky.
const mapSource = read('bovo11/rd/screens/map.html');
const islands = [...mapSource.matchAll(/phone2\/map3\/plateaus50\/\d+r?\.webp/g)].map((m) => m[0]);
assert.equal(new Set(islands).size, 50);
for (const path of islands) assert(fs.existsSync(__dirname + '/bovo11/rd/' + path), path);
for (const name of ['Day', 'Rain', 'Snow', 'Fall', 'Night', 'Sunset_Final', 'Dawn_Final']) {
  assert(fs.existsSync(__dirname + '/bovo11/rd/phone2/map3/bglocked/Map_' + name + '_Locked.webp'), name);
}
const entryPoint = read('index.html');
assert(entryPoint.indexOf('app_v5.html?b=' + version) < entryPoint.indexOf('window.GBBD='));
assert(
  !/createElement\(['"]iframe/.test(
    runtime.slice(runtime.indexOf('async function cacheMenus'), runtime.indexOf('async function fetchSrc')),
  ),
);
console.log('PASS packed campaign parity, 50 island paths, seven skies, early preview redirect');
