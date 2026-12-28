/* Good Boy Bobo V5 — one-app shell (Dec 28 2026).
   - Screens: each V5 screen page (home_v3.html, map_v3.html, …) is read once and placed in its own sealed box (shadow root)
     inside this one page. Its own code runs unchanged, but "document" means its box, so screens never clash.
     The shared code (economy, sound engine, purchases, motion, painted-digit fallback) is loaded once for all of them.
   - Switching screens: the destination is prepared while the current screen remains visible, then the old screen is released.
   - Levels: one game frame (game_new.html, V5) is opened on Play and removed when you leave. No hidden level warmup.
   - It answers the same GBB_SHELL calls the level page already makes (go, ready, active, startHidden, sat, sab). */
(function(){
'use strict';
const ROOT=new URL('../../',location.href).href;          // site root
const HERE=new URL('./',location.href).href;              // bovo11/rd/
const SCR={home:'home_v3.html',map:'map_v3.html',toys:'toys_v3.html',friends:'friends_v3.html',shop:'shop_v3.html',settings:'settings_v3.html'};
const TABS=['home','map','toys','friends','shop'];
/* Memory-first preview: keep the foreground screen and only its destination during an atomic transition. */
// Retain only the foreground screen. A destination may coexist briefly during its atomic transition.
const KEEP=new Set();
const LOGS=[];const log=(...a)=>{LOGS.push([Date.now()%1e6,...a]);if(LOGS.length>300)LOGS.shift();try{window.GBBD&&GBBD.log(a[0],a.slice(1).join(' '))}catch(e){}};

/* ---------- diagnostics (same keys as the old shell; z* keys never count as save changes) ---------- */
window.GBBD=(function(){const K='zdiag';let L=[];try{L=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}
 let dirty=false;const save=()=>{dirty=false;try{localStorage.setItem(K,JSON.stringify(L.slice(-400)))}catch(e){}};
 function lg(t,d){L.push([Date.now(),t,String(d==null?'':d).slice(0,160)]);if(L.length>440)L=L.slice(-400);if(!dirty){dirty=true;setTimeout(save,400)}}
 let hb=0,end='';try{hb=+localStorage.getItem('zdiag_hb')||0;end=localStorage.getItem('zdiag_end')||''}catch(e){}
 const now=Date.now();
 if(!hb)lg('boot','first launch');else if(end==='hide')lg('boot','normal: app was in the background '+Math.round((now-hb)/1000)+'s');else if(end==='unload')lg('boot','normal: page closed');
 else lg('boot',(now-hb<20000?'UNEXPECTED RELOAD after '+Math.round((now-hb)/1000)+'s: last session never closed (web view killed - memory?)':'last session ended unseen ('+Math.round((now-hb)/60000)+' min)'));
 lg('boot-info','one-app V5 '+innerWidth+'x'+innerHeight+'@'+devicePixelRatio);
 try{localStorage.setItem('zdiag_end','');localStorage.setItem('zdiag_hb',String(now))}catch(e){}
 setInterval(()=>{try{if(!document.hidden)localStorage.setItem('zdiag_hb',String(Date.now()))}catch(e){}},2000);
 addEventListener('pagehide',()=>{try{localStorage.setItem('zdiag_end','unload')}catch(e){}save()});
 document.addEventListener('visibilitychange',()=>{try{localStorage.setItem('zdiag_end',document.hidden?'hide':'');localStorage.setItem('zdiag_hb',String(Date.now()))}catch(e){}lg('app',document.hidden?'to background':'to foreground');if(document.hidden)save()});
 const hook=(w,tag)=>{try{w.addEventListener('error',e=>{const t=e.target;if(t&&t!==w&&(t.src||t.href))lg('file-fail',tag+' '+String(t.src||t.href).split('/').slice(-2).join('/'));else lg('js-error',tag+' '+(e.message||'')+' @'+String(e.filename||'').split('/').pop()+':'+(e.lineno||''))},true);
  w.addEventListener('unhandledrejection',e=>lg('promise',tag+' '+String(e.reason&&e.reason.message||e.reason)))}catch(e){}};hook(window,'app');
 return {log:lg,hook,get:()=>L,clear:()=>{L=[];save()},save}})();

/* ---------- small helpers ---------- */
const sat=()=>document.getElementById('sa').getBoundingClientRect().height,sab=()=>document.getElementById('sb').getBoundingClientRect().height;
const snap=()=>{const o=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(gbb|rv_|v5p:gbb)/.test(k)&&!/settings/.test(k))o.push(k+'='+localStorage.getItem(k))}return o.sort().join('|')};
const HAP=()=>{try{if(JSON.parse(localStorage.getItem('gbb_settings')||'{}').vib===0)return}catch(e){}try{if(window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.haptic2){webkit.messageHandlers.haptic2.postMessage({t:'impact',style:'medium'});return}}catch(e){}try{navigator.vibrate&&navigator.vibrate(16)}catch(e){}};
const BTN='.k-pr,.k-btn,.tap,.imgbtn,.bimg,.bt,.it,.buy,.restore,.cl-btn,.qb,.btn,.lvb,button,[role=button],a[href]';
function nextLevel(){let mx=0;try{let raw=localStorage.getItem('gbb_play');try{if(sessionStorage.getItem('gbb_v5prog')==='1'){const t=localStorage.getItem('v5p:gbb_play');if(t!==null&&t!=='\u0000del')raw=t}}catch(e){}const g=JSON.parse(raw||'{}');for(const k in (g.stars||{}))mx=Math.max(mx,+k+1)}catch(e){}return Math.min(500,mx+1)}
let lastInput=0;

