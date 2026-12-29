/* Good Boy Bobo V5 — one-app shell (Dec 28 2026).
   - Screens use V5 fragments under screens/. Each of the five menu tabs is built lazily once per menu session. Hidden tabs retain their DOM but no active work.
     SCR maps navigation aliases and relative URL bases. Those page names are never fetched for V5 tabs.
     The shared code (economy, sound engine, purchases, motion, painted-digit fallback) is loaded once for all of them.
   - Switching screens: the destination is prepared while the current screen remains visible, then the old menu tab is parked or non-tab screen is released.
   - Levels: one game frame (game_v5.html) is opened on Play and removed when you leave. No hidden level warmup.
   - It answers the same GBB_SHELL calls the level page already makes (go, ready, active, startHidden, sat, sab). */
(function(){
'use strict';
const ROOT=new URL('../../',location.href).href;          // site root
const HERE=new URL('./',location.href).href;              // bovo11/rd/
const SCR={home:'home_v3.html',map:'map_v3.html',toys:'toys_v3.html',friends:'friends_v3.html',shop:'shop_v3.html',settings:'settings_v3.html'};
const version='ios-r5-mem3';
const label='ios-r5';
const startup={shell:Math.round(performance.now())};
const timings=[];
let press,routeTime;
const now=()=>performance.now();
function markInput(e){
 const t=now();
 const sample=press={start:Math.abs(e.timeStamp-t)<60000?e.timeStamp:t};
 requestAnimationFrame(()=>{
  sample.feedback=Math.round(now()-sample.start);

 });
}
function stamp(sample,phase){if(sample)sample[phase]=Math.round(now()-sample.start)}
// The scene and actual control bitmaps have decoded. Keep the later
// viewport observation separate so diagnostics never hold up the route.
function reportArt(sample){
 if(suspended||sample!==routeTime||sample.artReady!=null||sample.art==null)return;
 stamp(sample,'artReady');
 log('art-ready',sample.key+' '+sample.artReady+'ms loaded='+sample.loaded+' decoded='+sample.art);
 const screen=S[sample.key];
 const scope=screen||G;
 window.dispatchEvent(new CustomEvent('v5-art',{detail:{sample,root:screen?.root||G.f?.contentDocument,signal:scope.controller?.signal}}));
}
function record(key){
 const sample=routeTime;
 if(!sample)return;
 stamp(sample,'commit');
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(cur!==key||sample!==routeTime)return;
  stamp(sample,'paint');
  if(startup.paint==null){
   startup.paint=Math.round(now());
   startup.key=key;
   startup.response=Math.round(performance.getEntriesByType('navigation')[0]?.responseEnd||0);
   log('startup',JSON.stringify(startup));
  }
  if(!S[key]?.host.classList.contains('panel-loading'))reportArt(sample);
  timings.push(sample);
  if(timings.length>32)timings.shift();
  window.dispatchEvent(new CustomEvent('v5-render',{detail:sample}));
 }));
}
const LOGS=[];const log=(...a)=>{LOGS.push([Date.now()%1e6,...a]);if(LOGS.length>300)LOGS.shift();try{window.GBBD&&GBBD.log(a[0],a.slice(1).join(' '))}catch(e){}};

/* ---------- diagnostics (same keys as the old shell; z* keys never count as save changes) ---------- */
window.GBBD=(function(){const K='zdiag';let L=[];try{L=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(L.slice(-400)))}catch(e){}};
 function lg(t,d){L.push([Date.now(),t,String(d==null?'':d).slice(0,/^(timing|chapter|assets|startup)$/.test(t)?768:160)]);if(L.length>440)L=L.slice(-400);}
 let hb=0,end='';try{hb=+localStorage.getItem('zdiag_hb')||0;end=localStorage.getItem('zdiag_end')||''}catch(e){}
 const now=Date.now();
 // Age is measured since the last recorded lifecycle event. It cannot identify a crash.
 lg('boot',JSON.stringify({version,previous:end||'unknown',ageMs:hb?Math.max(0,now-hb):null,
  navigation:performance.getEntriesByType('navigation')[0]?.type}));
 lg('boot-info','one-app V5 '+innerWidth+'x'+innerHeight+'@'+devicePixelRatio);
 function lifecycle(state){
  try{localStorage.setItem('zdiag_end',state);localStorage.setItem('zdiag_hb',String(Date.now()))}catch(e){}
  lg('app',state);
  if(state!=='visible')save();
 }
 addEventListener('pagehide',e=>lifecycle(e.persisted?'cached':'pagehide'));
 addEventListener('pageshow',()=>lifecycle(document.visibilityState));
 document.addEventListener('visibilitychange',()=>lifecycle(document.visibilityState));
 // Only record local generated file names and coordinates, never raw stacks.
 function where(error,event){
  const generated=String(error?.stack||'').match(/v5-ios-r\d+-[a-z.]+\.js:\d+(?::\d+)?/i);
  if(generated)return generated[0];
  const file=String(event?.filename||'').split('?')[0].split('/').pop();
  return (file||'unknown')+':'+(event?.lineno||0)+':'+(event?.colno||0);
 }
 function issue(kind,tag,e,event){
  lg(kind,tag+' @'+where(e,event)+' '+String(e?.message||event?.message||e||'').slice(0,110));
 }
 const hook=(w,tag)=>{try{
  w.addEventListener('error',e=>{
   const t=e.target;
   if(t&&t!==w&&(t.src||t.href))lg('file-fail',tag+' '+String(t.src||t.href).split('?')[0].split('/').pop());
   else issue('js-error',tag,e.error,e);
  },true);
  w.addEventListener('unhandledrejection',e=>issue('promise',tag,e.reason));
 }catch(e){}};hook(window,'app');
 return {log:lg,hook,issue,get:()=>L,clear:()=>{L=[];save()},save}})();

/* ---------- small helpers ---------- */
// iOS sometimes reports a 0 safe area after a reload and never corrects it, which puts the top bar under the camera.
// Inside the iPhone app (full-screen web view, page runs under the status bar), a 0 on a notched phone is never real: use that phone's actual inset.
const inApp=()=>{try{return !!(window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.iap)}catch(e){return false}};
const notchFallback=(edge)=>{const w=innerWidth,h=innerHeight;if(!inApp()||w>=h||h<800||w>500)return 0;
 if(edge==='b')return 34;return h>=950?62:h>=930?59:h>=920?47:h>=905?68:h>=870?62:h>=850?59:h>=840?47:50};
let insetFallbackUsed=false;
const sat=()=>{const v=document.getElementById('sa').getBoundingClientRect().height;if(v>0)return v;const f=notchFallback('t');if(f&&!insetFallbackUsed){insetFallbackUsed=true;try{log('inset-fallback',innerWidth+'x'+innerHeight+' top '+f)}catch(e){}}return f},
 sab=()=>{const v=document.getElementById('sb').getBoundingClientRect().height;return v>0?v:notchFallback('b')};
const HAP=()=>{try{if(JSON.parse(localStorage.getItem('gbb_settings')||'{}').vib===0)return}catch(e){}try{if(window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.haptic2){webkit.messageHandlers.haptic2.postMessage({t:'impact',style:'medium'});return}}catch(e){}try{navigator.vibrate&&navigator.vibrate(16)}catch(e){}};
const BTN='.k-pr,.k-btn,.tap,.imgbtn,.bimg,.bt,.it,.buy,.restore,.cl-btn,.qb,.btn,.lvb,button,[role=button],a[href]';

