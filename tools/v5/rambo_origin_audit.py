import sys,time,json
exec(open('/tmp/gb2shot_t.py').read().split("lv=sys.argv[1]")[0])
PICK=open('/tmp/clip.py').read().split('PICK="""')[1].split('"""')[0]
lv=int(sys.argv[1]);sz=sys.argv[2]
W,H,cl=(375,667,(185,477)) if sz=='SE' else (393,852,(196,577))
SAMP="""()=>{const Z=(()=>{const e=[...document.querySelectorAll('img')].find(i=>/Rambo_Happy/.test(i.src));const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})();window.__Z=Z;
const known=new WeakSet();document.querySelectorAll('*').forEach(e=>known.add(e));const T=new Map();window.__T=T;let ph='play';window.__ph=p=>ph=p;
const inZ=(x,y)=>x>Z[0]&&x<Z[2]&&y>Z[1]&&y<Z[3];
setInterval(()=>{for(const e of document.querySelectorAll('#app *,body>*')){if(known.has(e))continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;
 const s=String(e.getAttribute&&e.getAttribute('src')||'').split('/').pop().split('?')[0];if(/rambo/i.test(s))continue;if(e.closest&&e.closest('#g3pop,#tiles,#pcs'))continue;
 const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity===0)continue;
 const x=r.left+r.width/2,y=r.top+r.height/2;let t=T.get(e);if(!t){t={id:(e.tagName+'.'+String(e.className).slice(0,24)+'|'+s),ph,x0:x,y0:y,inZ:0,big:r.width>W*0.8,n:0,mv:0};T.set(e,t)}
 t.n++;if(Math.hypot(x-t.x0,y-t.y0)>8)t.mv=1;if(inZ(x,y))t.inZ++}},16)}""".replace('W*0.8',str(W*0.8))
REPORT="""()=>{const Z=window.__Z,inZ=(x,y)=>x>Z[0]&&x<Z[2]&&y>Z[1]&&y<Z[3];const out={};for(const [e,t] of window.__T){if(t.big)continue;const k=t.id+'@'+t.ph;const o=out[k]||(out[k]={n:0,orig:0,cross:0,mv:0});o.n++;if(inZ(t.x0,t.y0))o.orig++;if(t.inZ)o.cross++;if(t.mv)o.mv++}return JSON.stringify({Z,out})}"""
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={"width":W,"height":H},service_workers='block')
  ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
  pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv={lv}');pg.wait_for_timeout(5000);pg.mouse.click(*cl);pg.wait_for_timeout(3000);pg.evaluate(SAMP)
  idle=lambda:pg.evaluate("new Promise(r=>{const t0=Date.now();const t=setInterval(()=>{if(!S.busy||Date.now()-t0>8000){clearInterval(t);r()}},80)})")
  for k in range(6):
    idle();pg.evaluate(PICK,'null');pg.wait_for_timeout(1200)
  # boosters (counts topped up in memory only for this test page)
  pg.evaluate("__ph('boosters');SAVE.boost=[3,3,3,3]")
  for js in ["useBooster(0);tapCell(S.cells.flat().filter(c=>c&&c.p)[20])",
             "useBooster(1);const c=S.cells.flat().filter(c=>c&&c.p);tapCell(c[30]);setTimeout(()=>tapCell(cellAt(c[30].r,c[30].c+1)||c[31]),300)",
             "useBooster(2);tapCell(S.cells.flat().filter(c=>c&&c.p)[25])","useBooster(3)"]:
    idle();pg.evaluate("()=>{"+js+"}");pg.wait_for_timeout(2500)
  # specials made directly on the board, then matched
  pg.evaluate("__ph('specials')")
  for sp in ['row','col','bomb','rainbow','flyer']:
    idle();ok=pg.evaluate("sp=>{const c=S.cells.flat().filter(c=>c&&c.p&&!c.p.sp);const x=c[Math.floor(c.length/2)];x.p.sp=sp;if(sp==='rainbow')x.p.t=-1;drawPiece(x.p);return true}",sp)
    for _ in range(3):
      idle();pg.evaluate(PICK,'null');pg.wait_for_timeout(1000)
  pg.evaluate("__ph('win')");idle()
  pg.evaluate("(()=>{const b=[...document.querySelectorAll('button,div,a,span')].find(e=>e.textContent.trim()==='Test win');if(b)b.click();else{S.goals.forEach(g=>g.left=0);}})()")
  pg.wait_for_timeout(16000)
  print("phase done",flush=True);r=json.loads(pg.evaluate(REPORT));b.close()
print('Rambo zone',[round(v) for v in r['Z']],'errors',errs)
flag={k:v for k,v in r['out'].items() if v['orig'] or v['cross']}
print('FLAGGED',json.dumps(flag,indent=0))
print('all effect kinds:',len(r['out']));print('\n'.join(f"{k} {v}" for k,v in sorted(r['out'].items())))
