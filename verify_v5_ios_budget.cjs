// WebKit smoke/stress test, same phone-sized CSS viewport; not physical iOS.
const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.BASE||'http://127.0.0.1:8000/';
const engine=process.env.ENGINE||'webkit';
const rounds=+(process.env.ROUNDS||10),candidate=process.env.CANDIDATE==='1';
(async()=>{
 const browser=await (engine==='webkit'?webkit:chromium).launch();
 try{
 const p=await browser.newPage({viewport:{width:430,height:932},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 const errors=[],requests=[],crashes=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('crash',()=>crashes.push('page crashed'));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))requests.push(r.url())});
 await p.addInitScript(()=>{if(self===top){localStorage.gbb_lifeprev='1';localStorage.gbb_play=JSON.stringify({stars:{46:3}});}});
 const ready=key=>p.waitForFunction(k=>window.GBB_APP?.cur===k&&!GBB_APP.pending&&GBB_APP.timings.at(-1)?.key===k&&!GBB_APP.S[k]?.host?.classList.contains('panel-loading'),key,{timeout:25000});
 const bc=engine==='chromium'?await browser.newBrowserCDPSession():null;
 const c=engine==='chromium'?await p.context().newCDPSession(p):null;
 const sample=async(label)=>{
  let rssMiB=null,gpuMiB=null;
  if(c){await c.send('HeapProfiler.collectGarbage');let rss=0,gpu=0;
   for(const {type,id} of (await bc.send('SystemInfo.getProcessInfo')).processInfo)if(type==='renderer'||type==='GPU')try{let n=Number(fs.readFileSync('/proc/'+id+'/status','utf8').match(/VmRSS:\s*(\d+)/)[1]);if(type==='renderer')rss+=n;else gpu+=n}catch{}
   rssMiB=+(rss/1024).toFixed(1);gpuMiB=+(gpu/1024).toFixed(1);
  }
  let info=await p.evaluate(()=>{
    const urls=new Map();let cv=0;
    for(const b of Object.values(GBB_APP.S)){
     for(const i of b.root.querySelectorAll('img[src]'))if(i.complete&&i.naturalWidth)urls.set(i.src,i.naturalWidth*i.naturalHeight*4);
     for(const c of b.root.querySelectorAll('canvas'))cv+=c.width*c.height*4
    }
    const root=GBB_APP.S.shop?.root;
    return {key:GBB_APP.cur,screenCount:Object.keys(GBB_APP.S).length,decodedImageEstimateMiB:+([...urls.values()].reduce((a,b)=>a+b,0)/1048576).toFixed(1),canvasMiB:+(cv/1048576).toFixed(1),offerRows:root?.querySelectorAll('#offers button[aria-label^="Buy "]').length||0,paint:GBB_APP.timings.at(-1)?.paint};
  });
  console.log(JSON.stringify({label,rssMiB,gpuMiB,...info}));return {label,rssMiB,gpuMiB,...info};
 };
 const samples=[];
 await p.goto(base+'index.html?v5=1');await ready('home');await p.waitForTimeout(500);samples.push(await sample('home-start'));
 const tap=async(label,key)=>{await p.locator('.scr:not(.off)').getByRole('button',{name:label,exact:true}).tap({timeout:15000});await ready(key)};
 for(let i=1;i<=rounds;i++){
   await tap('Shop','shop');
   const sc=p.locator('.scr:not(.off) #sc');
   const max=await sc.evaluate(e=>e.scrollHeight-e.clientHeight);
   for(let j=0;j<=12;j++){
    await sc.evaluate((e,r)=>e.scrollTop=(e.scrollHeight-e.clientHeight)*r,j/12);
    await p.waitForTimeout(120);
   }
   assert(max>0);const restore=p.locator('.scr:not(.off)').getByRole('button',{name:'Restore Purchases',exact:true});assert(await restore.count(),'Restore unavailable after scroll');
   await p.waitForTimeout(300);samples.push(await sample('offers-'+i));
   await sc.evaluate(e=>e.scrollTop=0);await p.waitForTimeout(200);
   // Ensure the top price and all four selectors remain usable; never buy.
   assert(await p.locator('.scr:not(.off)').getByRole('button',{name:/^Buy Starter Bundle/}).count());
   await tap('Toy Box','toys');await tap('Friends','friends');await tap('Map','map');await tap('Back to Home','home');
   await p.waitForTimeout(300);samples.push(await sample('round-'+i));
 }
 const diag=await p.evaluate(()=>GBBD.get().filter(x=>['js-error','route-error','panel-error','promise'].includes(x[1])));
 console.log('diag',JSON.stringify(diag),'errors',JSON.stringify(errors),'requests',JSON.stringify([...new Set(requests)]),'crashes',JSON.stringify(crashes));
 assert.deepEqual(crashes,[]);assert.deepEqual(errors,[]);assert.deepEqual(diag,[]);assert.deepEqual(requests,[]);
 if(candidate)assert(samples.some(s=>s.offerRows>0),'Virtualized rows never loaded');
 if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(samples,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