/* ---------- screens in sealed boxes ---------- */
const S={};             // key -> {host, root, body, held:[], mine, active, ready}
const menuTabs=new Set(['home','map','toys','friends','shop']);
// No speculative live DOM. Keep only a fixed five-tab set, and drop it before
// a committed level/standalone page so it cannot compete with gameplay memory.
function reusable(b){return !!(b&&menuTabs.has(b.key)&&b.presented&&!b.failed&&!b.disposed)}
const progressStamp=()=>{try{return JSON.stringify(JSON.parse(localStorage.getItem('gbb_play')||'{}').stars||{})}catch{return ''}};
function invalidateProgress(key){
 const b=S[key];
 if(b&&['home','map','toys'].includes(key)&&b.progress!==progressStamp()&&cur!==key)teardown(key);
}
let cur=null;           // key of the screen (or 'game'/'page') on top
const templates=new Map();
// The five small menu descriptions share one Home-scoped transfer budget.
// Only fetch bytes here. Never mount, decode or open a game speculatively.
const fragments=new Map();
// Let the browser keep at most this fixed set of common response bodies in its
// HTTP cache. No Image, script evaluation, game document or decoded data here.
const commonBytes=[
 ROOT+'v5/campaign.bin?v='+version,
 ROOT+'v5/board.js?v='+version,
 ROOT+'v5/engine.js?v='+version,
 HERE+'phone2/pop3/01_Ready.webp?v=7',
 HERE+'phone2/game/Rambo_Happy.webp?v=1',
 HERE+'phone2/game/arch_backyard.webp',
 HERE+'phone2/game/goals.webp?v=1',
 HERE+'map3/controls/Back.webp?v=1',
 HERE+'lite/phone4/settings.webp?v=2'
];
const received=new Set();
async function warmCommon(signal,urls){
 for(const url of urls){
  if(signal.aborted||document.hidden)return;
  if(received.has(url))continue;
  try{
   const r=await fetch(url,{signal,priority:'low',cache:'force-cache'});
   if(r.ok){await r.arrayBuffer();received.add(url)}
  }catch{return}
 }
}
// Map owns one cancellable, byte-only queue. Leave all bodies to the
// HTTP cache. No images, campaign evaluation or frame until a real press.
const playHUD=['moves_panel_bolt_free','booster_base_adaptive','booster_count_badge',
 'booster_symbol_paw_tap','booster_symbol_free_swap','booster_symbol_bomb','booster_symbol_shuffle']
 .map(name=>HERE+'phone2/game/'+name+'.webp');
