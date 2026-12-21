from pathlib import Path
import json
from reportlab.pdfgen import canvas
root=Path(__file__).resolve().parent.parent
m=json.loads((root/'UI_Manifest.json').read_text());W,H=1414,3072
c=canvas.Canvas(str(root/'qa/Home_Staged_Proof.pdf'),pagesize=(W,H))
for layer in m['home']['stackBackToFront']:c.drawImage(str(root/'assets'/layer),0,0,W,H,mask='auto')
def sprite(p,x,y,w,h):
 a,b,rw,rh=p['rect'];iw,ih=p['imageSize'];sx=w/rw;sy=h/rh
 c.saveState();clip=c.beginPath();clip.rect(x,H-y-h,w,h);c.clipPath(clip,stroke=0,fill=0)
 c.drawImage(str(root/p['src']),x-a*sx,H-y-(ih-b)*sy,iw*sx,ih*sy,mask='auto');c.restoreState()
def painted(value,r,ratio):
 glyphs=[m['glyphs']['white'][ch] for ch in value]
 heights=[g.get('heightRatio',1) for g in glyphs];widths=[h*g['rect'][2]/g['rect'][3] for g,h in zip(glyphs,heights)]
 tallest=max(heights);units=sum(widths)+.025*(len(glyphs)-1);s=min(r['height']*ratio/tallest,r['width']/units)
 x=r['x']+(r['width']-units*s)/2;bottom=r['y']+(r['height']+tallest*s)/2
 for g,h,w in zip(glyphs,heights,widths):
  sprite(g,x,bottom-h*s,w*s,h*s);x+=(w+.025)*s
painted('5',m['home']['liveNumberSlots']['lives'],.98)
painted('1244',m['home']['liveNumberSlots']['bones'],.93)
c.showPage();c.save()
