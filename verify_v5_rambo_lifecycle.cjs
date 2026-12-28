const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/v5/rambo.js','utf8');
const code=src.slice(src.indexOf('// ======== V5 Rambo video'),src.length);assert(code.includes('retainExtra'));
let now=0,id=0,max=0,creates=[],releases=[],Vids=[],raf=new Map(),interval=new Map(),timeouts=new Map(),events={},devents={},classes=new Set();
const dur={idleA:29,idleB:114,pleased:45,surprise:38,anticipation:42,concern:89,disappointment:108,victory:46,disback:108};
const gl=new Proxy({getProgramParameter:()=>true,getExtension:()=>({loseContext(){}}),createTexture:()=>({}),getAttribLocation:()=>0},{get:(t,k)=>k in t?t[k]:typeof k==='string'&&k.toUpperCase()===k?1:()=>({})});
const parent={insertBefore:n=>{n.isConnected=true}},sp={parentNode:parent,offsetLeft:0,offsetTop:0,offsetWidth:200,offsetHeight:300},im={parentNode:sp,offsetLeft:0,offsetTop:0,offsetWidth:200,offsetHeight:300};
function el(tag){if(tag==='video'){let src='';const v={paused:true,seeking:false,readyState:2,currentTime:0,ended:false,duration:1,addEventListener(){},setAttribute(){},removeAttribute(k){if(k==='src'&&src){releases.push(src);src='';v.readyState=0}},load(){},pause(){v.paused=true},play(){v.paused=false;v.ended=false},get src(){return src},set src(x){src=x;let n=x.match(/([^/]+)\.mp4/)[1];v.duration=dur[n]/24;creates.push(n);Vids.push(v);max=Math.max(max,Vids.filter(x=>x.src).length)}};return v}
return {style:{},isConnected:false,appendChild(){},getContext:()=>gl,remove(){this.isConnected=false}}}
const doc={hidden:false,head:{appendChild(){}},documentElement:{classList:{remove:x=>classes.delete(x),toggle:(x,y)=>y?classes.add(x):classes.delete(x)}},createElement:el,querySelector:()=>im,addEventListener:(n,f)=>(devents[n]??=[]).push(f)};
const S={li:1,goals:[{left:10}],moves:15,over:false};
const ctx={document:doc,window:null,performance:{now:()=>now},getComputedStyle:()=>({zIndex:2}),addEventListener:(n,f)=>(events[n]??=[]).push(f),setInterval:(f,t)=>{interval.set(++id,{f,t,next:now+t});return id},clearInterval:i=>interval.delete(i),clearTimeout:i=>timeouts.delete(i),setTimeout:(f,t)=>{timeouts.set(++id,{f,next:now+t});return id},requestAnimationFrame:f=>{raf.set(++id,f);return id},cancelAnimationFrame:i=>raf.delete(i),GBB_V5X:true,S_:()=>S,frameElement:null};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(code,ctx);
function advance(ms){for(let stop=now+ms;now<stop;){now+=1000/60;for(const v of Vids)if(v.src&&!v.paused){v.currentTime+=1/60;if(v.currentTime>=v.duration){v.currentTime=v.duration;v.ended=true;v.paused=true}}for(const [i,o] of [...interval])if(now>=o.next){o.next+=o.t;o.f()}for(const [i,o] of [...timeouts])if(now>=o.next){timeouts.delete(i);o.f()}const fs=[...raf];raf.clear();for(const [i,f] of fs)f(now)}}
const live=()=>Object.keys(ctx.GBB_RV.V());
const state=()=>ctx.GBB_RV.state();
advance(350);assert.equal(live().length,2);assert.equal(creates.filter(x=>!x.startsWith('idle')).length,0);
advance(600);ctx.GBB_RV.go('pleased');advance(3500);assert(creates.includes('pleased'));assert(!live().includes('pleased'));assert(max<=3);
advance(3000);assert(creates.includes('idleB'));assert(max<=3);
S.goals[0].left=6;S.moves=0;S.over=true;ctx.GBB_RV.sync();advance(9000);assert.equal(state().name,'disappointment');
S.moves=5;S.over=false;ctx.GBB_RV.sync();advance(6500);assert(creates.includes('disback'));assert(!live().includes('disback'));assert(max<=3);
doc.hidden=true;for(const f of devents.visibilitychange)f();assert.equal(live().length,0);assert.equal(raf.size,0);assert.equal(interval.size,0);
doc.hidden=false;for(const f of devents.visibilitychange)f();advance(350);assert.equal(live().length,2);
for(const f of events.pagehide)f();assert.equal(live().length,0);assert.equal(raf.size,0);assert.equal(interval.size,0);
console.log('PASS: startup 2 videos; reactions on demand; max 3 loaded clips; disback release; hidden and pagehide cleanup. Created:',creates.join(', '));