/* ---------- screens in sealed boxes ---------- */
const S={};             // key -> {host, root, body, held:[], mine, active, ready}
let cur=null;           // key of the screen (or 'game'/'page') on top
const srcCache={};
const fetchSrc=k=>srcCache[k]||(srcCache[k]=fetch(HERE+SCR[k],{cache:'no-cache'}).then(r=>r.text()));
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
function makeCtx(key,host,root,body){
 const box=S[key];
 const d=new Proxy(document,{get(t,p){switch(p){
   case 'getElementById':return id=>root.getElementById(id);
   case 'querySelector':return s=>root.querySelector(s);
   case 'querySelectorAll':return s=>root.querySelectorAll(s);
   case 'getElementsByTagName':return n=>root.querySelectorAll(n);
   case 'getElementsByClassName':return n=>root.querySelectorAll('.'+n.trim().split(/\s+/).join('.'));
   case 'body':return body;case 'head':return root;case 'documentElement':return host;
   case 'readyState':return 'complete';case 'currentScript':return null;
   case 'addEventListener':return (ty,fn,o)=>{if(ty==='DOMContentLoaded'||ty==='readystatechange')return sT(fn,0);document.addEventListener(ty,fn,o);box.lst.push([document,ty,fn,o])};}
  const v=Reflect.get(t,p,t);return typeof v==='function'?v.bind(t):v}});
 const raf=cb=>{if(box.disposed)return 0;if(!box.active){box.held.push(cb);return 0}return requestAnimationFrame(t=>{if(box.disposed)return;if(!box.active){box.held.push(cb);return}cb(t)})};
 const T=box.timers=new Set(),L=box.lst=[];
 const sI=(f,ms,...a)=>{const id=setInterval(()=>{if(!box.disposed&&box.active&&!document.hidden)f(...a)},ms);T.add(id);return id};
  const sT=(f,ms,...a)=>{const id=setTimeout(()=>{T.delete(id);if(!box.disposed)f(...a)},ms);T.add(id);return id};
  const obs=new Set();box.observers=obs;
  /* shared libraries keep what a screen registers with them (motion button bindings add window listeners; Eco/cloud keep callbacks),
     which kept every closed screen alive. Each screen gets wrappers whose registrations are undone when the screen is released. */
  const disp=box.disp=[];const relay=f=>{const slot={f};disp.push(()=>{slot.f=null});return (...a)=>slot.f&&slot.f(...a)};
  const wrapOn=o=>o&&new Proxy(o,{get(t,p){if(p==='on'&&typeof t.on==='function')return f=>{const r=t.on(relay(f));if(typeof r==='function')disp.push(r);return r};const v=Reflect.get(t,p,t);return typeof v==='function'?v.bind(t):v}});
  const MOT=window.GBBMotion&&new Proxy(window.GBBMotion,{get(t,p){if(p==='bindButton')return (...a)=>{const d=t.bindButton(...a);if(typeof d==='function')disp.push(d);return d};const v=Reflect.get(t,p,t);return typeof v==='function'?v.bind(t):v}});
  const ECO=wrapOn(window.Eco),CLD=wrapOn(window.GBB_CLOUD),KEP=wrapOn(window.GBB_KEEP);
  class ScreenObserver extends MutationObserver{constructor(fn){super((...a)=>{if(!box.disposed)fn(...a)});obs.add(this)}}
 const ael=(ty,fn,o)=>{if(ty==='load'||ty==='DOMContentLoaded')return sT(()=>{try{fn.call(window,new Event(ty))}catch(e){GBBD.log('js-error',key+' onload '+e.message)}},0);if(ty==='pageshow'||ty==='pagehide'){(box.pg=box.pg||[]).push([ty,fn]);return}window.addEventListener(ty,fn,o);box.lst.push([window,ty,fn,o])};
 const BAx={music:n=>{box.mine=n;if(box.active&&window.BA)BA.music(n)},play:(n,o)=>{if(box.active&&window.BA)return BA.play(n,o)},apply:()=>window.BA&&BA.apply(),
  nav:u=>go(new URL(u,HERE+SCR[key]).href),unlock:()=>window.BA&&BA.unlock(),chMusic:c=>window.BA&&BA.chMusic&&BA.chMusic(c),get MUS(){return window.BA&&BA.MUS},
  get mine(){return box.mine},get shift(){return window.BA&&BA.shift},get playing(){return window.BA&&BA.playing},get state(){return window.BA&&BA.state},get ready(){return window.BA&&BA.ready}};
 const own={};   // globals a screen sets for itself (GBBars, GBDaily, …) stay with that screen
 const w=new Proxy(window,{get(t,p){if(p==='frameElement')return host;if(p==='BA')return BAx;if(p==='document')return d;if(p==='requestAnimationFrame')return raf;if(p==='addEventListener')return ael;if(p==='setInterval')return sI;if(p==='setTimeout')return sT;if(p==='MutationObserver')return ScreenObserver;if(p==='GBBMotion')return MOT;if(p==='Eco')return ECO;if(p==='GBB_CLOUD')return CLD;if(p==='GBB_KEEP')return KEP;
   if(p==='parent'||p==='top'||p==='self'||p==='window'||p==='globalThis')return w;if(p in own)return own[p];
   const v=Reflect.get(t,p,t);return (typeof v==='function'&&!/^[A-Z]/.test(String(p)))?v.bind(t):v},
  set(t,p,v){if(/^GB(Bars|Daily|HomeAnim)$/.test(String(p))){own[p]=v;return true}t[p]=v;return true},has(t,p){return p in own||p in t}});
 return {d,w,raf,ael,BAx,own,sI,sT,ScreenObserver,MOT,ECO,CLD,KEP};}
