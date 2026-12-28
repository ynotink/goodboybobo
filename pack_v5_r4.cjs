// Flatten only the fixed, opaque room and approved lettering in design pixels.
// Switches, Connect state, version and both bars remain live.
const fs = require('node:fs'),
  sharp = require('sharp');
process.chdir('bovo11/rd');
const m = JSON.parse(fs.readFileSync('screens/settings.html', 'utf8').match(/const M=(.+);/)[1]);
async function pack() {
  const layers = [
    m.layers.header,
    m.layers.panels,
    m.layers.platform,
    { src: 'set3/scene/settings_floor_extension.webp', rect: [0, 2195, 1290, 240] },
    ...m.toggles.map((t) => t.approvedLabel),
    ...m.rows.flatMap((r) => [r.approvedLabel, r.arrow].filter(Boolean)),
    m.controls.languageValue.approvedSample,
  ];
  const composite = await Promise.all(
    layers.map(async ({ src, rect: [left, top, width, height] }) => {
      const base = sharp(src.replace('phone3/', ''));
      const img =
        top === 2195
          ? base.extract({ top: 0, left: 0, width, height })
          : base.resize(width, height, { fit: 'fill' });
      return { left, top, input: await img.png().toBuffer() };
    }),
  );
  fs.mkdirSync('phone4', { recursive: true });
  const pixels = await sharp({ create: { width: 1290, height: 2435, channels: 3, background: 'black' } })
    .composite(composite)
    .png()
    .toBuffer();
  await sharp(pixels)
    .removeAlpha()
    .webp({ quality: 87, smartSubsample: true, effort: 6 })
    .toFile('phone4/settings.webp');
  for (const layer of [
    ...m.toggles.map((t) => t.approvedSample),
    m.controls.connect.approvedSample,
    m.controls.version.approvedSample,
  ]) {
    const name = layer.src.split('/').pop();
    await sharp('set3/controls/' + name)
      .webp({ quality: 94, alphaQuality: 100, smartSubsample: true, effort: 6 })
      .toFile('phone4/' + name);
  }
}

// At DPR 3 one board cell is about 165px. Keep headroom for piece effects.
// The two-cell cookie jar retains twice the linear resolution.
async function board() {
  const names = [
    'sandwich_ready',
    'milk_jug_ready',
    'pilot_gate_count_badge',
    'crate_intact',
    'crate_damaged',
    'pilot_cushion_full',
    'cookie_jar_empty',
    'birthday_cupcake_ready',
    'food_bowl_empty',
    'red_ball_row_blast',
    'gold_paw_column_blast',
  ];
  for (const name of names) {
    const width = name === 'cookie_jar_empty' ? 512 : 256;
    await sharp('../../a/v5/' + name + '.webp')
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 96, alphaQuality: 100, smartSubsample: true, effort: 6 })
      .toFile('phone4/' + name + '.webp');
  }
}
pack().then(board);
