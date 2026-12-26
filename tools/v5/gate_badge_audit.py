import sys,json,time
exec(open('/tmp/gb2shot_t.py').read().split("lv=sys.argv[1]")[0])
LV=[int(x) for x in sys.argv[2].split(',')];SZ=sys.argv[1];OUT=sys.argv[3]
vp={'Tall':(393,852,3,(196,577)),'SE':(375,667,2,(185,477))}[SZ]
JS="""(()=>{const W=innerWidth,H=innerHeight,res=[];const t=document.getElementById('tiles').getBoundingClientRect();
const hud=[...document.querySelectorAll('#g3 *')].filter(e=>!e.closest('#board')).map(e=>e.getBoundingClientRect()).filter(r=>r.width>16&&r.height>16&&(r.bottom<=t.top+4||r.top>=t.bottom-4));
const S=window.S_();(S.regions||[]).forEach(R=>{if(!R.el)return;const g=R.el.querySelector('.pl-goal').getBoundingClientRect(),l=R.el.querySelector('.pl-lock').getBoundingClientRect();
 const box={l:Math.min(g.left,l.left),t:Math.min(g.top,l.top),r:Math.max(g.right,l.right),b:Math.max(g.bottom,l.bottom)};
 const ov=r=>Math.max(0,Math.min(box.r,r.right)-Math.max(box.l,r.left))*Math.max(0,Math.min(box.b,r.bottom)-Math.max(box.t,r.top));
 let hudov=0;hud.forEach(r=>hudov=Math.max(hudov,ov(r)));
 const tt=document.getElementById('tiles').getBoundingClientRect(),cz=tt.width/8,rect=Q=>{const rs=Q.cells.map(c=>c.r),cl=Q.cells.map(c=>c.c);return [tt.left+Math.min(...cl)*cz,tt.top+Math.min(...rs)*cz,tt.left+(Math.max(...cl)+1)*cz,tt.top+(Math.max(...rs)+1)*cz]};
 const dist=q=>{const dx=Math.max(q[0]-box.r,box.l-q[2],0),dy=Math.max(q[1]-box.b,box.t-q[3],0);return Math.hypot(dx,dy)};const own=dist(rect(R));const oth=Math.min(1e9,...S.regions.filter(Q=>Q!==R).map(Q=>dist(rect(Q))));
 const rim=R.el.querySelector('.v5rim'),gl=R.el.querySelector('.v5glass');
 res.push({own:Math.round(own*10)/10,other:oth>1e8?null:Math.round(oth*10)/10,rim:!!rim,glass:!!gl,canvas:!!R.el.querySelector('canvas'),id:R.id,box:[box.l,box.t,box.r,box.b].map(v=>Math.round(v*10)/10),edge:Math.min(box.l,box.t,W-box.r,H-box.b),hudov:Math.round(hudov),cost:Math.round(R.badgeCost*100)/100,sc:R.badgeScale})});
const bb=res.map(r=>r.box);res.forEach((r,i)=>{r.pair=0;bb.forEach((q,j)=>{if(i!==j){const a=Math.max(0,Math.min(r.box[2],q[2])-Math.max(r.box[0],q[0]))*Math.max(0,Math.min(r.box[3],q[3])-Math.max(r.box[1],q[1]));r.pair=Math.max(r.pair,Math.round(a))}})});
return JSON.stringify(res)})()"""
out=open(OUT,'a')
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={"width":vp[0],"height":vp[1]},device_scale_factor=vp[2],service_workers='block')
  ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
  ctx.add_init_script("try{localStorage.setItem('gbb_lifeprev','1')}catch(e){}")
  for n in LV:
    try:
      pg=ctx.new_page();pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv={n}');time.sleep(4);pg.mouse.click(*vp[3]);time.sleep(2.5)
      pg.add_style_tag(content='#lpTest,.lptest,[id*=prevbtn]{display:none!important}')
      r=json.loads(pg.evaluate(JS));pg.screenshot(path=f'/home/claude/g24/b2/gates/{SZ}_L{n:03d}.jpg',type='jpeg',quality=85)
      out.write(json.dumps({'sz':SZ,'lv':n,'gates':r})+'\n');out.flush();pg.close()
    except Exception as e:out.write(json.dumps({'sz':SZ,'lv':n,'err':str(e)[:200]})+'\n');out.flush()
  b.close()
