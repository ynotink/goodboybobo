exec(open('/tmp/gb2shot.py').read().split("lv=sys.argv[1]")[0])
import json
D=json.load(open('/tmp/inv_items.json'))
PALS={'light_blue':('#527DA4','#7099BE','#76A0C5'),'dark_lavender':('#796B9A','#8B80AE','#9287B5')}
JS=r"""(async(arg)=>{const {D,pal,title}=arg;const cs=CS_();document.documentElement.style.overflow='visible';document.body.style.overflow='visible';
document.querySelectorAll('body>*').forEach(e=>e.style.visibility='hidden');
const W=393,colW=Math.floor(W/5),root=document.createElement('div');root.style.cssText=`display:block!important;position:absolute;left:0;top:0;width:${W}px;background:${pal[0]};visibility:visible;z-index:99999;font:600 7px system-ui;color:#fff`;document.body.appendChild(root);
const h=document.createElement('div');h.textContent=title+' — cell '+cs.toFixed(1)+' pt (game fitImg, 86% / 93% of cell)';h.style.cssText='padding:6px 6px;font:800 10px system-ui';root.appendChild(h);
const sec=async(name,list,two)=>{const t=document.createElement('div');t.textContent=name;t.style.cssText='padding:6px 6px 2px;font:800 9px system-ui;background:rgba(0,0,0,.25)';root.appendChild(t);
 const g=document.createElement('div');g.style.cssText='display:flex;flex-wrap:wrap;padding:4px 0';root.appendChild(g);
 for(const it of list){const slot=document.createElement('div');const n=(two&&it.sz===2)?2:1;slot.style.cssText=`width:${n===2?colW*2:colW}px;display:flex;flex-direction:column;align-items:center;margin:3px 0`;
  const pc=document.createElement('div');pc.className='pc'+(n===2?' pobj':'');pc.style.cssText=`position:relative;width:${cs*n}px;height:${cs*n}px;overflow:hidden;background:${pal[1]};border-radius:3px`;
  if(n===2){pc.style.width=(2*cs)+'px';pc.style.height=(2*cs)+'px';pc.style.background=`conic-gradient(${pal[1]} 25%,${pal[2]} 0 50%,${pal[1]} 0 75%,${pal[2]} 0)`;pc.style.backgroundSize=`${2*cs}px ${2*cs}px`}
  const im=document.createElement('img');im.src='a/v5/'+it.key+'.webp';pc.appendChild(im);slot.appendChild(pc);
  const lb=document.createElement('div');lb.textContent=it.key+(it.first?' (L'+it.first+')':'');lb.style.cssText='width:100%;text-align:center;word-break:break-all;line-height:1.15;margin-top:2px;text-shadow:0 1px 1px rgba(0,0,0,.6)';slot.appendChild(lb);g.appendChild(slot);
  await new Promise(r=>{if(im.complete)r();else{im.onload=r;im.onerror=r}});GBPILOT.fitImg(im)}};
await sec('Core toys and blasts',D.toys.map(k=>({key:k})),false);
await sec('Blockers and overlays (sprite in a plain cell)',D.blk.map(k=>({key:k})),false);
await sec('1×1 story objects (all states)',D.items.filter(i=>i.sz===1),false);
await sec('2×2 story objects (all states)',D.items.filter(i=>i.sz===2),true);
document.body.style.height=root.offsetHeight+'px';return [Math.max(root.scrollHeight,root.getBoundingClientRect().height,root.lastChild.getBoundingClientRect().bottom),cs,getComputedStyle(root).display]})"""
with sync_playwright() as p:
  b=p.chromium.launch()
  for name,pal in PALS.items():
    ctx=b.new_context(viewport={"width":393,"height":852},device_scale_factor=3,service_workers='block')
    ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
    ctx.add_init_script("try{localStorage.setItem('gbb_lifeprev','1')}catch(e){}")
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv=1');time.sleep(5);pg.mouse.click(196,577);time.sleep(2)
    r=pg.evaluate(JS,{'D':D,'pal':pal,'title':'Good Boy Bobo V5 live sprites — '+name.replace('_',' ')+' board'});time.sleep(1)
    print('r',r,flush=True)
    pg.set_viewport_size({"width":393,"height":int(r[0])+4})
    time.sleep(1);pg.screenshot(path=f'/home/claude/g24/inv/Objects_{name}.png',clip=dict(x=0,y=0,width=393,height=r[0]))
    print(name,r,errs[:3]);ctx.close()
  b.close()
