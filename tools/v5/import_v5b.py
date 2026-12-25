# V5 importer (levels 11+): approved V5 JSON + ChatGPT runtime bindings/contracts -> engine level objects. Preview only.
# Engine letters (audited game_new.html newState): x none, . cell, C crate(1 hit, existing tested rule), S treat blocker (existing 1-hit blocker), U/u/v cushion 3/2/1.
# Grid: 0-4 toy (TOK order), a-e tied toy (leash), f-j row blast, F-J column blast, K delivery payload, - none.
import json,sys,os
SRC=sys.argv[1];OUT=sys.argv[2];FIRST,LAST=int(sys.argv[3]),int(sys.argv[4])
TOK=['red_ball','blue_rope','green_tennis','gold_paw','purple_bone']
idx=json.load(open(os.path.join(SRC,'chapter_index.json')))
BG=json.load(open(os.path.join(SRC,'background_mapping.json')))
BIND=json.load(open(os.path.join(SRC,'level_runtime_bindings.json')))
CON=json.load(open(os.path.join(SRC,'mechanic_contracts.json')))
ASSET2KIND={}
for k,c in CON.items():
  for st in c.get('state_sprites',[]):ASSET2KIND[st[:-4]]=k
BLOCK={'crate_intact':'C','crate_damaged':'C','pilot_cushion_full':'U','pilot_cushion_compressed':'u','pilot_cushion_worn':'v','treat_blocker':'S'}
GOALK={'crate_intact':'crate','pilot_mud_floor_full':'mud','pilot_cushion_full':'cushion','treat_blocker':'dirt','ice_overlay_intact':'ice','leash_tangled':'tied'}
EXISTING_OBJ_HITS={'buried_ball':2,'toy_chest':2}
problems=[];out=[]
for ch in idx:
  for L in json.load(open(os.path.join(SRC,ch['path']))):
    n=L['level_number']
    if not(FIRST<=n<=LAST):continue
    B=BIND.get(str(n)) or {}
    spawn=[TOK.index(t) for t in L['spawn_colors']]
    fuelname=B.get('fill_toy');fuel=TOK.index(fuelname) if fuelname else None
    leashcol=TOK.index('gold_paw') if 'gold_paw' in L['spawn_colors'] else spawn[0]
    rows=[['.']*8 for _ in range(8)];grid=[['-']*8 for _ in range(8)];crateDmg=[]
    for r in range(8):
      for c in range(8):
        m=L['board_mask'][r][c];v=L['starting_grid'][r][c]
        if m=='#':
          rows[r][c]='x'
          if v!='inactive':problems.append((n,'inactive cell with content',r,c,v))
          continue
        if v in TOK:grid[r][c]=str(TOK.index(v))
        elif v in BLOCK:
          rows[r][c]=BLOCK[v]
          if v=='crate_damaged':crateDmg.append([r,c])
        elif v.endswith('_column_blast') and v[:-13] in TOK:grid[r][c]='FGHIJ'[TOK.index(v[:-13])]
        elif v.endswith('_row_blast') and v[:-10] in TOK:grid[r][c]='fghij'[TOK.index(v[:-10])]
        elif v=='object':pass
        else:problems.append((n,'UNSUPPORTED cell',r,c,v))
    dl=B.get('delivery');anchors=set(tuple(a) for a in (dl or {}).get('falling_anchors',[]))
    objs=[];covered=set()
    for o in L['objects']:
      k=o['kind'];s=o['size'];r0,c0=o['anchor'];con=CON.get(k)
      cells=[(r,c) for r in range(r0,r0+s) for c in range(c0,c0+s)]
      for rc in cells:
        if L['starting_grid'][rc[0]][rc[1]]!='object':problems.append((n,'object footprint mismatch',k,rc))
        covered.add(rc)
      if not con:problems.append((n,'UNSUPPORTED object (no contract)',k));continue
      mode=con['mode'];states=[x[len(k)+1:-4] for x in con['state_sprites']]
      if o['asset']!=k+'_'+states[0]:problems.append((n,'object starts in unexpected state',o['asset']))
      if k=='crate' and s==1:                                        # a crate listed as an object is the same tested crate blocker as a 'C' cell
        rows[r0][c0]='C'
        if o['asset']=='crate_damaged':crateDmg.append([r0,c0])
        continue
      if (r0,c0) in anchors:grid[r0][c0]='K';continue            # bound delivery payload (falls to the exit)
      if mode=='tied_toy':grid[r0][c0]='abcde'[leashcol];continue  # leash = tied toy underneath leash art
      if mode=='fill_global':
        if fuel is None:problems.append((n,'fill object without fill_toy binding',k))
        objs.append([k,r0,c0,s,s,1,states,'fill',con['total'],con['half']]);continue
      if mode=='preserve_tested_engine':objs.append([k,r0,c0,s,s,EXISTING_OBJ_HITS.get(k,len(states)-1),states]);continue
      if mode=='adjacent_fixed':objs.append([k,r0,c0,s,s,con['hits'],states,'adj']);continue
      problems.append((n,'UNSUPPORTED object mode',k,mode))
    for r in range(8):
      for c in range(8):
        if L['starting_grid'][r][c]=='object' and (r,c) not in covered:problems.append((n,'object cell without footprint',r,c))
    regions=[]
    keys=[m for m in L['markers'] if m[1]=='key']
    for i,g in enumerate(L['gates']):
      regions.append({'id':'gate%d'%i,'cells':g['cells'],'t':TOK.index(g['toy']),'n':g['count'],'key':bool(keys) and i==0})
    goals=[]
    for t,num in L['goals']:
      if t in TOK:goals.append({'k':'piece','t':TOK.index(t),'n':num,'img':t})
      elif t in GOALK:goals.append({'k':GOALK[t],'n':num,'img':t})
      elif t in ASSET2KIND:goals.append({'k':'obj','tok':ASSET2KIND[t],'n':num,'img':t})
      else:problems.append((n,'UNSUPPORTED goal',t))
    known={'key','dispenser','launcher','delivery','exit','portal_out','portal_in','spread'}
    for m in L['markers']:
      if m[1] not in known:problems.append((n,'NEEDS ENGINE WORK: marker',m))
    if any(m[1] in('delivery','exit') for m in L['markers']) and not dl:problems.append((n,'delivery markers without binding'))
    out.append({'ch':L['chapter_number']-1,'j':(n-1)%10,'n':n,'tier':'E','type':L['type'],'kind':L['kind'],'shape':'v5','moves':L['moves'],
      'rows':[''.join(r) for r in rows],'grid':[''.join(g) for g in grid],'goals':goals,'spawn':spawn,'objs':objs,
      'floor':[[f['cell'][0],f['cell'][1],f['hp']] for f in L['floor']],'ice':[[f['cell'][0],f['cell'][1],f['hp']] for f in L['ice']],
      'fences':[[e[0],e[1]] for e in L['edges']],'keys':[[m[0][0],m[0][1],0] for m in keys],
      'portals':[[o[0],i[0],o[2]] for o in L['markers'] if o[1]=='portal_out' for i in L['markers'] if i[1]=='portal_in' and i[2]==o[2]],'spread':[m[0] for m in L['markers'] if m[1]=='spread'],**({'keyGoal':B['key_marker_goal_credit'].replace('_ready',''),'keyImg':B['key_marker_goal_credit']} if B.get('key_marker_goal_credit') else {}),'dispensers':[m[0] for m in L['markers'] if m[1]=='dispenser'],'launchers':[m[0] for m in L['markers'] if m[1]=='launcher'],
      'exitCells':[dl['exit']] if dl else None,'pathCells':dl['path_cells'] if dl else None,'payload':dl['kind'] if dl else None,'payloadImg':dl['asset'] if dl else None,
      'fillToy':fuel,'crateDmg':crateDmg,'regions':regions,'name':L['name'],'tag':L['tag'],'pal':L['pal'],'scenery':None,'pilot':True,'v5':True,'hint':None,
      'bg':BG.get(str(L['chapter_number']),{}).get('background_file','').replace('Good_Boy_Bobo_','').replace('_Background.png','') or None})
json.dump(out,open(OUT,'w'),separators=(',',':'))
print(len(out),'levels;',len(problems),'problems');[print(' ',p) for p in problems]
