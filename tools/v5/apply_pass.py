import json,sys
p=sys.argv[1];ov=json.load(open(sys.argv[2]))
s=open(p).read();k='levels:';i=s.index(k)+len(k)
d=0
for j in range(i,len(s)):
  if s[j]=='[':d+=1
  elif s[j]==']':
    d-=1
    if d==0:break
L=json.loads(s[i:j+1])
for n,o in ov.items():
  lv=L[int(n)-1];assert lv['n']==int(n)
  for r,c,old,new in o.get('grid',[]):
    row=lv['grid'][r];assert row[c]==old,(n,r,c,row[c],old);lv['grid'][r]=row[:c]+new+row[c+1:]
  if 'moves' in o:lv['moves']=o['moves']
s=s[:i]+json.dumps(L,separators=(',',':'))+s[j+1:];open(p,'w').write(s);print('ok',len(ov))
