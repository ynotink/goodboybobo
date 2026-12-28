// Run from repository root with Node and sharp. V5-only delivery copies.
// Source artwork, art coordinates, aspect ratios, animation and fonts stay in place.
const sharp = require('sharp'),
  fs = require('node:fs'),
  path = require('node:path');
const rd = 'bovo11/rd/',
  out = rd + 'phone2/';
async function pack(name, width, source = rd + name) {
  const dest = out + name;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  let img = sharp(source);
  if (width) img = img.resize({ width, withoutEnlargement: true });
  await img.webp({ quality: 94, alphaQuality: 100, smartSubsample: true, effort: 5 }).toFile(dest);
}
async function build() {
  const json = fs.readFileSync('v5/levels.js', 'utf8').split('V5_LEVELS=')[1].trim().slice(0, -1);
  if (JSON.parse(json).length !== 500) throw Error('Incomplete campaign');
  fs.writeFileSync('v5/campaign.bin', require('node:zlib').gzipSync(json, { level: 9 }));
  for (const name of [
    'moves_panel_bolt_free',
    'booster_base_adaptive',
    'booster_symbol_bomb',
    'booster_symbol_paw_tap',
    'booster_symbol_free_swap',
    'booster_symbol_shuffle',
    'booster_count_badge',
  ]) {
    await pack('game/' + name + '.webp', 380, 'a/v5/' + name + '.webp');
  }
  for (let i = 0; i < 10; i++) await pack('map3/numbers/white_' + i + '.webp', 130);
  for (let i = 1; i <= 4; i++)
    for (const suffix of ['send', 'labels_sample'])
      await pack('fr3/controls/row_' + i + '_' + suffix + '.webp');
  await pack('shop3/controls/jewel_green_blank.webp');
  await pack('shop3/more/More_Offers_Header.webp');

  for (const name of [
    'v3/Home_01_Background.webp',
    'v3/Home_02_Logo_trim.webp',
    'fr3/scene/header_blank.webp',
    'fr3/scene/approved_sample_frames.webp',
    'fr3/scene/floor.webp',
    'toy3/scene/upper_blank.webp',
    'toy3/scene/display_blank.webp',
    'toy3/scene/platform.webp',
    'shop3/scene/top_blank.webp',
    'shop3/scene/counter_blank.webp',
    'shop3/scene/gift_approved.webp',
    'shop3/more/More_Offers_Background.webp',
    'shop3/more/More_Offers_Row_Blank.webp',
    'pop3/01_Ready.webp',
  ])
    await pack(name);
  for (const name of ['gift', 'sack', 'chest', 'pile'])
    for (const state of ['selected', 'normal'])
      await pack('shop3/controls/' + name + '_' + state + '.webp', 420);
  for (const name of fs.readdirSync(rd + 'toy3/toys'))
    if (name.endsWith('.webp')) await pack('toy3/toys/' + name, 640);
  for (const name of ['Day', 'Rain', 'Snow', 'Fall', 'Night', 'Dawn_Final', 'Sunset_Final'])
    await pack('map3/bglocked/Map_' + name + '_Locked.webp');
  for (const name of ['home', 'friends', 'toyBox', 'shop']) await pack('bars/tab_' + name + '.webp');
  await pack('game/arch_backyard.webp', null, 'a/v5/arch_backyard.webp');
  await pack('game/mud_patch_covered.webp', 384, 'a/v5/mud_patch_covered.webp');
  const shared = rd + 'game/gb2/shared/';
  await pack('game/Rambo_Happy.webp', 600, shared + 'Rambo_Happy.webp');
  await pack('game/05_Gameplay_Pause_Button.webp', 224, shared + '05_Gameplay_Pause_Button.webp');
  // Only the goals rectangle is used, at about 318 physical pixels wide.
  await sharp(shared + 'Counter_Panels_Atlas.webp')
    .extract({ left: 76, top: 42, width: 604, height: 742 })
    .resize({ width: 380 })
    .webp({ quality: 96, alphaQuality: 100 })
    .toFile(out + 'game/goals.webp');
  const map = fs.readFileSync(rd + 'screens/map.html', 'utf8');
  for (const [island] of map.matchAll(/map3\/plateaus50\/\d+r?\.webp/g)) await pack(island, 1050);
}
build().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
