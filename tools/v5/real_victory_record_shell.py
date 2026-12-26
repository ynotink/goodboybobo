import sys,os,base64,time,subprocess,shutil,json
exec(open('/tmp/gb2shot_t.py').read().split("lv=sys.argv[1]")[0])
import random as _r;H2=_r.randint(20000,29000);_srv=subprocess.Popen(['node','/home/claude/h2/h2.js',os.environ.get('GBROOT','/home/claude/goodboybobo'),str(H2)]);time.sleep(1.2)
PICK=open('/tmp/clip.py').read().split('PICK="""')[1].split('"""')[0]
# Real V5 victory, current default V5 test build (no preview flags, no test buttons used): plays the level, then trims the video to start just before
# the final successful match and end ~2 s after Continue is pressed.  rec_final.py LV SZ MAXMOVES OUT.mp4
lv=int(sys.argv[1]);sz=sys.argv[2];K=int(sys.argv[3]);out=sys.argv[4];DSF=float(os.environ.get('DSF','1.5'))
W,H,cl=(375,667,(185,477)) if sz=='SE' else (393,852,(196,577))
fr=[];marks={};offs=[]
with sync_playwright() as p:
  b=p.chromium.launch(args=[f'--force-device-scale-factor={DSF}']);ctx=b.new_context(viewport={"width":W,"height":H},device_scale_factor=DSF,service_workers='block',ignore_https_errors=True)
  ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
  pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  import urllib.parse as _u
  url=f'https://127.0.0.1:{H2}/index.html?start='+_u.quote(f'game_new.html?v5=1&lv={lv}',safe='');pg.goto(url);pg.wait_for_timeout(7000)
  G=[f for f in pg.frames if 'game_new' in f.url and 'v5=1' in f.url][0]
  def fr_off():
    return pg.evaluate("(()=>{const f=[...document.querySelectorAll('iframe')].find(f=>/game_new/.test(f.src)&&!f.classList.contains('off'));const r=f.getBoundingClientRect();return [r.left,r.top]})()")
  build=G.evaluate("JSON.stringify({v5x:window.GBB_V5X,legacy:!!window.GBB_FX_LEGACY,lifeprev:(()=>{try{return localStorage.getItem('gbb_lifeprev')}catch(e){return 'n/a'}})(),campaign:[...document.scripts].map(s=>s.src).find(s=>/campaign_v5/.test(s)).split('/').pop()})")
  cdp=ctx.new_cdp_session(pg)
  def onf(ev):
    fr.append((ev['data'],ev['metadata']['timestamp']));offs.append(time.time()-ev['metadata']['timestamp'])
    try:cdp.send('Page.screencastFrameAck',{'sessionId':ev['sessionId']})
    except Exception:pass
  cdp.on('Page.screencastFrame',onf)
  hide="[...document.querySelectorAll('button,div,a,span')].filter(e=>['V5 levels','Retry','Exit V5','Test win','Pop preview','Preview','REVIEW ▾'].includes(e.textContent.trim())).forEach(e=>e.style.visibility='hidden')"
  start=lambda:cdp.send('Page.startScreencast',{'format':'jpeg','quality':84,'maxWidth':int(W*DSF),'maxHeight':int(H*DSF),'everyNthFrame':1})
  w=lambda s:pg.wait_for_timeout(int(s*1000))
  G.evaluate(hide);start();w(1.0);pg.mouse.click(cl[0]+fr_off()[0],cl[1]+fr_off()[1]);w(2.5);G.evaluate(hide)
  last=None
  for k in range(K):
    for _ in range(80):
      if not G.evaluate('S.busy'):break
      w(.15)
    if G.evaluate('S.over'):break
    t=time.time();mv=G.evaluate(PICK,os.environ.get('PREF','null'));
    if mv=='none':break
    last=t;w(.5)
    if G.evaluate('S.over'):marks['final']=t
  if 'final' not in marks:marks['final']=last
  G.evaluate("new Promise(r=>{const ok=()=>{const i=document.querySelector('#g3pop img.pic');return i&&/Level_Clear/.test(i.src)};if(ok())return r();const t=setInterval(()=>{if(ok()){clearInterval(t);r()}},30)})")
  marks['card']=time.time();w(3.2)
  st=G.evaluate("JSON.stringify({moves:S.moves,lc:S.levelClearShown||0,trails:S.trails||0,conf:S.lcConfetti||0,cues:S.bonusCues||0,streaks:S.streaks||0,stars:(document.querySelector('#g3pop .pic')||{}).src,rmb:document.querySelectorAll('.rmb,.rmw').length,v2pop:!!document.querySelector('#v2pop.on'),bonesBefore:window.Eco?Eco.bones():null})")
  bx=G.evaluate("(()=>{const e=document.querySelector('#g3pop [aria-label=\"Continue\"]');const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
  o=fr_off();marks['cont']=time.time();pg.mouse.click(bx[0]+o[0],bx[1]+o[1])
  for _ in range(40):
    w(.25)
    if pg.evaluate("(()=>{const f=[...document.querySelectorAll('iframe')].find(f=>!f.classList.contains('off'));return f?f.src:''})()").find('game_new')<0:break
  marks['nav']=time.time()
  w(5.0);after_url=pg.evaluate("(()=>{const f=[...document.querySelectorAll('iframe')].find(f=>!f.classList.contains('off'));return f?f.src:''})()");marks['end']=time.time()
  try:cdp.send('Page.stopScreencast')
  except Exception:pass
  ctx.close();b.close()
off=min(offs);print('clock offset',round(off,2));t0=marks['final']-off-0.4;t1=marks['end']-off
sel=[(d,t) for d,t in fr if t0<=t<=t1]
d='/tmp/rf_'+os.path.basename(out);shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
with open(d+'/list.txt','w') as f:
  for i,(data,t) in enumerate(sel):
    fn=f'{d}/f{i:05d}.jpg';open(fn,'wb').write(base64.b64decode(data))
    dur=(sel[i+1][1]-t) if i+1<len(sel) else .3
    f.write(f"file '{fn}'\nduration {max(.001,dur):.4f}\n")
  f.write(f"file '{fn}'\n")
span=sel[-1][1]-sel[0][1]
print(json.dumps({'build':json.loads(build),'frames':len(sel),'span':round(span,1),'fps':round(len(sel)/span,1),'state':json.loads(st),'polish':'v16','after_continue':after_url.split('127.0.0.1')[1][6:],'errors':errs,'final_to_card':round(marks['card']-marks['final'],1),'final_to_cont':round(marks['cont']-marks['final'],1),'cont_to_nav':round(marks['nav']-marks['cont'],1)}))
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',d+'/list.txt','-vf','fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)

_srv.kill()
