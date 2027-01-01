// Build B6: one code bundle and one stylesheet, each named by its content hash; index.html points at exactly those
// files and at the contract files with their hashes. An old copy of any file can never be mixed with a new one.
// Usage: (cd gbb6/tools && npm install) then node gbb6/tools/build.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const G = join(dirname(fileURLToPath(import.meta.url)), '..');
const h = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 10);
// byte sizes of every shipped file, so the loading bar can show true download progress
{ const A = JSON.parse(readFileSync(join(G, 'assets.json'))); const S = {}; for (const a of A) S[a.src] = a.bytes; writeFileSync(join(G, 'src/sizes.json'), JSON.stringify(S)); }
const r = await build({ entryPoints: [join(G, 'src/app.js')], bundle: true, write: false, format: 'iife', target: ['safari15'], minify: true, legalComments: 'none', loader: { '.json': 'json' } });
const M = JSON.parse(readFileSync(join(G, 'src/manifest.json')));
const js = r.outputFiles[0].contents, css = Buffer.from(readFileSync(join(G, 'src/app.css'), 'utf8').replace(/url\(\.\.\/assets\/([^)]+)\)/g, (m, p) => { if (!M[p]) throw Error('stylesheet uses unlisted asset ' + p); return 'url(assets/' + M[p] + ')'; }));
for (const f of readdirSync(G)) if (/^app\.[0-9a-f]{10}\.(js|css)$/.test(f)) unlinkSync(join(G, f));
const jsName = `app.${h(js)}.js`, cssName = `app.${h(css)}.css`;
writeFileSync(join(G, jsName), js);
writeFileSync(join(G, cssName), css);
const contract = ['keep', 'cloud', 'economy', 'store'].map((n) => `<script src="contract/${n}.js?h=${h(readFileSync(join(G, 'contract', n + '.js')))}"></script>`).join('\n');
const BUILD = /BUILD = '([^']+)'/.exec(readFileSync(join(G, 'src/assets.js'), 'utf8'))[1];
writeFileSync(join(G, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="gbb-build" content="${BUILD}">
<title>Good Boy Bobo</title>
<link rel="stylesheet" href="${cssName}">
<link rel="preload" as="image" href="assets/${M['art26/loading/loading_background.png']}">
<link rel="preload" as="image" href="assets/${M['art26/home/Good_Boy_Bobo_Premium_Logo.png']}">
</head>
<body>
<div id="sa"></div><div id="sb"></div>
<div id="app"></div>
<div id="boot"><div id="studio"><img id="st-bg" alt="" src="assets/${M['art26/loading/studio_card_background.png']}"><img id="st-logo" alt="Good Boy Bobo Studios" src="assets/${M['art26/loading/studio_logo.png']}"></div></div>
<!-- contract layer (saves, cloud, hearts/bones, purchases): carried unchanged, see SOURCE.md -->
${contract}
<script src="${jsName}"></script>
</body>
</html>
`);
// B6's own service worker for this folder. It has no fetch handler, so every request goes to the network/HTTP cache as
// normal; registering it takes this folder away from the old game's offline cache, which could otherwise hand back stale files.
writeFileSync(join(G, 'sw.js'), `// Good Boy Bobo B6: claims the gbb6/ folder so the old game's offline cache never serves files here. Stores nothing.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
`);
console.log(`built ${BUILD}: ${jsName} (${js.length} bytes), ${cssName}`);