function run(code,ctx,tag){
 try{const f=new Function('document','window','self','globalThis','parent','top','frameElement','addEventListener','requestAnimationFrame','BA','GBBars','GBDaily','GBHomeAnim','setInterval','setTimeout','MutationObserver','GBBMotion','Eco','GBB_CLOUD','GBB_KEEP',
   '"use strict";\n'+code.replace(/^\s*['"]use strict['"];?/,''));
  // bare GBBars/GBDaily used by screen code resolve to this screen's own copy (set when bars.js/daily.js run in the box)
  const g=n=>ctx.own[n];
  f.call(ctx.w,ctx.d,ctx.w,ctx.w,ctx.w,ctx.w,ctx.w,ctx.w.frameElement,ctx.ael,ctx.raf,ctx.BAx,
   new Proxy({},{get:(o,p)=>{const b=g('GBBars');const v=b&&b[p];return typeof v==='function'?v.bind(b):v}}),
   new Proxy({},{get:(o,p)=>{const b=g('GBDaily');const v=b&&b[p];return typeof v==='function'?v.bind(b):v}}),undefined,ctx.sI,ctx.sT,ctx.ScreenObserver,ctx.MOT,ctx.ECO,ctx.CLD,ctx.KEP)}
 catch(e){GBBD.log('js-error',tag+' '+(e&&e.message));console.error(tag,e)}}
const libSrc={};const getLib=u=>libSrc[u]||(libSrc[u]=fetch(new URL(u,HERE).href).then(r=>r.text()));
const PER_SCREEN=/(^|\/)(bars|daily)\.js/;    // run inside each box (they draw into the screen); everything else is shared and already loaded once
async function build(key){
 if(S[key])return S[key].built;
 const box=S[key]={key,held:[],active:false,mine:null};
 box.built=(async()=>{
  const html=await fetchSrc(key);if(box.disposed)return;const doc=new DOMParser().parseFromString(html,'text/html');
  const host=document.createElement('div');host.className='scr off';host.id='scr-'+key;host.dataset.key=key;
  const root=host.attachShadow({mode:'open'});const body=document.createElement('div');body.className='gbody';
  const base=document.createElement('style');base.textContent=':host{display:block}.gbody{position:absolute;inset:0;overflow:hidden}';root.appendChild(base);
  doc.querySelectorAll('style').forEach(s=>{const n=document.createElement('style');n.textContent=boxCss(s.textContent);root.appendChild(n)});
  doc.querySelectorAll('link[rel=stylesheet]').forEach(l=>{const n=document.createElement('link');n.rel='stylesheet';n.href=new URL(l.getAttribute('href'),HERE+SCR[key]).href;root.appendChild(n)});
  root.appendChild(body);
  const scripts=[];
  [...doc.body.childNodes].forEach(n=>{if(n.nodeType===1&&(n.tagName==='SCRIPT'||n.tagName==='STYLE'||n.tagName==='LINK'))return;body.appendChild(document.importNode(n,true))});
  doc.querySelectorAll('script').forEach(s=>scripts.push(s.getAttribute('src')?{src:s.getAttribute('src')}:{code:s.textContent}));
  Object.assign(box,{host,root,body});
  document.body.appendChild(host);
  // sounds + buzz for taps inside the box (the main page can't see inside a sealed box)
  root.addEventListener('pointerdown',e=>{lastInput=Date.now();const t=e.target;if(t&&t.closest&&t.closest(BTN)&&!t.closest('.off,[disabled]'))HAP();diagTap(e)},true);
  root.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('.tap,.imgbtn,.bimg,.gnav .it,.nav .it,.qb,.btn');if(el&&!el.dataset.nosnd&&box.active&&window.BA)BA.play(el.dataset.snd||'tap',{gap:80});
   const a=e.target.closest&&e.target.closest('a[href]');if(a&&!a.target&&!e.defaultPrevented){const u=new URL(a.getAttribute('href'),HERE+SCR[key]);if(u.origin===location.origin){e.preventDefault();go(u.href)}}},true);
  // build visible-but-hidden so the screen's own layout code measures real sizes
  host.classList.remove('off');host.classList.add('warm');
  const ctx=makeCtx(key,host,root,body);box.ctx=ctx;
  for(const s of scripts){
   if(box.disposed)return;if(s.src){if(PER_SCREEN.test(s.src)){const code=await getLib(s.src);if(box.disposed)return;run(code,ctx,key+':'+s.src)}continue}
   run(s.code,ctx,key)}
  await new Promise(r=>setTimeout(r,30));
  if(box.disposed)return;box.ready=true;box.prog=nextLevel();log('screen-built',key);
  if(!box.active){host.classList.add('off');host.classList.remove('warm')}
 })();
 return box.built}
function pictures(root){const ps=[];const VW=innerWidth,VH=innerHeight;
 root.querySelectorAll('img').forEach(i=>{if(!i.getAttribute('src'))return;const r=i.getBoundingClientRect();if(r.width*r.height<900||r.bottom<0||r.top>VH||r.right<0||r.left>VW)return;ps.push(i.decode?i.decode().catch(()=>{}):Promise.resolve())});
 return Promise.all(ps)}
function pauseBox(b){b.active=false;try{b.root.querySelectorAll('video').forEach(v=>{if(!v.paused){v._was=1;v.pause()}})}catch(e){}(b.pg||[]).forEach(([t,f])=>{if(t==='pagehide')try{f({persisted:true})}catch(e){}})}
function resumeBox(b){b.active=true;const h=b.held.splice(0);h.forEach(cb=>b.ctx.raf(cb));try{b.root.querySelectorAll('video').forEach(v=>{if(v._was||v.autoplay){v._was=0;const p=v.play();p&&p.catch&&p.catch(()=>{})}})}catch(e){}
 (b.pg||[]).forEach(([t,f])=>{if(t==='pageshow')try{f({persisted:true})}catch(e){}});if(b.mine&&window.BA)BA.music(b.mine)}
/* Home, Map and Toy Box read your progress once when they are built, so after a win they are rebuilt (old timers and listeners removed) */
const PROG=new Set(['home','map','toys']);
const stale=k=>PROG.has(k)&&S[k]&&S[k].ready&&S[k].prog!==nextLevel();
function teardown(k){const b=S[k];if(!b)return;delete S[k];if(b.active)pauseBox(b);b.disposed=true;b.active=false;b.host?.classList.add('off');b.timers?.forEach(id=>{clearInterval(id);clearTimeout(id)});b.lst?.forEach(([t,ty,fn,o])=>t.removeEventListener(ty,fn,o));b.observers?.forEach(o=>o.disconnect());b.disp?.forEach(f=>{try{f()}catch(e){}});if(k==='shop'&&window.GBBStore)GBBStore.onChange=null;b.held.length=0;b.root?.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.querySelectorAll('source').forEach(s=>s.remove());v.load()});b.host?.remove();log('screen-release',k)}
let showTok=0;
async function showScreen(key){
 const tok=++showTok,t0=performance.now();
  if(G.f&&cur!=='game')closeGame();
 if(stale(key)&&cur!==key)teardown(key);
 await build(key);if(tok!==showTok||!S[key]?.host)return;
 const b=S[key];if(cur===key&&b.active){for(const k of Object.keys(S))if(k!==key)teardown(k);return}
 b.host.classList.remove('off');b.host.classList.add('warm');b.host.style.zIndex='2';
 const tp=performance.now();await Promise.race([pictures(b.root),new Promise(r=>setTimeout(r,2500))]);const tq=performance.now();
 if(tok!==showTok){if(cur!==key){b.host.classList.add('off');b.host.classList.remove('warm')}return}
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(tok!==showTok||S[key]!==b)return;const tr=performance.now();
 resumeBox(b);b.host.classList.remove('warm');b.host.style.zIndex='1';
 const prev=cur;cur=key;
 for(const k in S){if(k!==key&&S[k].host){if(S[k].active)pauseBox(S[k]);S[k].host.classList.add('off');S[k].host.classList.remove('warm');S[k].host.style.zIndex=''}}
 if(G.f&&prev==='game')closeGame();
 if(P.f&&prev==='page')closePage();
 hideLoad();
 for(const k of Object.keys(S))if(k!==key&&!KEEP.has(k))teardown(k);
 if(!KEEP.has(key)&&G.f&&G.pre&&!G.want&&cur!=='game'){G.f.remove();G.f=null;log('level-drop','left Home/Map')}
 log('screen-show',key+' '+Math.round(performance.now()-t0)+'ms (build '+Math.round(tp-t0)+' pics '+Math.round(tq-tp)+' frame '+Math.round(tr-tq)+')')}

