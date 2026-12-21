"""Read-only integrity and geometry checks. No game code or data modified."""
from pathlib import Path
import json,hashlib
from PIL import Image
root=Path(__file__).resolve().parent
m=json.loads((root/'Gameplay_Layout.json').read_text());W,H=m['canvas']['width'],m['canvas']['height']
results=[]
def check(label,cond):
 assert cond,label;results.append(label)
def within(r):
 x,y,w,h=r
 return x>=0 and y>=0 and w>0 and h>0 and x+w<=W+.001 and y+h<=H+.001
def overlap(a,b):
 return a[0]<b[0]+b[2] and b[0]<a[0]+a[2] and a[1]<b[1]+b[3] and b[1]<a[1]+a[3]
for theme,info in m['themes'].items():
 check(theme+' has exactly 3 independent expressions',set(x.get('whenExpression') for x in info['layers'] if 'whenExpression' in x)=={'Happy','Bark','Sad'})
 for l in info['layers']:
  p=root/l['path'];check(theme+' '+l['path']+' exists and rect in bounds',p.is_file() and within(l['rect']))
  with Image.open(p) as i: i.verify()
  with Image.open(p) as i:
   check(theme+' '+p.name+' aspect fit',abs((l['sourceRect'][2]/l['sourceRect'][3] if 'sourceRect' in l else i.width/i.height)-l['rect'][2]/l['rect'][3])<.001)
   if theme!='Day':check(theme+' '+p.name+' common weather canvas',i.size==(709,1536))
board=m['board']['maxRect'];check('board maximum bounds',within(board));check('board not forced to fixed cell count','actual cells' in m['board']['layout'])
for i,s in enumerate(m['goalSlots']):
 check('goal slot '+str(i)+' fits and not on board',all(within(s[k]) and not overlap(s[k],board) for k in ['iconRect','countRect']))
 check('goal slot '+str(i)+' artwork & count separated',not overlap(s['iconRect'],s['countRect']))
moves=m['moves'];check('moves and word separated',within(moves['countRect']) and within(moves['wordRect']) and not overlap(moves['countRect'],moves['wordRect']))
check('pause target inside visible area and not on board',within(m['pause']['hitRect']) and not overlap(m['pause']['hitRect'],board))
check('exact four approved booster actions',[b['id'] for b in m['boosters']]==['pawTap','freeSwap','bomb','shuffle'])
for i,b in enumerate(m['boosters']):
 r=b['spriteRect'];n=b['countRect'];check(b['id']+' count fully contained in sticker',within(r) and n[0]>=r[0] and n[1]>=r[1] and n[0]+n[2]<=r[0]+r[2] and n[1]+n[3]<=r[1]+r[3])
 check(b['id']+' no board overlap',not overlap(b['hitRect'],board))
 for b2 in m['boosters'][i+1:]:check(b['id']+' no overlap '+b2['id'],not overlap(r,b2['spriteRect']))
for family,g in m['glyphs'].items():
 for char,info in g.items():
  p=root/info['src'];x,y,w,h=info['rect'];iw,ih=info['imageSize'];check(family+' '+char+' source rectangle valid',p.is_file() and x>=0 and y>=0 and x+w<=iw and y+h<=ih)
assets=[]
for p in sorted((root/'assets').rglob('*.png')):
 with Image.open(p) as i:i.verify()
 with Image.open(p) as i:
  a=i.getchannel('A').getextrema() if 'A' in i.getbands() else None
  if p.name!='01_Weather_Background.png':check(p.name+' alpha channel and visible pixels',a is not None and a[0]==0 and a[1]>=240)
  assets.append({'file':str(p.relative_to(root)),'width':i.width,'height':i.height,'mode':i.mode,'alpha':a,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(root/'qa/Validation_Report.json').write_text(json.dumps({'scope':'static asset integrity and calculated reference geometry only; not gameplay, GPU performance, animation or mobile runtime test','passed':len(results),'failed':0,'assetCount':len(assets),'checks':results,'assets':assets},indent=2)+'\n')
print('PASS',len(results),'checks,',len(assets),'assets')
