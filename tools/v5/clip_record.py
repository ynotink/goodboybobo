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
  ctx.add_init_script("try{localStorage.setItem('gbb_lifeprev','1')}catch(e){}")
  pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  os.makedirs(vd,exist_ok=True);frames=[];cdp=ctx.new_cdp_session(pg)
  def onf(ev):
    import base64
    fn=f'{vd}/f{len(frames):05d}.jpg';open(fn,'wb').write(base64.b64decode(ev['data']));frames.append((fn,ev['metadata']['timestamp']))
    try:cdp.send('Page.screencastFrameAck',{'sessionId':ev['sessionId']})
    except Exception:pass
  cdp.on('Page.screencastFrame',onf)
  pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv={lv}');time.sleep(5);pg.mouse.click(*cl);time.sleep(2.5)
  cdp.send('Page.startScreencast',{'format':'jpeg','quality':85,'maxWidth':W*2,'maxHeight':H*2,'everyNthFrame':1})
  pg.evaluate("[...document.querySelectorAll('button,div,a,span')].filter(e=>['V5 levels','Retry','Exit V5','Test win','Pop preview','Preview'].includes(e.textContent.trim())).forEach(e=>e.style.visibility='hidden')")
  log=[]
  for k in range(K):
    for _ in range(40):
      if not pg.evaluate("S.busy"):break
      time.sleep(.2)
    if pg.evaluate("S.over"):break
    log.append(pg.evaluate(PICK,pref));time.sleep(1.6)
  time.sleep(2.5);st=pg.evaluate("JSON.stringify({moves:S.moves,goals:S.goals.map(g=>[g.k,g.tok||g.t,g.left]),regions:(S.regions||[]).map(R=>[R.id,R.left,!!R.open]),disp:(S.disp||[]).map(m=>m.n+'/'+3+(m.pend?'*':'')),launch:(S.launch||[]).map(m=>m.n)})")
  try:cdp.send('Page.stopScreencast')
  except Exception:pass
  ctx.close();b.close()
os.makedirs('/home/claude/g24/b2/clips',exist_ok=True)
with open(vd+'/list.txt','w') as f:
  for i,(fn,t) in enumerate(frames):
    d=(frames[i+1][1]-t) if i+1<len(frames) else .5
    f.write(f"file '{fn}'\nduration {max(d,0.001):.4f}\n")
  f.write(f"file '{frames[-1][0]}'\n")
os.system(f'ffmpeg -loglevel error -y -f concat -safe 0 -i {vd}/list.txt -vsync cfr -r 30 -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" /home/claude/g24/b2/clips/{name}.mp4')
print(json.dumps({'name':name,'moves':log,'end':json.loads(st),'errors':errs}))
