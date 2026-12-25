# Applies a balancing pass written in a compact line format, verifying every previous state first.
import json,sys,re
TOY={'R':'0','B':'1','T':'2','G':'3','P':'4'};CU={'F':'U','C':'u','W':'v'}
def pc(t):r,c=t.split(',');return int(r),int(c)
p,spec=sys.argv[1],sys.argv[2]
s=open(p).read();k='levels:';i=s.index(k)+len(k);d=0
for j in range(i,len(s)):
  if s[j]=='[':d+=1
  elif s[j]==']':
    d-=1
    if d==0:break
L=json.loads(s[i:j+1])
ORDER=['moves','act','toy','objmv','crate2toy','blockrm','payloadmv','deliver','objact','cush','cushto','cush2toy','gatet','deact','portalin','crated','gate','fence','icerm','mudrm','icemv','ice1','mudmv','mud1','goal','noicegoal','prefill','keygoal','unmark','chkdmg','noprefill']
levels={};cur=None
for raw in open(spec):
  line=raw.split('#')[0].strip()
  if not line:continue
  m=re.match(r'L(\d+)\s+(\d+)$',line)
  if m:cur=int(m.group(1));levels[cur]=[('moves',[m.group(2)])];continue
  w=line.split();levels[cur].append((w[0],w[1:]))
