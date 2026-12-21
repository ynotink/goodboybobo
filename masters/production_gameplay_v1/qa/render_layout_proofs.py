from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
import json,sys
root=Path(__file__).resolve().parent.parent
m=json.loads((root/'Gameplay_Layout.json').read_text());W,H=1704,3692
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'qa/Layout_Proofs.pdf'
c=canvas.Canvas(str(out),pagesize=(W,H),pageCompression=1)
reference=root/'reference/Approved_Gameplay.jpg'
def img(p,r):
 x,y,w,h=r;c.drawImage(str(root/p),x,H-y-h,w,h,mask='auto')
def clipref(r):
 # A reference-only crop for sample pieces/goal icons. Never add the full board image to runtime.
 x,y,w,h=r
 c.saveState();p=c.beginPath();p.roundRect(x,H-y-h,w,h,48);c.clipPath(p,stroke=0,fill=0);c.drawImage(str(reference),0,0,W,H);c.restoreState()
def clip_goal(r,index):
 x,y,w,h=r;c.saveState();p=c.beginPath()
 if index==0:p.roundRect(x+8,H-y-h+5,w-14,h-10,24)
 elif index==1:p.ellipse(x+4,H-y-h+2,w-8,h-4)
 else:p.roundRect(x+2,H-y-h+2,w-4,h-4,35)
 c.clipPath(p,stroke=0,fill=0);c.drawImage(str(reference),0,0,W,H);c.restoreState()
def sprite(src,bb,sz,r):
 x,y,w,h=r;a,b,rw,rh=bb;iw,ih=sz
 sx=w/rw;sy=h/rh
 c.saveState();p=c.beginPath();p.rect(x,H-y-h,w,h);c.clipPath(p,stroke=0,fill=0)
 c.drawImage(str(root/src),x-a*sx,H-y-(ih-b)*sy,iw*sx,ih*sy,mask='auto');c.restoreState()
def shared(key,r):
 p=m['sharedSprites'][key];sprite(p['path'],p['sourceRect'],p['sourceSize'],r)
def digits(value,r,ratio=.97):
 x,y,w,h=r
 gs=[m['glyphs']['white'][ch] for ch in str(value)]
 heights=[g.get('heightRatio',1) for g in gs];widths=[hh*g['rect'][2]/g['rect'][3] for g,hh in zip(gs,heights)]
 tallest=max(heights);u=sum(widths)+.025*(len(gs)-1);s=min(h*ratio/tallest,w/u)
 xx=x+(w-u*s)/2;bottom=y+(h+tallest*s)/2
 for g,gh,gw in zip(gs,heights,widths):
  sprite(g['src'],g['rect'],g['imageSize'],[xx,bottom-gh*s,gw*s,gh*s]);xx+=(gw+.025)*s
for name,t in m['themes'].items():
 for l in t['layers']:
  if l.get('whenExpression','Happy')=='Happy':
   if 'sourceRect' in l:sprite(l['path'],l['sourceRect'],l['sourceSize'],l['rect'])
   else:img(l['path'],l['rect'])
 # Render only the visual sample of actual existing board art, from the locked proof.
 # This is a visual comparison, not the board implementation.
 clipref(m['board']['maxRect'])
 for index,(n,slot) in enumerate(zip([8,21,21],m['goalSlots'])):
  clip_goal(slot['iconRect'],index);digits(n,slot['countRect'])
 digits(16,m['moves']['countRect'])
 if not t['movesLabelBaked']:shared('movesWord',m['moves']['wordRect'])
 shared('pause',m['pause']['spriteRect'])
 for n,b in zip([3,1,2,1],m['boosters']):
  shared(b['id'],b['spriteRect']);digits(n,b['countRect'],.95)
 c.showPage()
c.save()
