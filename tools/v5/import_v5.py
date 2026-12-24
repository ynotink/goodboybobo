# V5 importer: approved V5 level JSON -> engine level objects (preview only).
# Engine letter codes are taken from the audited engine source (game_new.html newState):
#   'x' = no cell, '.' = normal cell, 'C' = crate hp1, 'D' = crate hp2, 'U' = cushion hp3, 'u' hp2, 'v' hp1.
# Toy digits follow the pilot/engine order TOK = red_ball, blue_rope, green_tennis, gold_paw, purple_bone.
import json,sys,os
SRC=sys.argv[1]; OUT=sys.argv[2]; FIRST,LAST=int(sys.argv[3]),int(sys.argv[4])
TOK=['red_ball','blue_rope','green_tennis','gold_paw','purple_bone']
cat=json.load(open(os.path.join(SRC,'object_state_catalog.json')))
idx=json.load(open(os.path.join(SRC,'batch_index.json'))) if os.path.exists(os.path.join(SRC,'batch_index.json')) else {'chapters':json.load(open(os.path.join(SRC,'chapter_index.json')))}
BGMAP=json.load(open(os.path.join(SRC,'background_mapping.json'))) if os.path.exists(os.path.join(SRC,'background_mapping.json')) else {}
BLOCK={'crate_intact':'C','crate_damaged':'D','pilot_cushion_full':'U','pilot_cushion_compressed':'u','pilot_cushion_worn':'v'}
GOAL={'crate_intact':{'k':'crate'},'pilot_mud_floor_full':{'k':'mud'},'pilot_cushion_full':{'k':'cushion'},
      'buried_ball_revealed':{'k':'obj','tok':'buried_ball'},'toy_chest_open':{'k':'obj','tok':'toy_chest'}}
OBJ_HITS={'buried_ball':2,'toy_chest':2}   # same rule as the approved Backyard pilot: one stage per qualifying wave
problems=[];out=[]
for ch in idx['chapters']:
  for L in json.load(open(os.path.join(SRC,ch['path']))):
    n=L['level_number'];assert n==L['n']
    if not(FIRST<=n<=LAST):continue
    R=len(L['board_mask']);assert R==8 and all(len(m)==8 for m in L['board_mask'])
    rows=[];grid=[]
    for r in range(R):
      rw='';gd=''
      for c in range(8):
        m=L['board_mask'][r][c];v=L['starting_grid'][r][c]
        if m=='#':
          if v!='inactive':problems.append((n,'inactive cell with content',r,c,v))
          rw+='x';gd+='-';continue
        assert m=='.',m
        if v=='inactive':problems.append((n,'active cell marked inactive',r,c))
        if v in TOK:rw+='.';gd+=str(TOK.index(v))
        elif v in BLOCK:rw+=BLOCK[v];gd+='-'
        elif v=='object':rw+='.';gd+='-'
        else:problems.append((n,'UNSUPPORTED cell content',r,c,v));rw+='.';gd+='-'
      rows.append(rw);grid.append(gd)
    objs=[];covered=set()
    for o in L['objects']:
      k=o['kind'];s=o['size'];r0,c0=o['anchor'];c=cat.get(k)
      if not c:problems.append((n,'UNSUPPORTED object',k));continue
      states=[x[len(k)+1:-4] for x in c['ordered_illustrated_states']]
      if o['asset']!=k+'_'+states[0]:problems.append((n,'object starts in unexpected state',o['asset']))
      for r in range(r0,r0+s):
        for cc in range(c0,c0+s):
          if L['starting_grid'][r][cc]!='object':problems.append((n,'object footprint mismatch',r,cc))
          covered.add((r,cc))
      objs.append([k,r0,c0,s,s,OBJ_HITS.get(k,len(states)-1),states])
    for r in range(R):
      for c in range(8):
        if L['starting_grid'][r][c]=='object' and (r,c) not in covered:problems.append((n,'object cell without footprint',r,c))
    floor=[[f['cell'][0],f['cell'][1],f['hp']] for f in L['floor']]
    for f in floor:
      if L['board_mask'][f[0]][f[1]]!='.':problems.append((n,'floor on inactive cell',f))
    regions=[]
    for i,g in enumerate(L['gates']):
      if g['toy'] not in TOK:problems.append((n,'UNSUPPORTED gate toy',g['toy']));continue
      regions.append({'id':'gate%d'%i,'cells':g['cells'],'t':TOK.index(g['toy']),'n':g['count']})
    goals=[]
    for t,num in L['goals']:
      if t in TOK:goals.append({'k':'piece','t':TOK.index(t),'n':num})
      elif t in GOAL:goals.append(dict(GOAL[t],n=num))
      else:problems.append((n,'UNSUPPORTED goal',t))
    for k in ('ice','edges','markers'):
      if L[k]:problems.append((n,'NEEDS ENGINE WORK: '+k,L[k]))
    spawn=[TOK.index(t) for t in L['spawn_colors']]
    out.append({'ch':L['chapter_number']-1,'j':(n-1)%10,'n':n,'tier':'E','type':L['type'],'kind':L['kind'],'shape':'v5','moves':L['moves'],
      'rows':rows,'grid':grid,'goals':goals,'spawn':spawn,'objs':objs,'floor':floor,'regions':regions,'name':L['name'],'tag':L['tag'],
      'pal':L['pal'],'scenery':None,'pilot':True,'v5':True,'hint':None,
      'bg':BGMAP.get(str(L['chapter_number']),{}).get('background_file','').replace('Good_Boy_Bobo_','').replace('_Background.png','') or None})
json.dump(out,open(OUT,'w'),separators=(',',':'))
print(len(out),'levels;',len(problems),'problems');[print(' ',p) for p in problems]
