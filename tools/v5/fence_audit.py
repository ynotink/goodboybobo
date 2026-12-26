import sys,json
exec(open('/tmp/gb2shot_t.py').read().split("lv=sys.argv[1]")[0])
LV=[int(x) for x in sys.argv[2].split(',')];SZ=sys.argv[1];OUT=sys.argv[3]
vp={'Tall':(393,852,3,(196,577)),'SE':(375,667,2,(185,477))}[SZ]
JS="""(()=>{const S=window.S_(),t=document.getElementById('tiles').getBoundingClientRect(),cs=t.width/8,W=innerWidth,H=innerHeight;
const rails=[...document.querySelectorAll('.v5fence:not(.v5post)')],posts=[...document.querySelectorAll('.v5post')];
const V=new Set();(S.lv.fences||[]).forEach(([a,b])=>{if(a[0]!==b[0]){const r=Math.max(a[0],b[0]),c=a[1];V.add(r+','+c);V.add(r+','+(c+1))}else{const c=Math.max(a[1],b[1]),r=a[0];V.add(r+','+c);V.add((r+1)+','+c)}});
let off=0,outside=0;posts.forEach(p=>{const q=p.getBoundingClientRect(),cx=(q.left+q.width/2-t.left)/cs,cy=(q.top+q.height/2-t.top)/cs;const k=Math.round(cy)+','+Math.round(cx);if(!V.has(k)||Math.abs(cx-Math.round(cx))>.02||Math.abs(cy-Math.round(cy))>.02)off++;if(q.left<0||q.right>W||q.top<0||q.bottom>H)outside++});
const old=document.querySelectorAll('img[src*="fence_horizontal_intact"],img[src*="fence_vertical_intact"]').length;
return JSON.stringify({edges:(S.lv.fences||[]).length,rails:rails.length,vertices:V.size,posts:posts.length,postsOffVertex:off,outside,oldFenceImgs:old})})()"""
out=open(OUT,'a')
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={"width":vp[0],"height":vp[1]},device_scale_factor=vp[2],service_workers='block')
  ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
  ctx.add_init_script("try{localStorage.setItem('gbb_lifeprev','1')}catch(e){}")
  for n in LV:
    try:
      pg=ctx.new_page();pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv={n}');time.sleep(4);pg.mouse.click(*vp[3]);time.sleep(2.5)
      r=json.loads(pg.evaluate(JS));pg.screenshot(path=f'/home/claude/g24/b2/fences/{SZ}_L{n:03d}.png',type='jpeg',quality=85)
      out.write(json.dumps({'sz':SZ,'lv':n,**r})+'\n');out.flush();pg.close()
    except Exception as e:out.write(json.dumps({'sz':SZ,'lv':n,'err':str(e)[:200]})+'\n');out.flush()
  b.close()