function warmPlay(box,level,files){
 if(!box.active||box.disposed||box.key!=='map')return;
 if(level&&box.playLevel===level&&!box.prefetch?.signal.aborted)return;
 box.prefetch?.abort();
 box.playLevel=level;
 if(!level||document.hidden||navigator.connection?.saveData)return;
 const {signal}=box.prefetch=new AbortController();
 const urls=[...new Set([...commonBytes.slice(3,7),...files.map(url=>ROOT+url),...playHUD,
  HERE+'phone2/game/05_Gameplay_Pause_Button.webp?v=1',HERE+'game/gb2/shared/word_MOVES.webp?v=1'])];
 // At most two low-priority transfers. No application-side byte cache.
 for(let lane=0;lane<2;lane++)warmCommon(signal,urls.filter((_,i)=>i%2===lane));
}
async function cacheMenus(b){
 const {signal}=b.prefetch;
 if(document.hidden||navigator.connection?.saveData||!b.active)return;
 // A single sequential byte stream, only after Home has painted.
 for(const key of ['settings','map','toys','friends','shop']){
  if(!b.active||document.hidden||signal.aborted)return;
  if(fragments.has(key)||templates.has(key))continue;
  try{
   const r=await fetch(HERE+'screens/'+key+'.html?v='+version,{priority:'low',signal});
   if(r.ok)fragments.set(key,await r.text());
  }catch{return}
 }
 await warmCommon(signal,commonBytes);
}
// Cache inert source text only. A cancelled load must not poison a future visit.
async function fetchSrc(key,signal){

 if(fragments.has(key))return fragments.get(key);
 const res=await fetch(HERE+'screens/'+key+'.html?v='+version,{signal});
 if(!res.ok)throw Error('Screen '+key+' HTTP '+res.status);
 return res.text();
}
const fontsDone=new Set();
// page CSS -> box CSS: html/body/:root selectors become the box (:host / .gbody); @font-face goes to the main page once
function boxCss(css){
 css=css.replace(/@font-face\s*{[^}]*}/g,m=>{const fam=(m.match(/font-family\s*:\s*['"]?([^;'"}]+)/)||[])[1]||m;if(!fontsDone.has(fam)){fontsDone.add(fam);   /* one copy of each font (Friends pointed at a missing copy) */const s=document.createElement('style');s.textContent=m;document.head.appendChild(s)}return ''});
 let out='',i=0,depth=0,sel='';
 while(i<css.length){const c=css[i];
  if(c==='{'){const t=sel.trim();if(t[0]==='@'){out+=sel+'{';depth++}else{out+=t.split(',').map(p=>p.replace(/(^|[\s>+~])html(?=$|[\s.#:,\[>+~])/g,'$1:host').replace(/(^|[\s>+~])body(?=$|[\s.#:,\[>+~])/g,'$1.gbody').replace(/:root\b/g,':host').replace(/^:host\s+\.gbody/,'.gbody')).join(',')+'{';
    let j=css.indexOf('}',i);if(j<0)j=css.length;out+=css.slice(i+1,j)+'}';i=j+1;sel='';continue}
   sel='';i++;continue}
  if(c==='}'){out+=sel+'}';sel='';depth=Math.max(0,depth-1);i++;continue}
  sel+=c;i++}
 return out+sel}
// WebKit exposes unforgeable properties on Window and Document. A Proxy
// over either host (or a frozen bridge) cannot substitute a wrapper for a
// fixed data property. Keep the proxy target local and use the host solely
// as the receiver of native getters and methods.
function facade(source,read,locals=Object.create(null)){
 return new Proxy(locals,{
  get(target,key){return Object.prototype.hasOwnProperty.call(target,key)?target[key]:read(source,key)},
  has(target,key){return key in target||key in source}
 });
}
function makeCtx(key,host,root,body){
 const box=S[key];
 const d=facade(document,(t,p)=>{switch(p){
   case 'defaultView':return w;
   case 'getElementById':return id=>root.getElementById(id);
   case 'querySelector':return s=>root.querySelector(s);
   case 'querySelectorAll':return s=>root.querySelectorAll(s);
   case 'getElementsByTagName':return n=>root.querySelectorAll(n);
   case 'getElementsByClassName':return n=>root.querySelectorAll('.'+n.trim().split(/\s+/).join('.'));
   case 'body':return body;case 'head':return root;case 'documentElement':return host;
   case 'readyState':return 'complete';case 'currentScript':return null;
   case 'addEventListener':return (ty,fn,o)=>{if(ty==='DOMContentLoaded'||ty==='readystatechange')return sT(fn,0);const scoped=(...a)=>{if(box.active&&!box.disposed)fn.apply(d,a)};document.addEventListener(ty,scoped,o);box.lst.push([document,ty,scoped,o])};}
  const v=Reflect.get(t,p,t);return typeof v==='function'?v.bind(t):v});
 const frames=box.frames=new Set();
 const raf=cb=>{if(box.disposed)return 0;if(!box.active){box.held.push(cb);return 0}const id=requestAnimationFrame(t=>{frames.delete(id);if(box.disposed)return;if(!box.active){box.held.push(cb);return}cb(t)});frames.add(id);return id};
 const T=box.timers=new Set(),L=box.lst=[];
 const deferred=box.deferred=new Map();
 const cT=id=>{T.delete(id);deferred.delete(id);clearTimeout(id);clearInterval(id)};
 const sI=(f,ms,...a)=>{const id=setInterval(()=>{if(!box.disposed&&box.active&&!document.hidden)f(...a)},ms);T.add(id);return id};
  const sT=(f,ms,...a)=>{const id=setTimeout(()=>{T.delete(id);if(box.disposed)return;if(!box.active)deferred.set(id,()=>f(...a));else f(...a)},ms);T.add(id);return id};
  const obs=new Set();box.observers=obs;
  /* shared libraries keep what a screen registers with them (motion button bindings add window listeners; Eco/cloud keep callbacks),
     which kept every closed screen alive. Each screen gets wrappers whose registrations are undone when the screen is released. */
  const disp=box.disp=[];const relay=f=>{const slot={f};disp.push(()=>{slot.f=null});return (...a)=>box.active&&!box.disposed&&slot.f&&slot.f(...a)};
  const wrapOn=o=>o&&facade(o,(t,p)=>{if(p==='on'&&typeof t.on==='function')return f=>{const r=t.on(relay(f));if(typeof r==='function')disp.push(r);return r};const v=Reflect.get(t,p,t);return typeof v==='function'?v.bind(t):v});
  const MOT=window.GBBMotion&&facade(window.GBBMotion,(t,p)=>{if(p==='bindButton'||p==='ambient')return (...a)=>{const d=t[p](...a);if(typeof d!=='function')return d;const dispose=()=>{const i=disp.indexOf(dispose);if(i>=0)disp.splice(i,1);d()};disp.push(dispose);return dispose};const v=Reflect.get(t,p,t);return typeof v==='function'?v.bind(t):v});
  const ECO=wrapOn(window.Eco),CLD=wrapOn(window.GBB_CLOUD),KEP=wrapOn(window.GBB_KEEP);
  class ScreenObserver extends MutationObserver{constructor(fn){super((...a)=>{if(!box.disposed)fn(...a)});obs.add(this)}}
 const ael=(ty,fn,o)=>{if(ty==='load'||ty==='DOMContentLoaded')return sT(()=>{try{fn.call(window,new Event(ty))}catch(e){GBBD.issue('js-error',key+' onload',e)}},0);if(ty==='pageshow'||ty==='pagehide'){(box.pg=box.pg||[]).push([ty,fn]);return}const scoped=(...a)=>{if(box.active&&!box.disposed)fn.apply(w,a)};window.addEventListener(ty,scoped,o);box.lst.push([window,ty,scoped,o])};
 const BAx={music:n=>{box.mine=n;if(box.active&&window.BA)BA.music(n)},play:(n,o)=>{if(box.active&&window.BA)return BA.play(n,o)},apply:()=>window.BA&&BA.apply(),
  nav:u=>go(new URL(u,HERE+SCR[key]).href),unlock:()=>window.BA&&BA.unlock(),chMusic:c=>window.BA&&BA.chMusic&&BA.chMusic(c),get MUS(){return window.BA&&BA.MUS},
  get mine(){return box.mine},get shift(){return window.BA&&BA.shift},get playing(){return window.BA&&BA.playing},get state(){return window.BA&&BA.state},get ready(){return window.BA&&BA.ready}};
 const own=Object.create(null);   // globals a screen sets for itself (GBBars, GBDaily, …) stay with that screen
 const w=facade(window,(t,p)=>{if(p==='warmPlay')return (level,files)=>warmPlay(box,level,files);if(p==='onSafeLayout')return fn=>(box.layouts??=[]).push(fn);if(p==='settingsRoom')return box.room;if(p==='onScreenDispose')return fn=>disp.push(fn);if(p==='registerGlyph')return i=>(box.glyphs??=new Set()).add(i);if(p==='frameElement')return host;if(p==='BA')return BAx;if(p==='document')return d;if(p==='requestAnimationFrame')return raf;if(p==='addEventListener')return ael;if(p==='setInterval')return sI;if(p==='setTimeout')return sT;if(p==='clearTimeout'||p==='clearInterval')return cT;if(p==='MutationObserver')return ScreenObserver;if(p==='GBBMotion')return MOT;if(p==='Eco')return ECO;if(p==='GBB_CLOUD')return CLD;if(p==='GBB_KEEP')return KEP;
   if(p==='parent'||p==='top'||p==='self'||p==='window'||p==='globalThis')return w;
   const v=Reflect.get(t,p,t);return (typeof v==='function'&&!/^[A-Z]/.test(String(p)))?v.bind(t):v
 },own);
 return {d,w,raf,ael,BAx,own,sI,sT,cT,ScreenObserver,MOT,ECO,CLD,KEP};}
// Function adds two wrapper lines and strict mode adds one. Preserve inline
// HTML line numbers with padding. Chromium reports source line + 3.
function compile(code,file,line=1){return new Function('document','window','self','globalThis','parent','top','frameElement','addEventListener','requestAnimationFrame','BA','GBBars','GBDaily','GBHomeAnim','setInterval','setTimeout','clearInterval','clearTimeout','MutationObserver','GBBMotion','Eco','GBB_CLOUD','GBB_KEEP',
   '"use strict";\n'+'\n'.repeat(line-1)+code+'\n//# sourceURL=v5-'+label+'-'+file);
}
function run(f,ctx,tag){
 try{
  // bare GBBars/GBDaily used by screen code resolve to this screen's own copy (set when bars.js/daily.js run in the box)
  const g=n=>ctx.own[n];
  f.call(ctx.w,ctx.d,ctx.w,ctx.w,ctx.w,ctx.w,ctx.w,ctx.w.frameElement,ctx.ael,ctx.raf,ctx.BAx,
   new Proxy({},{get:(o,p)=>{const b=g('GBBars');const v=b&&b[p];return typeof v==='function'?v.bind(b):v}}),
   new Proxy({},{get:(o,p)=>{const b=g('GBDaily');const v=b&&b[p];return typeof v==='function'?v.bind(b):v}}),undefined,ctx.sI,ctx.sT,ctx.cT,ctx.cT,ctx.ScreenObserver,ctx.MOT,ctx.ECO,ctx.CLD,ctx.KEP)}
 catch(e){GBBD.issue('js-error',tag,e);console.error(tag,e);throw e}}
const libSrc={};
async function getLib(u,signal){
 if(libSrc[u])return libSrc[u];
 const res=await fetch(new URL(u+'?v='+version,HERE),{signal});
 if(!res.ok)throw Error(u+' HTTP '+res.status);
 return libSrc[u]=compile(await res.text(),u.split('/').pop());
}
// Cache at most six inert templates and their functions. No live DOM or screen closures.
async function template(key,signal,sample){
 if(!Object.prototype.hasOwnProperty.call(SCR,key))throw Error('Unknown screen');
 if(templates.has(key)){sample.cached=true;return templates.get(key)}
 const [html,bars,daily]=await Promise.all([fetchSrc(key,signal),getLib('screens/bars.js',signal),
  key==='home'?getLib('screens/daily.js',signal):null]);
 if(signal.aborted)return;
 stamp(sample,'fetch');
 const doc=new DOMParser().parseFromString(html,'text/html');
 const scripts=[bars];if(daily)scripts.push(daily);
 for(const el of doc.querySelectorAll('script:not([src])')){
  const index=html.indexOf(el.textContent);
  const line=index<0?1:html.slice(0,index).split('\n').length;
  scripts.push(compile(el.textContent,key+'.html.js',line));
 }
 stamp(sample,'parse');
 const fragment=document.createElement('template').content,body=document.createElement('div');
 body.className='gbody';
 const style=document.createElement('style');
 style.textContent=':host{display:block}.gbody{position:absolute;inset:0;overflow:hidden}'+
  [...doc.querySelectorAll('style')].map(s=>boxCss(s.textContent)).join('\n')+
  `:host(.panel-loading) .gbody>:not(#gbTop,#gbTab,.panel-cover){visibility:hidden}
   :host(.map-controls.panel-loading) #stg{z-index:41;visibility:visible;pointer-events:none}
   :host(.map-controls.panel-loading) #stg>:not(.pr,button){visibility:hidden}
   :host(.map-controls.panel-loading) #stg button{pointer-events:auto}
   :host(.map-controls.panel-loading) #stg button[aria-label*="destination"],:host(.map-controls.panel-loading) #stg img[src*="Previous"],:host(.map-controls.panel-loading) #stg img[src*="Next"]{visibility:hidden}
   .panel-cover{position:absolute;inset:0;z-index:40;display:grid;place-items:center;color:white;font:bold 18px system-ui;background:#3a8fd8 url(lite/v3/anim/home_v2_poster.webp?v=3) center/cover}
   .panel-cover:not(.error):before{content:"";position:absolute;left:25%;right:25%;top:48%;height:6px;border-radius:6px;background:#ffdd62;animation:pending 1s ease-in-out infinite alternate}
   @keyframes pending{from{transform:scaleX(.25)}to{transform:scaleX(1)}}`+
  'button{touch-action:manipulation}button.pressed{background:radial-gradient(ellipse,rgba(255,255,255,.52),transparent 73%)!important}:host(.paused) *{animation-play-state:paused!important}';
 fragment.append(style,...[...doc.querySelectorAll('link[rel=stylesheet]')].map(l=>document.importNode(l,true)),body);
 for(const n of doc.body.children)if(!['SCRIPT','STYLE','LINK'].includes(n.tagName))body.appendChild(document.importNode(n,true));
 const value={fragment,scripts};
 templates.set(key,value);fragments.delete(key);stamp(sample,'styles');
 return value;
}
async function build(key,sample){
 if(S[key])return S[key].built;
 const box=S[key]={key,held:[],active:false,mine:null,progress:progressStamp(),controller:new AbortController()};
 if(key==='settings'){
  const room=box.room=new Image();
  room.fetchPriority='high';
  room.src=HERE+'lite/phone4/settings.webp?v=2';
  box.controller.signal.addEventListener('abort',()=>room.removeAttribute('src'),{once:true});
 }
 box.built=(async()=>{
  const deadline=setTimeout(()=>box.controller.abort(),10000);
  let tpl;
  try{tpl=await template(key,box.controller.signal,sample)}finally{clearTimeout(deadline)}
  if(!tpl&&!box.disposed)throw Error('Screen timeout');if(box.disposed)return;
  const host=document.createElement('div');host.className='scr off paused';host.inert=true;host.id='scr-'+key;host.dataset.key=key;
  const root=host.attachShadow({mode:'open'});
  root.appendChild(tpl.fragment.cloneNode(true));
  const body=root.querySelector('.gbody');
  Object.assign(box,{host,root,body});
  document.body.appendChild(host);
  // sounds + buzz for taps inside the box (the main page can't see inside a sealed box)
  root.addEventListener('pointerdown',e=>{
   const button=e.target.closest?.(BTN);
   if(!button||button.closest('.off,[disabled]'))return;
   markInput(e);
   button.classList.add('pressed');
   box.ctx.sT(()=>button.classList.remove('pressed'),180);
   HAP();
   if(button.dataset.playLevel&&box.active&&!pending&&e.isPrimary&&e.button===0){
    if(e.isTrusted)button.setPointerCapture(e.pointerId);
    button.dataset.pointerPlay='1';
    openGame('game_v5.html?lv='+button.dataset.playLevel,{button,id:e.pointerId});
   }
  },{capture:true,passive:true});
  root.addEventListener('click',e=>{
   // Consume the compatibility click, including after a drag out and back.
   // Keyboard and assistive clicks have no preceding pointer press.
   if(e.detail&&e.target.closest?.('[data-pointer-play]')){
    e.preventDefault();e.stopImmediatePropagation();return;
   }
   const el=e.target.closest&&e.target.closest('.tap,.imgbtn,.bimg,.gnav .it,.nav .it,.qb,.btn');if(el&&!el.dataset.nosnd&&box.active&&window.BA)BA.play(el.dataset.snd||'tap',{gap:80});
   const a=e.target.closest&&e.target.closest('a[href]');if(a&&!a.target&&!e.defaultPrevented){const u=new URL(a.getAttribute('href'),HERE+SCR[key]);if(u.origin===location.origin){e.preventDefault();go(u.href)}}},true);
  // build visible-but-hidden so the screen's own layout code measures real sizes
  host.classList.remove('off');host.classList.add('warm');
  const ctx=makeCtx(key,host,root,body);box.ctx=ctx;
  stamp(sample,'mount');
  for(const f of tpl.scripts)run(f,ctx,key);
  stamp(sample,'init');
  box.layoutKey=layoutKey();box.ready=true;log('screen-built',key);
 })();
 return box.built}
function pauseBox(b){b.active=false;b.prefetch?.abort();b.host.classList.add('paused');try{b.root.querySelectorAll('video').forEach(v=>{if(!v.paused){v._was=1;v.pause()}if(b.key==='home'&&v.hasAttribute('src')){v.style.opacity='0';v.removeAttribute('src');v.load()}})}catch(e){}(b.pg||[]).forEach(([t,f])=>{if(t==='pagehide')try{f({persisted:true})}catch(e){}})}
let suspended=document.hidden;
function suspend(){
 if(suspended)return;
 suspended=true;
 window.dispatchEvent(new Event('v5-leave'));
 if(pending&&cur){
  ++showTok;
  routeTime=null;
  finish(cur);
 }
 if(S[cur]?.active)pauseBox(S[cur]);
 // Release any remaining Home video decoder on app suspension.
 for(const v of S.home?.root?.querySelectorAll('video')||[]){v.pause();v.style.opacity='0';v.removeAttribute('src');v.load()}
 if(cur==='game'){
  G.f?.contentWindow.GBB_RV?.suspend();
  BA.releaseGame();
 }
}
function wake(){
 if(!suspended||document.hidden)return;
 suspended=false;
 resumeCurrent();
 if(cur==='game'){G.f?.contentWindow.GBB_RV?.reveal();G.f?.contentWindow.GBB_show?.();BA.prepareGame()}
}
document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake());
addEventListener('pagehide',suspend);
addEventListener('pageshow',wake);
function resumeBox(b){
 b.host.classList.remove('off');
 fitBox(b,layoutKey());
 if(suspended){b.host.classList.add('paused');return}
 if(b.key==='home'){
  b.prefetch=new AbortController();
  const controller=b.prefetch;
  b.ctx.raf(()=>b.ctx.raf(()=>{
   const start=()=>{if(!controller.signal.aborted)cacheMenus(b)};
   if(!window.requestIdleCallback)return start();
   const id=requestIdleCallback(start);
   controller.signal.addEventListener('abort',()=>cancelIdleCallback(id),{once:true});
  }));
 }
 b.host.inert=false;b.host.classList.remove('paused');b.active=true;const h=b.held.splice(0);h.forEach(cb=>b.ctx.raf(cb));
 for(const [id,cb] of b.deferred)b.ctx.raf(()=>{if(b.deferred.delete(id))cb()});try{b.root.querySelectorAll('video').forEach(v=>{if(v.hasAttribute('src')&&(v._was||v.autoplay)){v._was=0;const p=v.play();p&&p.catch&&p.catch(()=>{})}})}catch(e){}
 (b.pg||[]).forEach(([t,f])=>{if(t==='pageshow')try{f({persisted:true})}catch(e){GBBD.issue('js-error',b.key+' resume',e)}});if(b.mine&&window.BA&&!b.host.classList.contains('panel-loading'))BA.music(b.mine)}
function teardown(k){const b=S[k];if(!b)return;delete S[k];b.controller.abort();if(b.active)pauseBox(b);b.disposed=true;b.active=false;b.host?.classList.add('off');b.timers?.forEach(id=>{clearInterval(id);clearTimeout(id)});b.lst?.forEach(([t,ty,fn,o])=>t.removeEventListener(ty,fn,o));b.observers?.forEach(o=>o.disconnect());b.disp?.slice().forEach(f=>{try{f()}catch(e){}});if(k==='shop'&&window.GBBStore)GBBStore.onChange=null;b.frames?.forEach(id=>cancelAnimationFrame(id));b.held.length=0;b.deferred?.clear();b.root?.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.querySelectorAll('source').forEach(s=>s.remove());v.load()});b.host?.remove();releaseMedia(b.root);log('screen-release',k)}
// Free decoded pictures now instead of waiting for iOS garbage collection: a dropped screen keeps its bitmaps alive until JSC collects it, and rapid tab visits stack them up.
function releaseMedia(root){if(!root)return;try{root.querySelectorAll('img').forEach(i=>{i.removeAttribute('srcset');if(i.hasAttribute('src'))i.removeAttribute('src')});root.querySelectorAll('canvas').forEach(c=>{c.width=0;c.height=0});root.querySelectorAll('[style*="url("]').forEach(e=>{e.style.backgroundImage='none'});root.replaceChildren()}catch(e){}}
// Only the foreground and one pending destination can be visible. Ready menu tabs are parked.
let showTok=0;
let pending;
function resumeCurrent(){
 const b=S[cur];if(b&&!b.active)resumeBox(b);
 if(cur==='game'&&!suspended){
  G.f?.contentWindow.GBB_RV?.routePause(false);
  const track=G.f?.contentWindow.BA?.mine;
  if(track)BA.music(track);
 }
}
function begin(key){
 window.dispatchEvent(new Event('v5-leave'));
 pending=key;
 routeTime={key,start:now()};
 if(press&&now()-press.start<2000){routeTime=press;routeTime.key=key;routeTime.fromInput=true;press=null}
 stamp(routeTime,'route');log('route-start',key);GBBD.save();
 if(S[cur]?.active)pauseBox(S[cur]);
 if(cur==='game')G.f?.contentWindow.GBB_RV?.routePause(true);
 for(const k of Object.keys(S))if(k!==cur&&k!==key){const b=S[k];if(!reusable(b))teardown(k);else {b.host.classList.remove('warm');b.host.classList.add('off','paused');b.host.inert=true}}
 if(menuTabs.has(key))invalidateProgress(key);
 if(G.f&&cur!=='game')closeGame();
 if(P.f&&cur!=='page')closePage();
 document.body.classList.add('routing');
 return ++showTok;
}
function finish(key){
 pending=null;
 cur=key;
 for(const k of Object.keys(S))if(k!==key){
  const b=S[k];
  if((menuTabs.has(key)||key==='settings')&&reusable(b)){
   if(b.active)pauseBox(b);
   b.host.inert=true;b.host.classList.remove('warm');b.host.classList.add('off','paused');
  }else teardown(k);
 }
 if(key!=='game')closeGame();
 if(key!=='page')closePage();
 document.body.classList.remove('routing');
 hideLoad();
 record(key);
}
function failure(tok,error){
 if(tok!==showTok)return;
 routeTime=null;
 resumeCurrent();finish(cur);
 log('route-error',String(error));

 const msg=document.createElement(cur?'div':'button');
 msg.className='notice';
 msg.textContent='Could not load. Please try again.';
 document.body.appendChild(msg);
 if(cur)setTimeout(()=>msg.remove(),2500);
 else msg.onclick=()=>{msg.remove();showScreen('home')};
}
// If click and pointerdown share a frame, defer the mount until after
// feedback can paint. Already-painted or programmatic routes start now.
function needsFeedback(){return cur&&routeTime.fromInput&&routeTime.feedback==null}
function afterFeedback(){return new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))}
async function showScreen(key){
 const tok=begin(key),t0=performance.now();
 if(cur===key){resumeCurrent();finish(key);return}
 try{
  // Let a touch paint before mounting even if the fragment was served from memory.
  if(needsFeedback()){
   await afterFeedback();
   if(tok!==showTok)return;
  }
  // Reuse the exact mounted DOM and artwork. Do not call decode() again
  // for a warm tab or clone the fragment into a new raster tree.
  if(S[key]?.failed)teardown(key);
  const cached=reusable(S[key]);
  await build(key,routeTime);
  if(tok!==showTok)return;
  const b=S[key];
  if(cached){
   routeTime.cached=true;routeTime.reused=true;
   b.host.classList.remove('off');b.host.classList.add('warm');
   fitBox(b,layoutKey());
   if(!b.host.classList.contains('panel-loading')){
    stamp(routeTime,'loaded');stamp(routeTime,'art');
   }
  }else await revealTab(b,key,routeTime);
  if(tok!==showTok)return;
  b.host.classList.remove('warm');
  b.presented=true;resumeBox(b);
  finish(key);
  log('screen-show',key+' '+Math.round(performance.now()-t0)+'ms');GBBD.save();
 }catch(error){failure(tok,error)}
}
// Only the scene anchor and primary action are on the critical path. No layout reads.
const anchors={
 tabs:'#gbTab>img',
 home:'#hanim img,#stage>.L,#play,#gbTop>img,#gbTab>img',map:'#plat img,#stg>img,.slot img',mapControls:'#stg>img[src*="Back.webp"],#stg>img[src*="controls/Play.webp"]',toys:'#stg>img[src*="/scene/"],.clip img[src*="/toys/"]',
 friends:'#stg>img',settings:'#stg img,#gbTab>img',
 shop:'#top>img[src*="/scene/"],#top>img[src*="/more/"],#pbI,#pbN img,[data-selected-art]',game:'#g3pop.on .pic,#g3pop.on .gi,#g3pop.on .nm img,#v5arch,#pcs img,#tiles img,#exits img,#v5ov img,#v5fx img,#board .pl-goal img,.plock img,#g3gl img,#g3 .bs img,#g3 .pz img,#g3 .nr img,#g3 img[src*="panel"],#g3 img[src*="goals.webp"],#g3 img[src*="MOVES"]'
};
// A cold tab must remain navigable even when the scene is megabytes behind
// the controls. Use the existing shell loading art for the panel alone.
// Never leave invisible purchase buttons or a second live scene underneath.
async function revealTab(box,key,sample){
 const {root,host,controller:{signal}}=box;
 const scene=visible(root,key,sample,signal);
 scene.catch(()=>{});
 if(key==='home'&&!cur&&!navigator.connection?.saveData&&!document.hidden){
  // Home images are already queued at high priority. Give only the three
  // shared data/script responses a head start, with no executable prewarm.
  const early=new AbortController();
  signal.addEventListener('abort',()=>early.abort(),{once:true});
  document.addEventListener('visibilitychange',()=>early.abort(),{once:true,signal:early.signal});
  warmCommon(early.signal,commonBytes.slice(0,3));
  try{return await scene}finally{early.abort()}
 }
 if(key==='home'||!cur)return scene;
 let timer;
 try{
  const loaded=await Promise.race([scene.then(()=>true),new Promise(r=>timer=setTimeout(()=>r(false),150))]);
  if(loaded||signal.aborted)return;
 }finally{clearTimeout(timer)}
 host.classList.add('panel-loading');
 const cover=document.createElement('div');
 cover.className='panel-cover';
 cover.setAttribute('role','status');cover.setAttribute('aria-label','Loading '+key);
 box.body.appendChild(cover);
 try{
  const dock=root.querySelector('#gbTab>img');
  const last=S[cur]?.root?.querySelector('#gbTab>img');
  if(key==='map'){
   host.classList.add('map-controls');
   await visible(root,'mapControls',sample,signal);
  }else if(!dock.complete&&last?.complete&&last.naturalWidth){
   const fallback=last.cloneNode(false);
   dock.before(fallback);
   const selected=root.querySelector('[aria-current=page]');
   selected?.classList.add('pressed');
   dock.addEventListener('load',()=>{fallback.remove();selected?.classList.remove('pressed')},{once:true,signal});
   stamp(sample,'tabs');
  }else await visible(root,'tabs',sample,signal);
 }catch(error){scene.catch(()=>{});throw error}
 const uncover=()=>{
  if(signal.aborted)return;
  host.classList.remove('panel-loading','map-controls');cover.remove();
  if(box.active&&box.mine&&window.BA)BA.music(box.mine);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!box.active||routeTime?.key!==key)return;
   const current=routeTime;
   stamp(current,'contentPaint');
   if(current!==sample){stamp(current,'loaded');stamp(current,'art')}
   reportArt(current);
  }));
 };
 scene.then(uncover,error=>{
  if(signal.aborted)return;
  host.classList.remove('map-controls');
  box.failed=true;cover.classList.add('error');
  cover.textContent='Could not load. Tap for Home.';
  cover.onclick=()=>{cover.onclick=null;go('index.html')};
  log('panel-error',String(error));
 });
}
async function visible(root,key,sample,signal){
 const images=new Map();
 for(const i of root.querySelectorAll(anchors[key]))if(i.src)images.set(i.src,i);
 // Canvas lettering uses detached painted glyphs that cannot be found by a DOM walk.
 for(const i of S[key]?.glyphs||[])images.set(i.src,i);
 if(key!=='tabs'&&key!=='mapControls'){sample.anchors=images.size;stamp(sample,'artStart')}
 const waits=[];
 if(key==='game'){
  // Gate glass and border are CSS paints, used only on locked regions.
  if(root.querySelector('.v5glass')){
   for(const file of ['gate_glass_tile.png','gate_rim_9slice.png']){
    const layer=root.createElement('img');
    layer.src=ROOT+'a/v5/optb2/'+file;
    images.set(layer.src,layer);
   }
  }
  // The level background is a CSS URL, absent from DOM image inventories.
  const bg=root.defaultView?.T?.S?.lv.bg;
  if(bg){
   const back=root.createElement('img');
   back.src=ROOT+'a/bg15/'+bg+'.webp';
   images.set(back.src,back);
  }
 }
 if(S[key]?.glyphs||key==='map')waits.push(document.fonts.load('80px BoboBubble').catch(()=>{sample.fontFallback=true}));
 if(key==='game')sample.anchors=images.size;
 const decode=[],metrics=[];
 for(const i of images.values()){
  const start=now(),metric={i,start,loaded:start};
  metrics.push(metric);
  // Decode only the large foreground scene layers, once per unique URL.
  if(i.decode&&((key==='game'&&!i.complete)||/settings\.webp|\/(scene|plateaus50|bglocked|toys|bg15)\/|01_Ready|arch_backyard|home_v2_poster|Home_0/.test(i.src))){
   decode.push(i.decode().then(()=>{metric.decoded=now()},()=>false));
  }
  if(i.complete&&i.naturalWidth)continue;
  i.fetchPriority='high';
  waits.push(new Promise((resolve,reject)=>{
   i.addEventListener('load',()=>{metric.loaded=now();resolve()},{once:true,signal});
   const failed=()=>{
    if(key==='game'&&i.closest('#g3pop')&&i.classList.contains('pic')){sample.assetFallback=true;resolve()}
    else reject(Error('Unavailable '+key+' art'));
   };
   if(i.complete)return failed();
   i.addEventListener('error',failed,{once:true,signal});
  }));
 }
 if(waits.length||decode.length){
  let timer,abort;
  try{
   const scene=Promise.all(waits).then(async()=>{
    if(signal.aborted)return;
    stamp(sample,key==='tabs'||key==='mapControls'?'controlsLoaded':'loaded');
    if((await Promise.all(decode)).includes(false))sample.decodeFallback=true;
   });
   await Promise.race([scene,new Promise((resolve,reject)=>{
    abort=resolve;signal.addEventListener('abort',abort,{once:true});
    timer=setTimeout(()=>reject(Error('Timed out loading '+key)),10000);
   })]);
  }finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
 }
 stamp(sample,key==='tabs'||key==='mapControls'?'controls':'art');
 if(signal.aborted||key==='tabs'||key==='mapControls')return;
 // Wall waits from observation, not decoder CPU. Report at most four local
 // file names, excluding search params, remote profiles and blob URLs.
 const end=m=>Math.max(m.loaded,m.decoded||0);
 const slow=metrics.sort((a,b)=>end(b)-end(a)).slice(0,4).flatMap(({i,start,loaded,decoded})=>{
  if(!i.src.startsWith(ROOT))return [];
  const resource=i.ownerDocument.defaultView?.performance.getEntriesByName(i.src).at(-1);
  return [{file:new URL(i.src).pathname.split('/').pop().slice(-55),px:i.naturalWidth+'x'+i.naturalHeight,
   wait:Math.round(loaded-start),afterLoad:decoded==null?null:Math.max(0,Math.round(decoded-loaded)),
   request:resource?Math.round(resource.duration):null,bytes:resource?.transferSize}];
 });
 log('assets',JSON.stringify({key,slow}));
}

