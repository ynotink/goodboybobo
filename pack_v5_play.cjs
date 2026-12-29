// Run after changing the V5 campaign or art paths. No gameplay code is
// evaluated in the browser to select Map prefetch URLs.
const fs = require('node:fs'),
  vm = require('node:vm'),
  zlib = require('node:zlib');
const levels = JSON.parse(zlib.gunzipSync(fs.readFileSync('v5/campaign.bin')));
const board = fs.readFileSync('v5/board.js', 'utf8');
const asset = vm.runInNewContext(board.slice(0, board.indexOf('(function ()')) + '\nv5GoalAsset');
const urls = [];
const pieces = ['red_ball', 'blue_rope', 'green_tennis', 'gold_paw', 'purple_bone'];
const ids = levels.map((l) => {
  const files = new Set(['a/bg15/' + l.bg + '.webp']);
  for (const g of l.goals) files.add(asset('v5/' + g.img));
  for (const c of l.grid.join('')) if (pieces[c]) files.add(asset('v5/' + pieces[c]));
  if (l.regions?.length) {
    files.add(asset('v5/pilot_gate_count_badge'));
    files.add(asset('v5/padlock_locked'));
    files.add('a/v5/optb2/gate_glass_tile.png');
    files.add('a/v5/optb2/gate_rim_9slice.png');
  }
  if (/[SL]/.test(l.rows.join(''))) files.add(asset('v5/treat_blocker'));
  for (const [, , hp] of l.ice || [])
    files.add(asset(hp >= 2 ? 'v5/ice_overlay_intact' : 'v5/ice_overlay_cracked'));
  // Only the digits on this level's Ready card and HUD.
  const counts = l.goals.map((g) => g.n).join('');
  for (const digit of l.n + counts) files.add('bovo11/rd/game/lt/white_' + digit + '.webp');
  for (const digit of String(l.moves)) files.add('bovo11/rd/game/lt/navy_' + digit + '.webp');
  for (const digit of l.moves + counts) files.add('bovo11/rd/game/gb2/numbers/white_' + digit + '.webp?v=1');
  return [...files].map((file) => {
    if (!fs.existsSync(file.split('?')[0])) throw Error(file);
    if (!urls.includes(file)) urls.push(file);
    return urls.indexOf(file);
  });
});
const path = 'bovo11/rd/screens/map.html';
const source = fs.readFileSync(path, 'utf8');
fs.writeFileSync(
  path,
  source.replace(/^const playArt=.*;$/m, 'const playArt=' + JSON.stringify({ urls, levels: ids }) + ';'),
);

// Both Play buttons can paint the current chapter on release without
// parsing campaign data or decoding any images before an actual tap.
const chapters = levels.filter((l) => l.j === 0).map((l) => l.bg);
if (levels.some((l) => chapters[Math.floor((l.n - 1) / 10)] !== l.bg))
  throw Error('Backdrop varies within chapter');
const app = 'bovo11/rd/app_v5.js';
fs.writeFileSync(
  app,
  fs
    .readFileSync(app, 'utf8')
    .replace(/^const playScenes=.*;$/m, 'const playScenes=' + JSON.stringify(chapters) + ';'),
);
