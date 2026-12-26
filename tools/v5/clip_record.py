import sys,json,os,glob,shutil
exec(open('/tmp/gb2shot_t.py').read().split("lv=sys.argv[1]")[0])
# usage: clip.py LV SZ MOVES OUTNAME PREFJS
lv=int(sys.argv[1]);sz=sys.argv[2];K=int(sys.argv[3]);name=sys.argv[4];pref=sys.argv[5] if len(sys.argv)>5 else 'null'
W,H,cl=(375,667,(185,477)) if sz=='SE' else (393,852,(196,577))
vd='/tmp/vid_'+name;shutil.rmtree(vd,ignore_errors=True)
PICK="""(pref)=>{const R=S.R,C=8,mv=x=>x&&!x.b&&x.p&&!x.p.tied&&!(x.p.carrot&&S.lv.v5);const all=[];
for(let r=0;r<R;r++)for(let c=0;c<C;c++){const a=cellAt(r,c);if(!mv(a))continue;for(const [dr,dc] of [[0,1],[1,0]]){const b=cellAt(r+dr,c+dc);if(!mv(b)||fenced(a,b))continue;
 let ok=a.p.sp||b.p.sp;if(!ok){[a.p,b.p]=[b.p,a.p];ok=localMatch(a)||localMatch(b);[a.p,b.p]=[b.p,a.p]}if(ok)all.push([a,b])}}
if(!all.length)return 'none';let best=all[Math.floor(Math.random()*all.length)];
if(pref){const f=new Function('a','b','S',pref);let bs=-1e9;for(const m of all){const s=f(m[0],m[1],S)+Math.random()*.01;if(s>bs){bs=s;best=m}}}
trySwap(best[0],best[1]);return best[0].r+','+best[0].c+'>'+best[1].r+','+best[1].c}"""
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={"width":W,"height":H},device_scale_factor=2,service_workers='block')
  ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
  ctx.add_init_script("try{localStorage.setItem('gbb_lifeprev','1')}catch(e){}"+(";window.GBB_FX_LEGACY=true" if os.environ.get('LEGACY') else ""))
  pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  os.makedirs(vd,exist_ok=True);frames=[];cdp=ctx.new_cdp_session(pg)
  def onf(ev):
    import base64
    fn=f'{vd}/f{len(frames):05d}.jpg';open(fn,'wb').write(base64.b64decode(ev['data']));frames.append((fn,ev['metadata']['timestamp']))
    try:cdp.send('Page.screencastFrameAck',{'sessionId':ev['sessionId']})
    except Exception:pass
  if os.environ.get('SLOW'):
    cdp.send('Animation.enable');cdp.send('Animation.setPlaybackRate',{'playbackRate':float(os.environ['SLOW'])})
  def cap(sec):
    t_end=time.time()+sec
    while time.time()<t_end:
      fn=f'{vd}/f{len(frames):05d}.jpg';pg.screenshot(path=fn,type='jpeg',quality=85,scale=os.environ.get('SCALE','css'));frames.append((fn,time.time()))
  pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv={lv}');time.sleep(5);pg.mouse.click(*cl);time.sleep(2.5)
  pg.evaluate("[...document.querySelectorAll('button,div,a,span')].filter(e=>['V5 levels','Retry','Exit V5','Test win','Pop preview','Preview'].includes(e.textContent.trim())).forEach(e=>e.style.visibility='hidden')")
  log=[]
  if os.environ.get('TESTWIN'):
    cap(1.0);pg.evaluate("(()=>{const b=[...document.querySelectorAll('button,div,a,span')].find(e=>e.textContent.trim()==='Test win');if(b){b.click();b.style.visibility='hidden'}})()");cap(8)
  if os.environ.get('BOOST'):
    bi,br,bc=[int(x) for x in os.environ['BOOST'].split(',')]
    for rep in range(int(os.environ.get('BOOSTN','1'))):
      for _ in range(40):
        if not pg.evaluate('S.busy'):break
        time.sleep(.2)
      bx=pg.evaluate(f"(()=>{{const b=document.querySelectorAll('#g3 .bs')[{bi}].getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}})()");pg.mouse.click(*bx);cap(.8)
      cx=pg.evaluate(f"(()=>{{const t=document.getElementById('tiles').getBoundingClientRect(),c=t.width/8;return [t.left+({bc}+.5)*c,t.top+({br}+.5)*c]}})()");pg.mouse.click(*cx);cap(2.5)
      log.append(f'booster{bi}@{br},{bc}')
  for k in range(K):
    for _ in range(40):
      if not pg.evaluate("S.busy"):break
      cap(.2)
    if pg.evaluate("S.over"):break
    if os.environ.get('STOPGOAL') and pg.evaluate("(t)=>S.goals.some(g=>(g.tok===t)&&g.left<=0)",os.environ['STOPGOAL']):time.sleep(1.5);break
    mv=pg.evaluate(PICK,pref);cap(1.6)
    for _ in range(40):
      if not pg.evaluate('S.busy'):break
      cap(.2)
    log.append(mv+' '+pg.evaluate("S.goals.map(g=>(g.tok||g.k)+':'+g.left).join(',')+' fill:'+(S.objs||[]).filter(o=>o.mode==='fill').map(o=>o.total-o.fill).join('/')+' payload@'+(S.cells.flat().filter(c=>c&&c.p&&c.p.carrot).map(c=>c.r+','+c.c).join('|')||'none')"))
  cap(2.0);st=pg.evaluate("JSON.stringify({fx:{streaks:S.streaks||0,bombs:S.bombs||0,pulses:S.portPulses||0,splash:S.splashN||0,lc:S.levelClearShown||0,glint:(S.regions||[]).map(R=>R.glinted||0),shots:(S.launch||[]).map(m=>m.shots||0),rel:(S.disp||[]).map(m=>m.releases||0)},moves:S.moves,goals:S.goals.map(g=>[g.k,g.tok||g.t,g.left]),regions:(S.regions||[]).map(R=>[R.id,R.left,!!R.open]),disp:(S.disp||[]).map(m=>m.n+'/'+3+(m.pend?'*':'')),launch:(S.launch||[]).map(m=>m.n)})")
  ctx.close();b.close()
os.makedirs(os.environ.get('CLIPDIR','/home/claude/g24/b2/clips'),exist_ok=True)
with open(vd+'/list.txt','w') as f:
  for i,(fn,t) in enumerate(frames):
    d=(frames[i+1][1]-t) if i+1<len(frames) else .5
    f.write(f"file '{fn}'\nduration {max(d,0.001):.4f}\n")
  f.write(f"file '{frames[-1][0]}'\n")
os.system(f'ffmpeg -loglevel error -y -f concat -safe 0 -i {vd}/list.txt -vsync cfr -r 30 -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" '+os.environ.get('CLIPDIR','/home/claude/g24/b2/clips')+f'/{name}.mp4')
print(json.dumps({'name':name,'moves':log,'end':json.loads(st),'errors':errs}))