/* ---------- the level (one game frame) ---------- */
const G={f:null};
function gameUrl(u){const x=new URL(u,ROOT);x.pathname=x.pathname.replace(/game_new\.html$/,'game_v5.html');   /* the new app plays levels on the V5-only level page */
 x.searchParams.set('b',version);if(!x.searchParams.has('v5'))x.searchParams.set('v5','1');return x.href}
// Generated by pack_v5_play.cjs. Paint the confirmed level's background
// in the routing shell while the game document and engine are loading.
const playScenes=["Backyard_Turquoise","Neighborhood_Blue","Vet_Visit_Sea_Glass","Rainy_Day_Blue","Grammys_House_Terracotta","Dog_Park_Sage","Sunny_Woods_Green","Lakeside_Teal","Picnic_Peach","Beach_Gold","Toy_Shop_Gold","Dog_Park_Sage","Rainy_Day_Blue","Autumn_Terracotta","Sunny_Woods_Green","Nighttime_Indigo","Winter_Ice_Blue","Winter_Ice_Blue","Picnic_Peach","Backyard_Turquoise","Picnic_Peach","Neighborhood_Blue","Bath_Time_Mint","Neighborhood_Blue","Grammys_House_Terracotta","Sunny_Woods_Green","Nighttime_Indigo","Backyard_Turquoise","Toy_Shop_Gold","Grammys_House_Terracotta","Neighborhood_Blue","Neighborhood_Blue","Grammys_House_Terracotta","Lakeside_Teal","Grammys_House_Terracotta","Toy_Shop_Gold","Neighborhood_Blue","Dog_Park_Sage","Nighttime_Indigo","Neighborhood_Blue","Dog_Park_Sage","Rainy_Day_Blue","Sunny_Woods_Green","Beach_Gold","Dog_Park_Sage","Nighttime_Indigo","Bath_Time_Mint","Sunny_Woods_Green","Dog_Park_Sage","Backyard_Turquoise"];
function showBackdrop(f,level){
 const bg=playScenes[Math.floor((level-1)/10)];
 if(!bg||G.f!==f||G.ready)return;
 const sample=routeTime;
 document.body.style.setProperty('--play-scene','url("'+ROOT+'a/bg15/'+bg+'.webp")');
 if(S[cur])S[cur].host.inert=true;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(G.f===f)stamp(sample,'backdropFrame');
 }));
}
// Start navigation on contact, but never start the board or its audio
// for a cancelled gesture. The document can fetch and parse during the press.
function trackPlay({button,id},tok,signal){
 return new Promise(resolve=>{
  const listeners=new AbortController();
  const end=accepted=>{
   if(listeners.signal.aborted)return;
   listeners.abort();
   resolve(accepted);
   if(tok!==showTok||signal.aborted)return;
   if(accepted){
    stamp(routeTime,'release');
    showBackdrop(G.f,button.dataset.playLevel);
    window.BA?.play('tap',{gap:60});
    return;
   }
   ++showTok;
   routeTime=null;
   finish(cur);
   resumeCurrent();
  };
  const bounds=button.getBoundingClientRect();
  function check(e){
   if(e.pointerId!==id)return;
   const inside=e.clientX>=bounds.left&&e.clientX<=bounds.right&&
    e.clientY>=bounds.top&&e.clientY<=bounds.bottom;
   if(!inside||e.type==='pointercancel'||e.type==='lostpointercapture')end(false);
   else if(e.type==='pointerup')end(true);
  }
  const opts={capture:true,signal:listeners.signal};
  for(const type of ['pointermove','pointerup','pointercancel','lostpointercapture'])
   window.addEventListener(type,check,opts);
  window.addEventListener('blur',()=>end(false),opts);
  signal.addEventListener('abort',()=>end(false),{once:true,signal:listeners.signal});
 });
}
async function openGame(u,gesture){
 if(cur==='game')return; // retry is handled in the same engine
 const tok=begin('game');
 for(const key of Object.keys(S))if(key!==cur)teardown(key);
 if(!gesture&&needsFeedback()){
  await afterFeedback();
  if(tok!==showTok)return;
 }
 const f=document.createElement('iframe');
 f.className='gframe hid';
 f.allow='autoplay';
 f.src=gameUrl(u);

 Object.assign(G,{f,tok,controller:new AbortController(),ready:false,t0:performance.now()});
 G.accepted=gesture?trackPlay(gesture,tok,G.controller.signal):true;
 G.timer=setTimeout(()=>failure(tok,'Level startup timeout'),15000);
 f.addEventListener('load',()=>{
  if(G.f!==f)return;
  GBBD.hook(f.contentWindow,'level');
  f.contentWindow.addEventListener('pointerdown',e=>{
   diagTap(e);
   markInput({timeStamp:f.contentWindow.performance.timeOrigin+e.timeStamp-performance.timeOrigin});
   },{capture:true,passive:true,signal:G.controller.signal});
 },{once:true,signal:G.controller.signal});
 document.body.appendChild(f);
 log('go','level '+new URL(f.src).searchParams.get('lv'));
}
async function revealGame(){
 const {tok,f}=G;
 if(!f||G.ready||tok!==showTok||!f.contentWindow.T?.S)return;
 G.ready=true;
 try{
  const perf=f.contentWindow.performance;
  const nav=perf.getEntriesByType('navigation')[0];
  if(nav){
   routeTime.document=Math.round(nav.responseEnd);
   routeTime.parsed=Math.round(nav.domInteractive);
   routeTime.initialized=Math.round(nav.domContentLoadedEventEnd);
   routeTime.campaign=Math.round(f.contentWindow.campaignMs||0);
  }
  stamp(routeTime,'gameReady');
  const sample=routeTime;
  const art=visible(f.contentDocument,'game',sample,G.controller.signal);
  // Present the real board immediately, with its controls inert while
  // pieces fill in. Keep the prior screen paused only for failure recovery.
  f.contentDocument.documentElement.classList.add('assembling');
  if(S[cur])S[cur].host.inert=true;
  f.inert=true;
  f.classList.remove('hid');
  stamp(sample,'shell');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(tok===showTok&&G.f===f)stamp(sample,'shellPaint');
  }));
  await art;
  if(tok!==showTok||G.f!==f)return;
  clearTimeout(G.timer);
  f.contentDocument.documentElement.classList.remove('assembling');
  document.body.style.removeProperty('--play-scene');
  f.inert=false;
  if(!suspended)f.contentWindow.GBB_RV?.reveal();
  finish('game');
  if(!suspended){f.contentWindow.GBB_show?.();BA.prepareGame()}
  log('screen-show','level '+Math.round(performance.now()-G.t0)+'ms');
 }catch(error){failure(tok,error)}
}
function closeGame(){
 if(!G.f)return;
 document.body.style.removeProperty('--play-scene');
 clearTimeout(G.timer);
 G.controller.abort();G.controller=null;G.accepted=null;
 const f=G.f;G.f=null;
 BA.releaseGame();
 f.contentWindow.GBB_hide?.();
 f.remove();
}
const P={f:null};
function openPage(href){
 const tok=begin('page');
 closePage();
 const f=P.f=document.createElement('iframe');
 f.className='gframe hid';f.src=href;
 f.onload=()=>{if(tok===showTok)ready(f.contentWindow)};
 document.body.appendChild(f);
}
function closePage(){P.f?.remove();P.f=null}