errs=[];log=[]
def E(n,msg):errs.append(f'L{n}: {msg}')
for n,ops in levels.items():
  lv=L[n-1];assert lv['n']==n
  rows=[list(r) for r in lv['rows']];grid=[list(r) for r in lv['grid']]
  def setcell(r,c,ch):grid[r][c]=ch
  def overlay_ok(kind,r,c):
    if rows[r][c]!='.':E(n,f'{kind} target [{r},{c}] not an open active cell (rows={rows[r][c]})');return False
    if grid[r][c] in '-K':E(n,f'{kind} target [{r},{c}] holds an object/payload ({grid[r][c]})');return False
    lst=lv['ice'] if kind=='ice' else lv['floor']
    if any(x[0]==r and x[1]==c for x in lst):E(n,f'{kind} target [{r},{c}] already has {kind}');return False
    return True
  for op in ORDER:
    for o,a in [x for x in ops if x[0]==op]:
      if o=='moves':lv['moves']=int(a[0])
      elif o=='act':
        r,c=pc(a[0])
        if rows[r][c]!='x' or grid[r][c]!='-':E(n,f'activate [{r},{c}]: not inactive (rows={rows[r][c]} grid={grid[r][c]})');continue
        rows[r][c]='.';grid[r][c]=TOY[a[1]]
      elif o=='toy':
        r,c=pc(a[0])
        if grid[r][c]!=TOY[a[1]]:E(n,f'toy [{r},{c}] is {grid[r][c]}, expected {a[1]}');continue
        grid[r][c]=TOY[a[2]]
      elif o=='objmv':
        tok=a[0];(r0,c0),(r1,c1)=pc(a[1]),pc(a[2]);f=[x for x in lv['objs'] if x[0]==tok and x[1]==r0 and x[2]==c0 and x[3]==1 and x[4]==1]
        if len(f)!=1:E(n,f'objmv {tok} at [{r0},{c0}] not found');continue
        if rows[r1][c1]!='.' or not grid[r1][c1].isdigit():E(n,f'objmv target [{r1},{c1}] is not a plain toy ({rows[r1][c1]}/{grid[r1][c1]})');continue
        f[0][1],f[0][2]=r1,c1;grid[r1][c1]='-';grid[r0][c0]=TOY[a[3]]
      elif o=='crate2toy':
        r,c=pc(a[0])
        if rows[r][c]!='C':E(n,f'crate2toy [{r},{c}] is not a crate');continue
        g=[x for x in lv['goals'] if x['k']=='crate']
        if g and sum(row.count('C') for row in rows)-1<g[0]['n']:E(n,'crate2toy would break the crate goal');continue
        rows[r][c]='.';grid[r][c]=TOY[a[1]];lv['crateDmg']=[x for x in lv['crateDmg'] if x!=[r,c]]
      elif o=='payloadmv':
        (r0,c0),(r1,c1)=pc(a[0]),pc(a[1])
        if grid[r0][c0]!='K':E(n,f'payload origin [{r0},{c0}] is {grid[r0][c0]}');continue
        if c0!=c1 or not grid[r1][c1].isdigit():E(n,f'payload target [{r1},{c1}] not a toy in the same lane');continue
        grid[r0][c0]=TOY[a[2]];grid[r1][c1]='K';lv['pathCells']=[x for x in lv['pathCells'] if not (x[1]==c1 and x[0]<r1)]
      elif o=='cush':
        r,c=pc(a[0])
        if rows[r][c]!=CU[a[1]]:E(n,f'cushion [{r},{c}] is {rows[r][c]}, expected {a[1]}');continue
        rows[r][c]=CU[a[2]]
      elif o=='crated':
        r,c=pc(a[0])
        if rows[r][c]!='C' or [r,c] in lv['crateDmg']:E(n,f'crate [{r},{c}] not an intact crate');continue
        lv['crateDmg'].append([r,c])
      elif o=='gate':
        g=lv['regions'];
        if len(g)!=1 or g[0]['n']!=int(a[0]):E(n,f'gate requirement is {[x["n"] for x in g]}, expected {a[0]}');continue
        g[0]['n']=int(a[1])
      elif o=='fence':
        A,B=list(pc(a[0])),list(pc(a[1]));f=[x for x in lv['fences'] if sorted(x)==sorted([A,B])]
        if len(f)!=1:E(n,f'fence {A}-{B} not found');continue
        lv['fences'].remove(f[0])
      elif o in('icemv','mudmv'):
        kind='ice' if o=='icemv' else 'mud';lst=lv['ice'] if kind=='ice' else lv['floor'];(r0,c0),(r1,c1)=pc(a[0]),pc(a[1])
        f=[x for x in lst if x[0]==r0 and x[1]==c0]
        if not f:E(n,f'{kind} at [{r0},{c0}] not found');continue
        if not overlay_ok(kind,r1,c1):continue
        lst.remove(f[0]);lst.append([r1,c1,1])
      elif o in('ice1','mud1'):
        kind='ice' if o=='ice1' else 'mud';lst=lv['ice'] if kind=='ice' else lv['floor'];r,c=pc(a[0]);f=[x for x in lst if x[0]==r and x[1]==c]
        if not f or f[0][2]!=2:E(n,f'{kind} [{r},{c}] is {f[0][2] if f else "absent"}, expected HP 2');continue
        f[0][2]=1
      elif o=='prefill':
        r,c=pc(a[0]);f=[x for x in lv['objs'] if x[1]==r and x[2]==c and x[7]=='fill']
        if len(f)!=1:E(n,f'no bowl anchored at [{r},{c}]');continue
        lv.setdefault('fillInit',[]).append([r,c,int(a[1])])
      elif o=='unmark':lv.pop('payloadMark',None)
      elif o=='cushto':
        r,c=pc(a[0])
        if rows[r][c] not in 'Uuv':E(n,f'[{r},{c}] is not a cushion ({rows[r][c]})');continue
        if rows[r][c]==CU[a[1]]:E(n,f'cushion [{r},{c}] is already {a[1]}');continue
        rows[r][c]=CU[a[1]]
      elif o=='objact':
        tok=a[0];(r0,c0),(r1,c1)=pc(a[1]),pc(a[2]);f=[x for x in lv['objs'] if x[0]==tok and x[1]==r0 and x[2]==c0 and x[3]==1 and x[4]==1]
        if len(f)!=1:E(n,f'objact {tok} at [{r0},{c0}] not found');continue
        if rows[r1][c1]!='x':E(n,f'objact target [{r1},{c1}] is not inactive');continue
        rows[r1][c1]='.';grid[r1][c1]='-';f[0][1],f[0][2]=r1,c1;grid[r0][c0]=TOY[a[3]]
      elif o=='noprefill':
        if lv.get('fillInit'):E(n,'bowls are prefilled but should start empty')
      elif o=='deliver':
        (r0,c0),(r1,c1),(re_,ce)=pc(a[0]),pc(a[1]),pc(a[3])
        if grid[r0][c0]!='K':E(n,f'delivery origin [{r0},{c0}] is {grid[r0][c0]}');continue
        if not grid[r1][c1].isdigit() or rows[r1][c1]!='.':E(n,f'new origin [{r1},{c1}] is not a plain toy');continue
        if c1!=ce or re_<r1 or any(rows[r][c1]!='.' for r in range(r1,re_+1)):E(n,'new delivery route is not an open straight column');continue
        grid[r0][c0]=TOY[a[2]];grid[r1][c1]='K';lv['exitCells']=[[re_,ce]];lv['pathCells']=[[r,c1] for r in range(r1,re_+1)]
      elif o=='chkdmg':
        r,c=pc(a[0])
        if rows[r][c]!='C' or [r,c] not in lv['crateDmg']:E(n,f'[{r},{c}] is not a damaged crate')
      elif o in('icerm','mudrm'):
        lst=lv['ice'] if o=='icerm' else lv['floor'];r,c=pc(a[0]);f=[x for x in lst if x[0]==r and x[1]==c]
        if not f:E(n,f'{o} [{r},{c}]: no overlay there');continue
        lst.remove(f[0])
      elif o=='goal':
        g=[x for x in lv['goals'] if x['k']==a[0]]
        if len(g)!=1 or g[0]['n']!=int(a[1]):E(n,f'{a[0]} goal is {[x["n"] for x in g]}, expected {a[1]}');continue
        g[0]['n']=int(a[2])
      elif o=='noicegoal':
        if any(x['k']=='ice' for x in lv['goals']):E(n,'ice listed as non-objective but the level has an ice goal')
      elif o=='keygoal':
        if not lv.get('keys'):E(n,'keygoal: level has no key marker');continue
        lv['keyGoal']=a[0];lv['keyImg']=a[1]
      elif o=='cush2toy':
        r,c=pc(a[0])
        if rows[r][c]!=CU[a[1]]:E(n,f'cush2toy [{r},{c}] is {rows[r][c]}, expected cushion {a[1]}');continue
        if any(x['k']=='cushion' for x in lv['goals']):E(n,'cush2toy: level has a cushion goal');continue
        rows[r][c]='.';grid[r][c]=TOY[a[2]]
      elif o=='gatet':
        t=int(TOY[a[0]]);g=[x for x in lv['regions'] if x['t']==t]
        if len(g)!=1 or g[0]['n']!=int(a[1]):E(n,f'{a[0]} gate requirement is {[x["n"] for x in g]}, expected {a[1]}');continue
        g[0]['n']=int(a[2])
      elif o=='deact':
        r,c=pc(a[0])
        if rows[r][c]!='.' or grid[r][c]!=TOY[a[1]]:E(n,f'deact [{r},{c}] is {rows[r][c]}/{grid[r][c]}, expected plain {a[1]}');continue
        if any(x[0]==r and x[1]==c for x in lv['ice']+lv['floor']) or any(list(q[0])==[r,c] or list(q[1])==[r,c] for q in lv.get('portals',[])):E(n,f'deact [{r},{c}] carries an overlay or portal');continue
        rows[r][c]='x';grid[r][c]='-'
      elif o=='portalin':
        (r0,c0),(r1,c1)=pc(a[1]),pc(a[2]);f=[q for q in lv.get('portals',[]) if str(q[2])==a[0]]
        if len(f)!=1 or list(f[0][1])!=[r0,c0]:E(n,f'portal {a[0]} arrival is {f[0][1] if f else "absent"}, expected [{r0},{c0}]');continue
        if rows[r1][c1]!='.' or not grid[r1][c1].isdigit():E(n,f'new arrival [{r1},{c1}] is not an active plain toy');continue
        f[0][1]=[r1,c1]
      elif o=='blockrm':
        r,c=pc(a[0])
        if rows[r][c]!='S':E(n,f'blockrm [{r},{c}] is {rows[r][c]}, not a treat blocker');continue
        if any(x['k']=='dirt' for x in lv['goals']):E(n,'blockrm: level has a treat-blocker goal')
        rows[r][c]='.';grid[r][c]=TOY[a[1]]
  lv['rows']=[''.join(r) for r in rows];lv['grid']=[''.join(r) for r in grid]
  for k2,lst in (('ice',lv['ice']),('mud',lv['floor'])):
    g=[x for x in lv['goals'] if x['k']==k2]
    if g and g[0]['n']!=len(lst):E(n,f'{k2} goal {g[0]["n"]} but {len(lst)} on the board after changes')
if errs:print('\n'.join(errs));print(len(errs),'discrepancies — nothing written');sys.exit(1)
s=s[:i]+json.dumps(L,separators=(',',':'))+s[j+1:];open(p,'w').write(s);print('applied',len(levels),'levels, 0 discrepancies')
