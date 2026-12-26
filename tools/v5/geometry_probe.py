import sys,json
exec(open('/tmp/gb2shot_t.py').read().split("lv=sys.argv[1]")[0])
LV=[int(x) for x in sys.argv[1].split(',')];OUT=sys.argv[2]
JS="""(()=>{const r=e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.width,b.height].map(v=>Math.round(v*100)/100)};const t=document.getElementById('tiles'),bd=document.getElementById('board');
const pcs=[...document.querySelectorAll('#pcs .pc')].map(e=>r(e).join(',')+'|'+((e.querySelector('img')||{}).getAttribute?e.querySelector('img').getAttribute('src'):'')).sort();
const cv=[...bd.querySelectorAll('canvas')].filter(c=>!c.closest('.plock')).map(r);const S=window.S_();
return JSON.stringify({tiles:r(t),board:r(bd),cv,pcs,mask:S.cells.map(row=>row.map(c=>c?1:0).join('')).join('/'),gb:[...document.querySelectorAll('#g3 .bs')].slice(0,1).map(r)})})()"""
out=open(OUT,'a')
with sync_playwright() as p:
  b=p.chromium.launch()
  for sz,W,H in (('Tall',393,852),('SE',375,667)):
    ctx=b.new_context(viewport={"width":W,"height":H},service_workers='block')
    ctx.route('**/*',lambda r:r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
    ctx.add_init_script("try{localStorage.setItem('gbb_lifeprev','1')}catch(e){}")
    for n in LV:
      pg=ctx.new_page();pg.goto(f'http://127.0.0.1:{PORT}/game_new.html?solo=1&v5=1&lv={n}');time.sleep(4.5)
      try:out.write(json.dumps({'sz':sz,'lv':n,'g':json.loads(pg.evaluate(JS))})+'\n')
      except Exception as e:out.write(json.dumps({'sz':sz,'lv':n,'err':str(e)[:150]})+'\n')
      out.flush();pg.close()
    ctx.close()
  b.close()