/* ---------- where a link goes ---------- */
function route(u){const x=new URL(u,ROOT);x.searchParams.delete('b');x.searchParams.delete('start');const rel=x.href.startsWith(ROOT)?x.href.slice(ROOT.length):x.href,path=rel.split(/[?#]/)[0];
 if(/^game_(new|v5)\.html$/.test(path))return{game:x.href};
 if(path===''||/^index\.html$/.test(path)||/^bovo11\/index\.html$/.test(path)||/home_v3\.html$/.test(path))return{scr:'home'};
 if(/^map\.html$/.test(path)||/^bovo10\/index\.html$/.test(path)||/map_v3\.html$/.test(path))return{scr:'map'};
 let m=path.match(/^bovo11\/(?:rd\/)?(toys|friends|shop|settings)(?:_v3)?\.html$/);if(m)return{scr:m[1]};
 if(/app_v5\.html$/.test(path))return{scr:'home'};
 return{page:x.href}}
function go(u){if(suspended&&cur)return;const r=route(u),k=r.game||r.scr||r.page;
 if(pending===(r.game?'game':k))return;
 if(!pending&&r.scr===cur)return;
 if(r.game)return openGame(r.game);
 if(r.scr){log('go',r.scr);return showScreen(r.scr)}
 log('go','page '+r.page.split('/').pop());openPage(r.page)}

/* ---------- the calls the level page makes (same names as the old shell) ---------- */
function ready(win){
 if(G.f?.contentWindow===win)revealGame();
 else if(P.f?.contentWindow===win){P.f.classList.remove('hid');finish('page')}
}
function active(win){return (cur==='game'&&G.f&&G.f.contentWindow===win)||(cur==='page'&&P.f&&P.f.contentWindow===win)}
const startHidden=()=>false;
window.GBB_SHELL={LOG:LOGS,acceptPlay:win=>G.f?.contentWindow===win&&G.accepted,failed(win,error){if(G.f?.contentWindow===win)failure(G.tok,error)},go:(u)=>go(u),ready,active,startHidden,swipe:()=>{},get sat(){return sat()},get sab(){return sab()},app:true};

// WKWebView can resolve env() after load without changing innerHeight.
// Keep one pair of probes for the entire shell, including the game iframe.
function layoutKey(){return [innerWidth,innerHeight,sat(),sab()].join('|')}
function fitBox(b,key){
 if(!b.ready||b.disposed||key===b.layoutKey)return;
 b.layoutKey=key;
 // Callbacks belong to this screen and run in registration order (bars first).
 for(const fn of b.layouts||[])fn();
}
function fitViewport(){
 const key=layoutKey();
 for(const b of Object.values(S))if(b.active||b.key===pending)fitBox(b,key);
 G.f?.contentWindow?.GBB_fitSafe?.();
}
let fitFrame=0;
function queueFit(){
 if(!fitFrame)fitFrame=requestAnimationFrame(()=>{fitFrame=0;fitViewport()});
}
if(window.ResizeObserver){
 const observer=new ResizeObserver(fitViewport);
 for(const id of ['sa','sb'])observer.observe(document.getElementById(id));
}
for(const event of ['resize','orientationchange','pageshow','load'])addEventListener(event,queueFit);
window.visualViewport?.addEventListener('resize',queueFit);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)queueFit()});
queueFit();

