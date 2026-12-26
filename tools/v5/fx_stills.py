import sys,json,os,time
exec(open('/tmp/gb2shot_t.py').read().split("lv=sys.argv[1]")[0])
lv=int(sys.argv[1]);sz=sys.argv[2];K=int(sys.argv[3]);name=sys.argv[4];pref=sys.argv[5] if len(sys.argv)>5 else 'null'
W,H,dpr,cl=(375,667,2,(185,477)) if sz=='SE' else (393,852,3,(196,577))
OUT=os.environ.get('OUTDIR','/home/claude/g24/b3/stills');os.makedirs(OUT,exist_ok=True)
PICK=open('/tmp/clip.py').read().split('PICK="""')[1].split('"""')[0]
OBS="""(()=>{window.__fxq=[];const seen=new WeakSet();const kind=n=>{if(n.classList.contains('v5lc'))return 'levelclear';if(n.classList.contains('v5fx3clip'))return n.querySelector('div[style*=streak]')?'streak':(n.querySelector('img')?'mudsplash':'clip');const s=(n.getAttribute('src')||'');return (s.split('/').pop()||'').replace('.png','')};
 new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(!n.classList||seen.has(n))continue;if(!(n.classList.contains('v5fx3')||n.classList.contains('v5fx3clip')||n.classList.contains('v5lc')))continue;seen.add(n);
  const k=kind(n);setTimeout(()=>{if(!n.isConnected)return;const an=[n,...n.querySelectorAll('*')].flatMap(e=>e.getAnimations?e.getAnimations():[]);an.forEach(a=>{try{const d=a.effect.getTiming().duration;a.pause();if(typeof d==='number')a.currentTime=d*.4}catch(e){a.pause()}});const r=n.getBoundingClientRect();window.__fxq.push({k,r:[r.left,r.top,r.width,r.height],id:Math.random()});n.__an=an;window.__fxn=window.__fxn||[];window.__fxn.push(n)},k==='levelclear'?420:k==='fx_launcher_trail'?120:90)}}).observe(document.body,{childList:true,subtree:true})})()"""
RES="(()=>{(window.__fxn||[]).forEach(n=>(n.__an||[]).forEach(a=>{try{a.play()}catch(e){}}));window.__fxn=[];window.__fxq=[]})()"
got={};
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={"width":W,"height":H},device_scale_factor=dpr,service_workers='block')
  ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
  ctx.add_init_script("try{localStorage.setItem('gbb_lifeprev','1')}catch(e){}")
  pg=ctx.new_page();pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv={lv}');time.sleep(5);pg.mouse.click(*cl);time.sleep(2.5)
  pg.evaluate("[...document.querySelectorAll('button,div,a,span')].filter(e=>['V5 levels','Retry','Exit V5','Pop preview','Preview'].includes(e.textContent.trim())).forEach(e=>e.style.visibility='hidden')")
  pg.evaluate(OBS)
  def drain(t):
    end=time.time()+t
    while time.time()<end:
      q=pg.evaluate("window.__fxq||[]")
      if q:
        pg.screenshot(path=f'{OUT}/_full.png')
        from PIL import Image
        im=Image.open(f'{OUT}/_full.png')
        for e in q:
          k=e['k'];got[k]=got.get(k,0)+1
          if got[k]>3:continue
          x,y,w,h=e['r'];m=max(w,h)*.35+40
          box=(int(max(0,(x-m)*dpr)),int(max(0,(y-m)*dpr)),int(min(W,(x+w+m))*dpr),int(min(H,(y+h+m))*dpr))
          im.crop(box).save(f'{OUT}/{name}_{k}_{got[k]}.png');im.save(f'{OUT}/{name}_{k}_{got[k]}_full.jpg',quality=88)
        pg.evaluate(RES)
      time.sleep(.03)
  if os.environ.get('TESTWIN'):
    drain(1);pg.evaluate("(()=>{const b=[...document.querySelectorAll('button,div,a,span')].find(e=>e.textContent.trim()==='Test win');if(b){b.click();b.style.visibility='hidden'}})()");drain(8)
  if os.environ.get('BOOST'):
    bi,br,bc=[int(x) for x in os.environ['BOOST'].split(',')]
    bx=pg.evaluate(f"(()=>{{const b=document.querySelectorAll('#g3 .bs')[{bi}].getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}})()");pg.mouse.click(*bx);drain(.8)
    cx=pg.evaluate(f"(()=>{{const t=document.getElementById('tiles').getBoundingClientRect(),c=t.width/8;return [t.left+({bc}+.5)*c,t.top+({br}+.5)*c]}})()");pg.mouse.click(*cx);drain(3)
  for k in range(K):
    for _ in range(40):
      if not pg.evaluate('S.busy'):break
      drain(.2)
    if pg.evaluate('S.over'):drain(3);break
    pg.evaluate(PICK,pref);drain(1.6)
  b.close()
print(json.dumps({'name':name,'stills':got}))
