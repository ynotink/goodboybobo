// Same-origin local server, Chromium, phone-size viewport. No purchases or cloud changes.
const {chromium}=require('playwright');
const fs=require('node:fs'), assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8000/';
const rounds=Number(process.env.ROUNDS||10),expectCache=process.env.EXPECT_CACHE==='1';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--enable-unsafe-swiftshader']});
 try {
 const p=await browser.newPage({viewport:{width:430,height:932},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 const c=await p.context().newCDPSession(p),bc=await browser.newBrowserCDPSession();
 const errors=[],httpErrors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))httpErrors.push(r.url())});
 await c.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:59,bottom:34}});
 await p.addInitScript(()=>{if(self===top){localStorage.gbb_lifeprev='1';localStorage.gbb_play=JSON.stringify({stars:{46:3}});}});
 await p.goto(base+'index.html?v5=1');
 const ready=key=>p.waitForFunction(key=>window.GBB_APP?.cur===key&&!GBB_APP.pending&&GBB_APP.timings.at(-1)?.key===key&&!GBB_APP.S[key]?.host?.classList.contains('panel-loading'),key,{timeout:20000});
 const samples=[];
 async function memory(label){
  await c.send('HeapProfiler.collectGarbage');
  const dom=await c.send('Memory.getDOMCounters'),heap=await c.send('Runtime.getHeapUsage');
  let rss=0,renderers=0,gpu=0;
  for(const {type,id} of (await bc.send('SystemInfo.getProcessInfo')).processInfo)if(type==='renderer'||type==='GPU'){
   const bytes=Number(fs.readFileSync('/proc/'+id+'/status','utf8').match(/VmRSS:\s*(\d+)/)[1]);
   if(type==='renderer'){rss+=bytes;renderers++}else gpu+=bytes;
  }
  assert(renderers>0,'Chromium renderer PID not measurable');
  const info=await p.evaluate(()=>({keys:Object.keys(GBB_APP.S),builds:GBB_APP.LOGS.filter(e=>e[1]==='screen-built').length,btns:[...document.querySelectorAll('.scr:not(.off)')].map(e=>e.id),version:[...document.querySelectorAll('body>div')].find(x=>x.textContent.startsWith('V5 ios-'))?.textContent}));
  const row={label,rssMiB:+(rss/1024).toFixed(1),renderers,gpuMiB:+(gpu/1024).toFixed(1),heapMiB:+(heap.usedSize/1048576).toFixed(2),...dom,...info};
  samples.push(row);console.log(JSON.stringify(row));
 }
 async function tap(label,key) {
  const t=Date.now();await p.locator('.scr:not(.off)').getByRole('button',{name:label,exact:true}).tap({timeout:10000});await ready(key);
  const observed=await p.evaluate(({key,expectCache})=>{
   const {S,cur,timings}=GBB_APP;
   const b=S[key];window.tabTestHosts??={};
   const first=expectCache?window.tabTestHosts[key]:null;if(expectCache)window.tabTestHosts[key]=b.host;
   return {same:!first||first===b.host,cur,active:Object.values(S).filter(b=>b.active).map(b=>b.key),hidden:Object.values(S).filter(b=>b.key!==key).every(b=>b.host.inert&&b.host.classList.contains('off')),paint:timings.at(-1)?.paint,artReady:timings.at(-1)?.artReady,reused:!!timings.at(-1)?.reused};
  },{key,expectCache});
  assert.equal(observed.cur,key);assert.deepEqual(observed.active,[key]);assert.equal(p.frames().length,1);
  if(expectCache){assert(observed.same,'A warm tab was rebuilt: '+key);assert(observed.hidden,'Noncurrent tab still visible or interactive');}
  return {wall:Date.now()-t,paint:observed.paint,artReady:observed.artReady,reused:observed.reused};
 }
 await ready('home');if(expectCache)await p.evaluate(()=>{window.tabTestHosts={home:GBB_APP.S.home.host}});await p.waitForTimeout(500);await memory('cold-home');
 for(let i=1;i<=rounds;i++){
  const times={};
  times.shop=await tap('Shop','shop');
  // Real scroll container. Visit More Offers, settle images, then scroll back.
  const sc=p.locator('.scr:not(.off) #sc');
  const scroll=await sc.evaluate(async el=>{const max=el.scrollHeight-el.clientHeight;
   for(let x=0;x<=5;x++){el.scrollTop=max*x/5;await new Promise(r=>setTimeout(r,100));}
   return {max,top:el.scrollTop};});
  assert(scroll.max>0&&scroll.top>0,'Shop was not scrolled');
  await p.waitForTimeout(500);
  assert(await p.locator('.scr:not(.off)').getByRole('button',{name:'Restore Purchases',exact:true}).count(),'More Offers not mounted');
  await memory('shop-scroll-'+i);
  await sc.evaluate(el=>el.scrollTop=0);
  times.toys=await tap('Toy Box','toys');times.friends=await tap('Friends','friends');
  times.map=await tap('Map','map');times.home=await tap('Back to Home','home');
  await p.waitForTimeout(350);
  await memory('round-'+i);
  console.log('times '+JSON.stringify(times));
  if(expectCache){
   assert.equal(await p.evaluate(()=>Object.keys(GBB_APP.S).length),5);
   if(i>1)assert(Object.values(times).every(t=>t.reused),'Warm route did not use cached tab');
  }
 }
 const diag=await p.evaluate(()=>GBBD.get().filter(x=>['js-error','route-error','panel-error','promise'].includes(x[1])));
 console.log('diagnostics '+JSON.stringify(diag));assert.deepEqual(diag,[]);
 console.log('errors '+JSON.stringify(errors));console.log('httpErrors '+JSON.stringify([...new Set(httpErrors)]));
 assert.deepEqual(errors,[]);
 if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify({samples,errors,httpErrors},null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