/* No background page or level construction. HTTP cache remains available; gameplay is created only on Play. */

/* ---------- loading screen (the approved V5 Home background + logo, slim progress bar) ---------- */
let loadEl=null;
(function(){const o=document.createElement('div');o.id='v5load';
 const bl=document.createElement('div');bl.style.cssText='position:absolute;inset:-40px;background:url(phone3/v3/Home_01_Background.webp?v=1) center/cover;filter:blur(24px);transform:scale(1.08)';o.appendChild(bl);
 const st=document.createElement('div');st.style.cssText='position:absolute;left:0;top:0;width:1414px;height:3072px;transform-origin:0 0';
 const bg=new Image();bg.src='phone3/v3/Home_01_Background.webp?v=1';bg.style.cssText='position:absolute;left:0;top:0;width:1414px;height:3072px';st.appendChild(bg);
 const lg=new Image();lg.src='phone2/v3/Home_02_Logo_trim.webp?v=1';lg.style.cssText='position:absolute;left:142px;top:560px;width:1138px;height:564px';st.appendChild(lg);o.appendChild(st);
 const fit=()=>{const W=innerWidth,H=innerHeight,s=Math.min(W/1414,H/3072);st.style.transform='translate('+((W-1414*s)/2)+'px,'+((H-3072*s)/2)+'px) scale('+s+')'};fit();addEventListener('resize',fit);o.dispose=()=>removeEventListener('resize',fit);
 const bar=document.createElement('div');bar.style.cssText='position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 9%);transform:translateX(-50%);width:46%;max-width:220px;height:12px;border-radius:8px;background:rgba(9,41,87,.55);box-shadow:0 0 0 2.5px #092957 inset,0 2px 6px rgba(0,0,0,.25);overflow:hidden';
 const fill=document.createElement('div');fill.style.cssText='height:100%;width:8%;border-radius:8px;background:linear-gradient(#fff,#d9f3ff);box-shadow:0 0 0 2px #092957 inset;transition:width .3s';bar.appendChild(fill);o.appendChild(bar);
 document.body.appendChild(o);loadEl=o;fill.animate([{width:'8%'},{width:'90%'}],{duration:1800,easing:'ease-out'});o._fill=fill;})();
