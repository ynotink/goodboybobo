import json
def load(p):
  d={}
  for l in open(p):
    r=json.loads(l);d[(r['sz'],r['lv'])]=r
  return d
import sys;a=load(sys.argv[1]);b=load(sys.argv[2])
keys=sorted(set(a)&set(b));diff=[];err=[]
for k in keys:
  if 'err' in a[k] or 'err' in b[k]:err.append(k);continue
  ga,gb=a[k]['g'],b[k]['g']
  for f in ('tiles','board','cv','mask','gb'):
    if ga[f]!=gb[f]:diff.append((k,f))
  # toys: compare rect lists (positions/sizes) ignoring sprite src
  ra=sorted(x.split('|')[0] for x in ga['pcs']);rb=sorted(x.split('|')[0] for x in gb['pcs'])
  if ra!=rb:diff.append((k,'toy rects'))
print('compared',len(keys),'level/size pairs; errors',err[:5],'; differences',len(diff),diff[:10])
