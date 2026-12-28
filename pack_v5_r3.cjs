// Derive delivery copies from approved sources. Layout stays in original design coordinates.
const sharp = require('sharp'),
  fs = require('node:fs'),
  path = require('node:path');
process.chdir('bovo11/rd');
async function pack(file, edit = (x) => x, quality = 94, out = file) {
  const dest = 'phone3/' + out;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const info = await edit(sharp(file))
    .webp({ quality, alphaQuality: 100, smartSubsample: true, effort: 6 })
    .toFile(dest);
  console.log(out, info.width, info.height, info.size);
}
(async () => {
  const M = JSON.parse(fs.readFileSync('screens/settings.html', 'utf8').match(/const M=(.+);/)[1]);
  for (const t of Object.values(M.toggleStates)) {
    const [left, top, width, height] = t.srcRect;
    await pack(t.src.replace('phone3/', ''), (s) => s.extract({ left, top, width, height }).resize(240));
  }
  for (const name of ['header_blank', 'header_nobar', 'panels_blank', 'platform'])
    await pack('set3/scene/' + name + '.webp');
  await pack('set3/scene/settings_floor_extension.webp', (s) =>
    s.extract({ left: 0, top: 0, width: 1290, height: 240 }),
  );
  await pack('bars/tab_none.webp');
  await pack('bars/top_bar.webp');
  await pack('v3/Home_01_Background.webp', (s) => s, 88);
  // Poster and matching video cover y=-8 through 2843 on the design canvas.
  await pack(
    'v3/Home_01_Background.webp',
    (s) => s.extract({ left: 0, top: 2820, width: 1414, height: 252 }),
    94,
    'v3/Home_01_Base.webp',
  );
  await pack('map3/controls/Play.webp');
  for (const name of ['rain_boot_ready', 'rain_umbrella_ready'])
    await pack(
      '../../a/v5/' + name + '.webp',
      (s) => s.resize({ width: 320, withoutEnlargement: true }),
      95,
      'game/' + name + '.webp',
    );
})();