function hideLoad(){const o=loadEl;if(!o)return;loadEl=null;o.dispose();o._fill.getAnimations().forEach(a=>a.cancel());o.replaceChildren();startup.uncover=Math.round(now());o.remove()}


/* ---------- desktop playtest (mouse screens wider than a phone): centred phone viewport; phones never match ---------- */
try{if(matchMedia('(hover:hover) and (pointer:fine)').matches&&innerWidth/innerHeight>9/19.5+.02){const st=document.createElement('style');
 st.textContent='html{background:#0d1b2a!important;height:100%}body{position:relative!important;margin:0 auto!important;overflow:hidden!important;transform:translateZ(0);height:100vh!important;width:min(100vw,calc(100vh*9/19.5))!important;max-height:calc(100vw*19.5/9);top:max(0px,calc((100vh - 100vw*19.5/9)/2));box-shadow:0 0 0 1px rgba(255,255,255,.08),0 12px 48px rgba(0,0,0,.55);border-radius:14px}';
 document.head.appendChild(st)}}catch(e){}

/* ---------- hidden diagnostics view: 5 quick taps in the top-left corner (preview phone) ---------- */
let diagT=[],diagLast=0;
function diagTap(e){if(e.clientX>120||e.clientY>170)return;let pv=false;try{pv=localStorage.getItem('gbb_lifeprev')==='1'||localStorage.getItem('zhf')==='1'}catch(x){}if(!pv)return;const p=e.touches&&e.touches[0]?e.touches[0]:e;if(p.clientX>120||p.clientY>170)return;const n=performance.now();if(n-diagLast<120)return;diagLast=n;
 diagT=diagT.filter(x=>n-x<3000);diagT.push(n);if(diagT.length>=5){diagT=[];showDiag()}}
