import sys,os,json,base64,time,subprocess,shutil
exec(open('/tmp/gb2shot_t.py').read().split("lv=sys.argv[1]")[0])
PICK=open('/tmp/clip.py').read().split('PICK="""')[1].split('"""')[0]
# rec.py LV SZ MAXMOVES OUT.mp4   env: TESTWIN=n (press Test win after n moves), LEGACY=1, PREF=js, TAIL=sec
lv=int(sys.argv[1]);sz=sys.argv[2];K=int(sys.argv[3]);out=sys.argv[4]
W,H,cl=(375,667,(185,477)) if sz=='SE' else (393,852,(196,577))
fr=[];tw=os.environ.get('TESTWIN')
with sync_playwright() as p:
  b=p.chromium.launch(args=['--force-device-scale-factor='+os.environ.get('DSF','2')]);ctx=b.new_context(viewport={"width":W,"height":H},device_scale_factor=float(os.environ.get('DSF','2')),service_workers='block')
  ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
  ctx.add_init_script("try{localStorage.setItem('gbb_lifeprev','1')}catch(e){}"+(";window.GBB_FX_LEGACY=true" if os.environ.get('LEGACY') else ""))
  pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv={lv}');time.sleep(5)
  cdp=ctx.new_cdp_session(pg)
  def onf(ev):
    fr.append((ev['data'],ev['metadata']['timestamp']))
    try:cdp.send('Page.screencastFrameAck',{'sessionId':ev['sessionId']})
    except Exception:pass
  cdp.on('Page.screencastFrame',onf)
  hide="[...document.querySelectorAll('button,div,a,span')].filter(e=>['V5 levels','Retry','Exit V5','Test win','Pop preview','Preview'].includes(e.textContent.trim())).forEach(e=>e.style.visibility='hidden')"
  pg.evaluate(hide)
  cdp.send('Page.startScreencast',{'format':'jpeg','quality':82,'maxWidth':int(W*float(os.environ.get('DSF','2'))),'maxHeight':int(H*float(os.environ.get('DSF','2'))),'everyNthFrame':1})
  w=lambda s:pg.wait_for_timeout(int(s*1000))
  w(1.2);pg.mouse.click(*cl);w(2.5);pg.evaluate(hide)
  log=[]
  for k in range(K):
    if tw and k==int(tw):break
    for _ in range(60):
      if not pg.evaluate('S.busy'):break
      w(.2)
    if pg.evaluate('S.over'):break
    log.append(pg.evaluate(PICK,os.environ.get('PREF','null')));w(1.0)
  if tw:
    for _ in range(60):
      if not pg.evaluate('S.busy'):break
      w(.2)
    pg.evaluate("(()=>{const b=[...document.querySelectorAll('button,div,a,span')].find(e=>e.textContent.trim()==='Test win');if(b){b.click()}})()")
  w(float(os.environ.get('TAIL','12')))
  st=pg.evaluate("JSON.stringify({over:S.over,moves:S.moves,lc:S.levelClearShown||0,streaks:S.streaks||0,pop:!!document.querySelector('#g3pop .card'),v2pop:!!document.querySelector('#v2pop.on'),rmb:document.querySelectorAll('.rmb,.rmw').length})")
  cdp.send('Page.stopScreencast');ctx.close();b.close()
d='/tmp/rec_'+os.path.basename(out);shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
with open(d+'/list.txt','w') as f:
  for i,(data,t) in enumerate(fr):
    fn=f'{d}/f{i:05d}.jpg';open(fn,'wb').write(base64.b64decode(data))
    dur=(fr[i+1][1]-t) if i+1<len(fr) else .5
    f.write(f"file '{fn}'\nduration {max(.001,dur):.4f}\n")
  f.write(f"file '{fn}'\n")
span=fr[-1][1]-fr[0][1];print('frames',len(fr),'span %.1fs'%span,'fps %.1f'%(len(fr)/span),st,'errors',errs,'log',log)
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',d+'/list.txt','-vf','fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
