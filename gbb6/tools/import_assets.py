#!/usr/bin/env python3
"""Copy the approved V5 production assets into gbb6/assets (same relative paths) and write ASSETS.md + assets.json.
Only media files are imported (images, audio, video, fonts, level data). No code is copied by this tool.
Sources: every media file the V5 build actually loads (recorded crawl list), plus complete folders the gameplay
draws from by name (a/v5, a/bg15, au/v5, au/mus, au/kids, au/k*, voice lines)."""
import json, os, sys, shutil, hashlib, glob
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DST = os.path.join(ROOT, 'gbb6', 'assets')
MEDIA = ('.webp', '.png', '.jpg', '.jpeg', '.mp4', '.mp3', '.wav', '.woff', '.woff2', '.json', '.bin')
crawl = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
paths = set(p.lstrip('/') for p in crawl if p.lower().endswith(MEDIA))
for folder in ['a/v5', 'a/bg15', 'au/v5', 'au/mus', 'au/kids', 'bovo11/rd/pop3', 'bovo11/rd/game/gb2/numbers', 'bovo11/rd/game/gb2/shared', 'bovo11/rd/v3/num', 'bovo11/rd/shop3/numbers'] + [d for d in glob.glob(os.path.join(ROOT, 'au/k*')) and [os.path.relpath(x, ROOT) for x in glob.glob(os.path.join(ROOT, 'au/k*'))] if d != 'au/kids']:
    for dp, dn, fn in os.walk(os.path.join(ROOT, folder)):
        for f in fn:
            if f.lower().endswith(MEDIA): paths.add(os.path.relpath(os.path.join(dp, f), ROOT))
paths |= {'au/voice_m6.mp3', 'au/voice_m9.mp3', 'v5/campaign.bin', 'bovo11/rd/bars/tab_map.webp'}
rows = []
for p in sorted(paths):
    src = os.path.join(ROOT, p)
    if not os.path.isfile(src): print('missing', p); continue
    d = os.path.join(DST, p); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy2(src, d)
    h = hashlib.sha256(open(src, 'rb').read()).hexdigest()
    rows.append({'path': p, 'bytes': os.path.getsize(src), 'sha256': h})
json.dump(rows, open(os.path.join(ROOT, 'gbb6', 'assets.json'), 'w'), indent=0)
tot = sum(r['bytes'] for r in rows)
with open(os.path.join(ROOT, 'gbb6', 'ASSETS.md'), 'w') as f:
    f.write(f"# Imported assets\n\n{len(rows)} media files, {tot/1e6:.1f} MB, copied unchanged from the approved V5 production set.\n"
            "Each file keeps its original relative path under `gbb6/assets/`; `assets.json` lists the SHA-256 of every file so it can be checked against the source.\n"
            "No code was imported by this tool. Level data (`v5/campaign.bin`, the 500 approved levels) is imported as data.\n\n| path | bytes | sha256 |\n|---|---:|---|\n")
    for r in rows: f.write(f"| {r['path']} | {r['bytes']} | {r['sha256'][:16]} |\n")
print(len(rows), 'files', round(tot/1e6, 1), 'MB')
