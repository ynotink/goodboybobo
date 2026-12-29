"""Build preview-only, screen-sized derivatives; leave all original art unchanged."""
from pathlib import Path
from PIL import Image
import shutil, subprocess, re
root=Path("bovo11/rd")
lite=root/"lite"
paths=set()
for name in ["app_v5.js","app_v5.html","screens/home.html","screens/shop.html","screens/map.html","screens/toys.html","screens/friends.html"]:
    contents=(root/name).read_text()
    paths.update(re.findall(r"lite/([\w./-]+\.webp)",contents))
# URLs assembled at runtime in map, Home and Shop.
for pat in ["phone2/map3/bglocked/*.webp","phone2/shop3/more/*.webp","shop3/more/More_Offers_Icon_*.webp","shop3/more/Restore_Purchases_Button.webp","phone3/v3/Home_01_Base.webp","phone2/v3/Home_02_Logo_trim.webp"]:
    paths.update(str(p.relative_to(root)) for p in root.glob(pat))
total0=total1=0
for name in sorted(paths):
    src=root/name
    dst=lite/name
    if not src.is_file():
        raise FileNotFoundError(src)
    dst.parent.mkdir(parents=True,exist_ok=True)
    with Image.open(src) as im:
        w,h=im.size
        # Keep smaller UI pieces at original resolution, cap large scene
        # artwork to ~1.7x an iPhone logical width.
        cap=200 if "/More_Offers_Icon_" in name else 720
        factor=min(1,cap/w,1600/h)
        nw,nh=max(1,round(w*factor)),max(1,round(h*factor))
        if factor<1:
            im.resize((nw,nh),Image.Resampling.LANCZOS).save(dst,format="WEBP",quality=90,method=5)
        else:
            shutil.copyfile(src,dst)
        total0+=w*h*4
        total1+=nw*nh*4
        print(f"{name}: {w}x{h} -> {nw}x{nh}")
src=root/"v3/anim/home_v2_loop.mp4"
dst=lite/"v3/anim/home_v2_loop.mp4"
dst.parent.mkdir(parents=True,exist_ok=True)
subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(src),"-vf","scale='min(iw,720)':-2","-an","-c:v","libx264","-preset","fast","-crf","19","-pix_fmt","yuv420p","-movflags","+faststart",str(dst)],check=True)
print(f"Derivative inventory: {len(paths)} images; estimated full inventory decoded RGBA {total0/2**20:.1f} -> {total1/2**20:.1f} MiB (not runtime process memory).")