/* ---------- the level (one game frame) ---------- */
const G={f:null,rel:null,snap:null,pre:false,want:false};
function gameUrl(u){const x=new URL(u,ROOT);x.pathname=x.pathname.replace(/game_new\.html$/,'game_v5.html');   /* the new app plays levels on the V5-only level page */
 x.searchParams.delete('b');if(!x.searchParams.has('v5'))x.searchParams.set('v5','1');return x.href}
function openGame(u,pre){if(pre)return;const href=gameUrl(u);++showTok;
 if(G.f&&G.rel===href&&G.snap===snap()&&!G.used){if(!pre){G.want=true;G.pre=false;G.used=true;G.t0=performance.now();log('go','level (prepared)');if(G.ready)revealGame()}return}
 if(G.f&&cur==='game'&&!pre){/* replay / next level from inside the level */}
 if(G.f&&!(cur==='game'&&!pre)){G.f.remove();G.f=null}
 const f=document.createElement('iframe');f.className='gframe hid';f.setAttribute('allow','autoplay');f.src=href;
 const old=G.f;Object.assign(G,{f,rel:href,snap:snap(),pre:!!pre,want:!pre,used:!pre,ready:false,t0:performance.now()});document.body.appendChild(f);
 f.addEventListener('load',()=>{try{GBBD.hook(f.contentWindow,'level');f.contentWindow.addEventListener('pointerdown',e=>{lastInput=Date.now();diagTap(e)},true)}catch(e){}});
 G.old=old;log(pre?'level-prepare':'go','level '+new URL(href).searchParams.get('lv'))}