document.addEventListener('pointerdown',diagTap,true);
function showDiag(){try{GBBD.save()}catch(e){}let o=document.getElementById('zdiag');if(o){o.remove();return}o=document.createElement('div');o.id='zdiag';
 o.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(6,18,34,.96);color:#dfe;font:11px/1.35 ui-monospace,Menlo,monospace;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 8px) 8px 8px';
 const fmt=r=>new Date(r[0]).toTimeString().slice(0,8)+' '+r[1]+' '+r[2];const txt='Good Boy Bobo diagnostics '+new Date().toString().slice(0,24)+' | one-app V5 | on screen: '+cur+' | screens built: '+Object.keys(S).filter(k=>S[k].ready).join(',')+'\n'+GBBD.get().slice(-200).map(fmt).join('\n');
 const bar=document.createElement('div');bar.style.cssText='display:flex;gap:8px;margin-bottom:6px';const mk=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='font:700 14px system-ui;padding:8px 14px;border-radius:10px;border:0;background:#ffd45a;color:#123';b.onclick=fn;bar.appendChild(b)};
 const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('inputmode','none');ta.style.cssText='flex:1;background:#0b2238;color:#dfe;border:0;font:inherit;padding:6px';
 mk('Copy',function(){let ok=false;try{ta.focus();ta.setSelectionRange(0,ta.value.length);ok=document.execCommand('copy')}catch(e){}try{navigator.clipboard&&navigator.clipboard.writeText(txt).then(()=>{this.textContent='Copied!'}).catch(()=>{})}catch(e){}if(ok)this.textContent='Copied!';ta.blur()});mk('Clear log',()=>{GBBD.clear();o.remove()});mk('Close',()=>o.remove());
 o.appendChild(bar);o.appendChild(ta);document.body.appendChild(o)}
try{if(/[?&]diag=1/.test(location.search))setTimeout(showDiag,2500)}catch(e){}

/* ---------- start: put back any save the phone dropped, then Home ---------- */
const q=new URLSearchParams(location.search);
(window.GBB_CLOUD?GBB_CLOUD.ready:window.GBB_KEEP?GBB_KEEP.ready:Promise.resolve()).then(()=>0,()=>0).then(()=>{startup.restore=Math.round(now());const s=q.get('start');go(s?new URL(s,ROOT).href:HERE+'home_v3.html')});
/* small build label so the preview phone can tell it is on the newest build (preview only; removed before players move over) */
const BUILD='V5 '+version;try{const t=document.createElement('div');t.textContent=BUILD;t.style.cssText='position:fixed;left:22px;bottom:max(4px,calc(env(safe-area-inset-bottom,0px) - 22px));z-index:2147483000;font:600 9px system-ui;color:#fff;background:rgba(9,41,87,.55);padding:1px 5px;border-radius:6px;pointer-events:none';document.body.appendChild(t)}catch(e){}
window.GBB_APP={S,G,go,showScreen,timings,get pending(){return pending},get cur(){return cur},route,LOGS};
})();
