import sys,json
exec(open('/tmp/gb2shot_t.py').read().split("lv=sys.argv[1]")[0])
OUT=sys.argv[1];LEG=len(sys.argv)>2
with sync_playwright() as p:
  b=p.chromium.launch()
  for sz,W,H,dpr,cl in (('Tall',393,852,3,(196,577)),('SE',375,667,2,(185,477))):
    ctx=b.new_context(viewport={"width":W,"height":H},device_scale_factor=dpr,service_workers='block')
    ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
    ctx.add_init_script("try{localStorage.setItem('gbb_lifeprev','1')}catch(e){}"+(";window.GBB_FX_LEGACY=true" if LEG else ""))
    pg=ctx.new_page();pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv=12');time.sleep(5);pg.mouse.click(*cl);time.sleep(3)
    res=[]
    for ci in range(50):
      pg.evaluate(f"(()=>{{const b=document.getElementById('chb');b.classList.remove('on');chapterBanner({ci})}})()");time.sleep(1.2)
      r=pg.evaluate("(()=>{const p=document.querySelector('#chb .pl'),r=p.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(v=>Math.round(v*10)/10)})()")
      res.append([ci+1,r]);pg.screenshot(path=f'{OUT}/{sz}_ch{ci+1:02d}.png',clip={'x':0,'y':max(0,r[1]-12),'width':W,'height':r[3]-r[1]+24});time.sleep(1.1)
    json.dump(res,open(f'{OUT}/{sz}_rects.json','w'));print(sz,'min left',min(x[1][0] for x in res),'max right',max(x[1][2] for x in res),'W',W)
    ctx.close()
  b.close()
