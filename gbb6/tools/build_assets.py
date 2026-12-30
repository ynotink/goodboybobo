#!/usr/bin/env python3
"""Rebuild gbb6/assets from the approved originals, shipping only what asset_list.mjs says B6 can use.
Pictures larger than their biggest on-screen size (device pixels, widest iPhone, 3x) are resized with Lanczos and saved as
WebP (quality 92, full-quality alpha); PNGs that don't need resizing become lossless WebP; everything else is copied
byte for byte. The originals and masters are never modified. Writes src/manifest.json (path -> file?h=hash) for the
runtime and assets.json / ASSETS.md as the audit record."""
import json, os, sys, shutil, hashlib, subprocess
from PIL import Image
G = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); ROOT = os.path.dirname(G); DST = os.path.join(G, 'assets')
items = json.loads(subprocess.check_output(['node', os.path.join(G, 'tools', 'asset_list.mjs')]))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
shutil.rmtree(DST, ignore_errors=True)
manifest, rows, missing = {}, [], []
for it in items:
    src, px = it['src'], it['px']; sp = os.path.join(ROOT, src)
    if src == 'data/levels.json':  # the 500 levels: unzipped from the approved campaign file, compact JSON
        import gzip
        sp = os.path.join(ROOT, 'v5', 'campaign.bin'); L = json.loads(gzip.decompress(open(sp, 'rb').read()))
        assert len(L) == 500
        op = os.path.join(DST, src); os.makedirs(os.path.dirname(op), exist_ok=True)
        open(op, 'w').write(json.dumps(L, separators=(',', ':'))); h = sha(op)
        manifest[src] = src + '?h=' + h[:10]
        rows.append({'src': 'v5/campaign.bin', 'srcBytes': os.path.getsize(sp), 'srcSha256': sha(sp), 'out': src, 'bytes': os.path.getsize(op), 'sha256': h, 'note': '500 levels, unzipped'})
        continue
    if not os.path.isfile(sp): missing.append(src); continue
    ext = os.path.splitext(src)[1].lower(); out = src; note = 'copied'
    if ext in ('.png', '.webp', '.jpg'):
        im = Image.open(sp); w, h = im.size; big = max(w, h)
        out = os.path.splitext(src)[0] + '.webp'; op = os.path.join(DST, out); os.makedirs(os.path.dirname(op), exist_ok=True)
        if px and big > px * 1.1:
            k = px / big; im = im.convert('RGBA') if im.mode in ('P', 'LA', 'RGBA') or 'transparency' in im.info else im.convert('RGB')
            im = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
            im.save(op, 'WEBP', quality=92, method=6, alpha_quality=100); note = f'resized {w}x{h} -> {im.size[0]}x{im.size[1]}'
        elif ext == '.png':
            im.save(op, 'WEBP', lossless=True, method=6); note = 'png -> lossless webp'
        else:
            shutil.copy2(sp, op)
    else:
        op = os.path.join(DST, out); os.makedirs(os.path.dirname(op), exist_ok=True); shutil.copy2(sp, op)
    op = os.path.join(DST, out); h = sha(op)
    manifest[src] = out + '?h=' + h[:10]
    rows.append({'src': src, 'srcBytes': os.path.getsize(sp), 'srcSha256': sha(sp), 'out': out, 'bytes': os.path.getsize(op), 'sha256': h, 'note': note})
if missing: print('MISSING', missing); sys.exit(1)
json.dump(manifest, open(os.path.join(G, 'src', 'manifest.json'), 'w'), separators=(',', ':'))
json.dump(rows, open(os.path.join(G, 'assets.json'), 'w'), indent=0)
tin = sum(r['srcBytes'] for r in rows); tout = sum(r['bytes'] for r in rows); rs = sum(1 for r in rows if r['note'].startswith('resized'))
with open(os.path.join(G, 'ASSETS.md'), 'w') as f:
    f.write(f"# B6 assets\n\n{len(rows)} files, {tout/1e6:.1f} MB (from {tin/1e6:.1f} MB of approved originals; {rs} pictures resized to their largest on-screen size).\n"
            "Built by `tools/build_assets.py` from the list in `tools/asset_list.mjs`; nothing else ships. Originals and masters are untouched.\n\n"
            "| source | output | bytes | note |\n|---|---|---:|---|\n" + ''.join(f"| {r['src']} | {r['out']} | {r['bytes']} | {r['note']} |\n" for r in rows))
print(len(rows), 'files', round(tout/1e6, 1), 'MB from', round(tin/1e6, 1), 'MB;', rs, 'resized')