async function revealGame(){if(!G.f||!G.want)return;const f=G.f;
 try{const d=f.contentDocument;if(d)await Promise.race([pictures(d),new Promise(r=>setTimeout(r,3000))])}catch(e){}
 if(G.f!==f||!G.want)return;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(G.f!==f||!G.want)return;
 f.classList.remove('hid');cur='game';
 for(const k of Object.keys(S))teardown(k);
 if(G.old){const o=G.old;G.old=null;setTimeout(()=>o.remove(),60)}
 try{f.contentWindow.GBB_show&&f.contentWindow.GBB_show()}catch(e){}
 hideLoad();log('screen-show','level '+Math.round(performance.now()-(G.t0||0))+'ms')}
function closeGame(){const f=G.f;if(!f)return;G.f=null;G.want=false;G.ready=false;try{f.contentWindow.GBB_hide&&f.contentWindow.GBB_hide()}catch(e){}f.classList.add('hid');setTimeout(()=>f.remove(),120)}
// other pages (privacy, support, classic extras opened from Settings): a plain frame on top
const P={f:null};
function openPage(href){++showTok;if(P.f)P.f.remove();const f=document.createElement('iframe');f.className='gframe hid';f.src=href;P.f=f;document.body.appendChild(f);P.want=true}
function closePage(){const f=P.f;if(!f)return;P.f=null;f.classList.add('hid');setTimeout(()=>f.remove(),120)}

