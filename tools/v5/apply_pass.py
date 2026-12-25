import json,sys
p=sys.argv[1];ov=json.load(open(sys.argv[2]))
s=open(p).read();k='levels:';i=s.index(k)+len(k);d=0
for j in range(i,len(s)):
  if s[j]=='[':d+=1
  elif s[j]==']':
    d-=1
    if d==0:break
L=json.loads(s[i:j+1])
def setc(arr,r,c,old,new,n,what):
  row=arr[r];assert row[c]==old,(n,what,r,c,row[c],old);arr[r]=row[:c]+new+row[c+1:]
for n,o in ov.items():
  lv=L[int(n)-1];assert lv['n']==int(n)
  for r,c,old,new in o.get('rows',[]):setc(lv['rows'],r,c,old,new,n,'rows')
  for r,c,old,new in o.get('grid',[]):setc(lv['grid'],r,c,old,new,n,'grid')
  for r,c,old,new in o.get('floor',[]):
    f=[x for x in lv['floor'] if x[0]==r and x[1]==c];assert f and f[0][2]==old,(n,'floor',r,c,f);f[0][2]=new
  for r,c,hp in o.get('iceRemove',[]):
    f=[x for x in lv['ice'] if x==[r,c,hp]];assert f,(n,'ice',r,c);lv['ice'].remove(f[0])
  for r,c,hp in o.get('iceAdd',[]):
    assert not [x for x in lv['ice'] if x[:2]==[r,c]] and lv['rows'][r][c]=='.',(n,'iceAdd',r,c);lv['ice'].append([r,c,hp])
  for r,c,old,new in o.get('iceHp',[]):
    f=[x for x in lv['ice'] if x[0]==r and x[1]==c];assert f and f[0][2]==old,(n,'iceHp',r,c,f);f[0][2]=new
  for rid,old,new in o.get('gateNeed',[]):
    g=[x for x in lv['regions'] if x['id']==rid];assert g and g[0]['n']==old,(n,'gate',rid);g[0]['n']=new
  for r,c in o.get('crateDamaged',[]):
    assert lv['rows'][r][c]=='C' and [r,c] not in lv['crateDmg'],(n,'crate',r,c);lv['crateDmg'].append([r,c])
  for r,c,hp in o.get('floorRemove',[]):
    f=[x for x in lv['floor'] if x==[r,c,hp]];assert f,(n,'floorRemove',r,c);lv['floor'].remove(f[0])
  for r,c,hp in o.get('floorAdd',[]):
    assert not [x for x in lv['floor'] if x[:2]==[r,c]] and lv['rows'][r][c]=='.',(n,'floorAdd',r,c);lv['floor'].append([r,c,hp])
  for a,b in o.get('fenceRemove',[]):
    f=[x for x in lv['fences'] if sorted(x)==sorted([a,b])];assert len(f)==1,(n,'fence',a,b);lv['fences'].remove(f[0])
  for tok,a,b in o.get('objMove',[]):
    f=[x for x in lv['objs'] if x[0]==tok and x[1:3]==a and x[3]==1];assert len(f)==1,(n,'objMove',tok,a);f[0][1],f[0][2]=b
  if 'moves' in o:lv['moves']=o['moves']
s=s[:i]+json.dumps(L,separators=(',',':'))+s[j+1:];open(p,'w').write(s);print('ok',len(ov))
