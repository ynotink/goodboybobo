import json
exec(open('/tmp/gb2shot.py').read().split("lv=sys.argv[1]")[0])
G=json.load(open('/tmp/groups.json'));B=json.load(open('/tmp/sbg.json'))['B']
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={"width":375,"height":667},service_workers='block')
  ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
  ctx.add_init_script("try{localStorage.setItem('gbb_lifeprev','1')}catch(e){}")
  pg=ctx.new_page();pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv=224');time.sleep(5);pg.mouse.click(185,477);time.sleep(2)
  r=pg.evaluate("""([G,B])=>{const host=document.getElementById('pcs'),out=[];
   for(const multi of [0,1])for(const ks of G){const sc=[];let worst=1e9;
    for(const k of ks){const d=document.createElement('div');d.className='pc'+(multi?' pobj':'');const cs=parseFloat(getComputedStyle(document.getElementById('tiles')).width)/8;
     d.style.cssText=`position:absolute;left:0;top:0;width:${multi?2*cs:cs}px;height:${multi?2*cs:cs}px`;const im=document.createElement('img');im.setAttribute('src','a/v5/'+k+'.webp');d.appendChild(im);host.appendChild(d);GBPILOT.fitImg(im);
     const [l,t,w,h,NW,NH]=B[k],z=parseFloat(im.style.width)/NW,x0=parseFloat(im.style.left)+l*z,y0=parseFloat(im.style.top)+t*z,W=parseFloat(d.style.width);
     worst=Math.min(worst,x0,y0,W-(x0+w*z),W-(y0+h*z));sc.push(z);d.remove()}
    out.push([ks[0],multi,Math.max(...sc)/Math.min(...sc),Math.round(worst*100)/100])}return out}""",[G,B])
  bad=[x for x in r if x[2]>1.0001 or x[3]<0]
  print('checked',len(r),'object/size combos; scale spread max',round(max(x[2] for x in r),5),'min margin to cell edge px',min(x[3] for x in r),'problems',bad)
  b.close()