/* ---------- where a link goes ---------- */
function route(u){const x=new URL(u,ROOT);x.searchParams.delete('b');x.searchParams.delete('start');const rel=x.href.startsWith(ROOT)?x.href.slice(ROOT.length):x.href,path=rel.split(/[?#]/)[0];
 if(/^game_(new|v5)\.html$/.test(path))return{game:x.href};
 if(path===''||/^index\.html$/.test(path)||/^bovo11\/index\.html$/.test(path)||/home_v3\.html$/.test(path))return{scr:'home'};
 if(/^map\.html$/.test(path)||/^bovo10\/index\.html$/.test(path)||/map_v3\.html$/.test(path))return{scr:'map'};
 let m=path.match(/^bovo11\/(?:rd\/)?(toys|friends|shop|settings)(?:_v3)?\.html$/);if(m)return{scr:m[1]};
 if(/app_v5\.html$/.test(path))return{scr:'home'};
 return{page:x.href}}
let lastGo={k:'',t:0};
function go(u){const r=route(u),k=r.game||r.scr||r.page,now=Date.now();
 if(lastGo.k===k&&now-lastGo.t<700){log('go-dup',k.split('/').pop());return}lastGo={k,t:now};
 if(r.game)return openGame(r.game,false);
 if(r.scr){log('go',r.scr);return showScreen(r.scr)}
 log('go','page '+r.page.split('/').pop());openPage(r.page)}

/* ---------- the calls the level page makes (same names as the old shell) ---------- */
function ready(win){if(G.f&&G.f.contentWindow===win){G.ready=true;log('level-ready',Math.round(performance.now()-(G.t0||0))+'ms');if(G.want)revealGame();return}
 if(P.f&&P.f.contentWindow===win&&P.want){P.want=false;P.f.classList.remove('hid');cur='page';for(const k of Object.keys(S))teardown(k)}}
function active(win){return (cur==='game'&&G.f&&G.f.contentWindow===win)||(cur==='page'&&P.f&&P.f.contentWindow===win)}
function startHidden(win){return !!(G.f&&G.f.contentWindow===win&&G.pre&&!G.want)}
window.GBB_SHELL={LOG:LOGS,go:(u)=>go(u),ready,active,startHidden,swipe:()=>{},get sat(){return sat()},get sab(){return sab()},app:true};

/* No background page or level construction. HTTP cache remains available; gameplay is created only on Play. */

/* ---------- loading screen (the approved V5 Home background + logo, slim progress bar) ---------- */
let loadEl=null;
(function(){const o=document.createElement('div');o.id='v5load';
 const bl=document.createElement('div');bl.style.cssText='position:absolute;inset:-40px;background:url(v3/Home_01_Background.webp?v=1) center/cover;filter:blur(24px);transform:scale(1.08)';o.appendChild(bl);
 const st=document.createElement('div');st.style.cssText='position:absolute;left:0;top:0;width:1414px;height:3072px;transform-origin:0 0';
 const bg=new Image();bg.src='v3/Home_01_Background.webp?v=1';bg.style.cssText='position:absolute;left:0;top:0;width:1414px;height:3072px';st.appendChild(bg);
 const lg=new Image();lg.src='v3/Home_02_Logo_trim.webp?v=1';lg.style.cssText='position:absolute;left:142px;top:560px;width:1138px;height:564px';st.appendChild(lg);o.appendChild(st);
 const fit=()=>{const W=innerWidth,H=innerHeight,s=Math.min(W/1414,H/3072);st.style.transform='translate('+((W-1414*s)/2)+'px,'+((H-3072*s)/2)+'px) scale('+s+')'};fit();addEventListener('resize',fit);
 const bar=document.createElement('div');bar.style.cssText='position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 9%);transform:translateX(-50%);width:46%;max-width:220px;height:12px;border-radius:8px;background:rgba(9,41,87,.55);box-shadow:0 0 0 2.5px #092957 inset,0 2px 6px rgba(0,0,0,.25);overflow:hidden';
 const fill=document.createElement('div');fill.style.cssText='height:100%;width:8%;border-radius:8px;background:linear-gradient(#fff,#d9f3ff);box-shadow:0 0 0 2px #092957 inset;transition:width .3s';bar.appendChild(fill);o.appendChild(bar);
 document.body.appendChild(o);loadEl=o;let p=8;const t=setInterval(()=>{if(!loadEl){clearInterval(t);return}p=Math.min(90,p+6);fill.style.width=p+'%'},120);o._fill=fill;})();
function hideLoad(){const o=loadEl;if(!o)return;loadEl=null;o._fill.style.width='100%';setTimeout(()=>{o.style.opacity='0';setTimeout(()=>o.remove(),260)},120)}
setTimeout(hideLoad,8000);

/* ---------- desktop playtest (mouse screens wider than a phone): centred phone viewport; phones never match ---------- */
try{if(matchMedia('(hover:hover) and (pointer:fine)').matches&&innerWidth/innerHeight>9/19.5+.02){const st=document.createElement('style');
 st.textContent='html{background:#0d1b2a!important;height:100%}body{position:relative!important;margin:0 auto!important;overflow:hidden!important;transform:translateZ(0);height:100vh!important;width:min(100vw,calc(100vh*9/19.5))!important;max-height:calc(100vw*19.5/9);top:max(0px,calc((100vh - 100vw*19.5/9)/2));box-shadow:0 0 0 1px rgba(255,255,255,.08),0 12px 48px rgba(0,0,0,.55);border-radius:14px}';
 document.head.appendChild(st)}}catch(e){}

/* ---------- hidden diagnostics view: 5 quick taps in the top-left corner (preview phone) ---------- */
let diagT=[],diagLast=0;
function diagTap(e){let pv=false;try{pv=localStorage.getItem('gbb_lifeprev')==='1'||localStorage.getItem('zhf')==='1'}catch(x){}if(!pv)return;const p=e.touches&&e.touches[0]?e.touches[0]:e;if(p.clientX>120||p.clientY>170)return;const n=performance.now();if(n-diagLast<120)return;diagLast=n;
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
addEventListener('pointerdown',()=>{lastInput=Date.now()},true);

/* ---------- start: put back any save the phone dropped, then Home ---------- */
const q=new URLSearchParams(location.search);
(window.GBB_CLOUD?GBB_CLOUD.ready:window.GBB_KEEP?GBB_KEEP.ready:Promise.resolve()).then(()=>0,()=>0).then(()=>{const s=q.get('start');go(s?new URL(s,ROOT).href:HERE+'home_v3.html')});
/* small build label so the preview phone can tell it is on the newest build (preview only; removed before players move over) */
const BUILD='New app 4 review';try{const t=document.createElement('div');t.textContent=BUILD;t.style.cssText='position:fixed;left:6px;bottom:calc(env(safe-area-inset-bottom,0px) + 2px);z-index:2147483000;font:600 9px system-ui;color:#fff;background:rgba(9,41,87,.55);padding:1px 5px;border-radius:6px;pointer-events:none';document.body.appendChild(t)}catch(e){}
window.GBB_APP={S,G,go,showScreen,build,get cur(){return cur},route,LOGS};
})();
