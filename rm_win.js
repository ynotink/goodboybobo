/* Good Boy Bobo — Royal Match-style win payoff (private Pop preview first).
   Measured from Antonio's Royal Match recording:
   1) Leftover moves: one glowing streak shoots out of the Moves counter per move (~8 a second), lands on a toy,
      the toy flashes and becomes a blast. The counter ticks down as each one leaves.
   2) Bones: when the bonus blasts are done, bones burst up out of where the blasts went off — they pop toward
      you (grow, little hop and spin), hang for a beat, then stream one after another in a curve up into the
      goal box, which turns into the bones counter and counts up to exactly what the level pays. Light tick
      sound per bone, the counter bumps on every landing. Then the results screen shows the same number.
   Art is the game's own (ChatGPT fx set + the HUD bone icon). Tap-to-skip (FAST) skips all of it. */
(function(){
if(typeof S==='undefined'||typeof drawPiece!=='function')return;
const app=document.getElementById('app');if(!app)return;
const KC=390/1290,L=390/360,U=1290/390,X=v=>v*L*U,Y=v=>(v*L-12)*U;
const off=()=>window.G2OFF||0;
const fast=()=>{try{return FAST}catch(e){return false}};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IMG=k=>{const i=new Image();i.src=k;return i};
const SPK=IMG('fx2/sparkle_star.webp?v=1'),GLT=IMG('fx2/sparkle_glint.webp?v=1'),FLASH=IMG('fx2/match_yellow.webp?v=1'),BONE=IMG('a/g2/bone_icon_Display.webp');
const sfx=(n,o)=>{try{window.BA&&BA.play&&BA.play(n,o)}catch(e){}};
setTimeout(()=>{sfx('kids/bones1',{vol:0});sfx('kids/bones2',{vol:0});sfx('kids/whoosh1',{vol:0})},1500);   // load the tick sounds ahead of time
const css=document.createElement('style');css.textContent=`
.rmw{position:absolute;left:0;top:0;pointer-events:none;z-index:45;will-change:transform,opacity}
.rmb{position:absolute;left:0;top:0;pointer-events:none;z-index:46;will-change:transform;filter:drop-shadow(0 3px 3px rgba(60,30,0,.35))}`;
document.head.appendChild(css);
const movesXY=()=>[X(209)*KC,Y(150)*KC+off()];
const goalXY=()=>{const B=window.G_BOX&&G_BOX[0];return B?[(B[0]+B[2]/2)*KC,(B[1]+B[3]/2)*KC+off()]:[X(99)*KC,Y(165)*KC+off()]};
const put=(im,cls,w)=>{const e=im.cloneNode();e.className=cls;e.style.width=w+'px';e.style.height=w+'px';app.appendChild(e);return e};
const at=(e,x,y,w,s=1,r=0,o=1)=>{e.style.transform=`translate(${x-w/2}px,${y-w/2}px) rotate(${r}deg) scale(${s})`;e.style.opacity=o};
const ease={inOut:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,in:t=>t*t*t,out:t=>1-Math.pow(1-t,3),back:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};
const bez=(a,c,b,t)=>[(1-t)*(1-t)*a[0]+2*(1-t)*t*c[0]+t*t*b[0],(1-t)*(1-t)*a[1]+2*(1-t)*t*c[1]+t*t*b[1]];
function tween(ms,f){return new Promise(res=>{const t0=performance.now();(function tk(t){const u=Math.min(1,(t-t0)/ms);f(u);if(u<1)requestAnimationFrame(tk);else res()})(t0)})}

/* 1) streak from the Moves counter to the toy that turns into a blast */
function streak(cell){if(fast()||RM)return;let to;try{to=center(cell)}catch(e){return}
 const from=movesXY(),c=[(from[0]+to[0])/2+(to[0]<from[0]?-30:30),Math.min(from[1],to[1])-40];
 const w=48,h=put(SPK,'rmw',w);h.style.mixBlendMode='screen';let lastG=0;sfx('kids/whoosh1',{gap:60,vol:.35});
 let px=null,py=null;tween(300,u=>{const e=ease.in(u*.8+.2*u*u),[x,y]=bez(from,c,to,e);at(h,x,y,w,.8+.4*u,u*300);
  // dense glowing tail: fill the gap since last frame so it reads as one bright comet streak
  if(px!=null){const d=Math.hypot(x-px,y-py),k=Math.max(1,Math.ceil(d/6));for(let j=1;j<=k;j++){const gx=px+(x-px)*j/k,gy=py+(y-py)*j/k,gs=26;const g=put(GLT,'rmw',gs);g.style.mixBlendMode='screen';at(g,gx,gy,gs,1,0,1);g.animate([{opacity:1,transform:g.style.transform},{opacity:0,transform:g.style.transform+' scale(.25)'}],{duration:340,easing:'cubic-bezier(.3,0,.6,1)'}).onfinish=()=>g.remove()}}px=x;py=y}).then(()=>{h.remove();
  const f=put(FLASH,'rmw',64);at(f,to[0],to[1],64,.4,0,1);f.animate([{transform:`translate(${to[0]-32}px,${to[1]-32}px) scale(.4)`,opacity:1},{transform:`translate(${to[0]-32}px,${to[1]-32}px) scale(1.25)`,opacity:0}],{duration:300,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>f.remove();
  const el=cell.p&&cell.p.el;if(el)el.animate([{scale:'1'},{scale:'1.28'},{scale:'.95'},{scale:'1'}],{duration:280,easing:'ease-out'})})}
const _dp=drawPiece;
drawPiece=function(p){const r=_dp.apply(this,arguments);try{if(S.over&&p&&p.sp&&p.dc!=null&&!p._rmw&&!fast()){p._rmw=1;const cell=allCells().find(c=>c.p===p);if(cell)streak(cell)}}catch(e){}return r};

/* 2) bones burst out of the bonus blasts while they go off, then stream into the counter */
let R=null;   // one win's bones run
function run(){if(R)return R;
 let k=0;try{k=S.score/target3()}catch(e){}const st=k>=1?3:k>=.65?2:1;
 const est=window.Eco&&Eco.winBones?Eco.winBones(st):[5,7,10][st-1];
 R={est,n:Math.min(36,Math.max(16,est*3)),spawned:0,arrived:0,fl:[],spots:[],saved:S.goals};
 S.goals=[{k:'bones',left:0,_rm:1}];return R}
function show(v){if(S.goals[0]&&S.goals[0]._rm){S.goals[0].left=v;try{drawGoals()}catch(e){}}}
function tick(){const r=R;if(!r)return;r.arrived++;const g=goalXY();show(Math.max(1,Math.round(r.arrived*r.est/r.n)));
 sfx(r.arrived%2?'kids/bones1':'kids/bones2',{gap:25,vol:.55,rate:1+Math.min(.25,r.arrived*.008)});
 const B=window.G_BOX&&G_BOX[0];if(B){const b=put(BONE,'rmb',B[2]*KC);at(b,g[0],g[1],B[2]*KC);b.animate([{transform:b.style.transform+' scale(1)'},{transform:b.style.transform+' scale(1.35)'},{transform:b.style.transform+' scale(1)'}],{duration:220,easing:'ease-out'}).onfinish=()=>b.remove()}}
// one bone: pops toward you spinning, hangs a beat, then curves up into the counter
function bone(s){const r=R;r.spawned++;const p=new Promise(res=>{const g=goalXY(),sx=s[0]+(Math.random()-.5)*40,sy=s[1]+(Math.random()-.5)*30;
  const w=44,b=put(BONE,'rmb',w),hx=sx+(Math.random()-.5)*80,hy=sy-34-Math.random()*56,r0=(Math.random()-.5)*60,ph=Math.random()*6,sp=9+Math.random()*5;
  const spin=t=>Math.max(.22,Math.abs(Math.cos(ph+t*sp)));const t0=performance.now();const T=()=>(performance.now()-t0)/1000;
  const atS=(x,y,sc,rot)=>{b.style.transform=`translate(${x-w/2}px,${y-w/2}px) rotate(${rot}deg) scale(${sc*spin(T())},${sc})`};
  tween(240,u=>{const e=ease.back(u);atS(sx+(hx-sx)*ease.out(u),sy+(hy-sy)*ease.out(u),.3+1.3*e,r0*u)})
  .then(()=>tween(90+Math.random()*70,()=>atS(hx,hy,1.6,r0)))
  .then(()=>{const c=[hx+(g[0]-hx)*.15+(Math.random()-.5)*60,Math.min(hy,g[1])-60-Math.random()*40];
   return tween(430+Math.random()*80,u=>{const e=ease.in(u*.7+.3*u*u),[x,y]=bez([hx,hy],c,g,e);atS(x,y,1.6-1.0*e,r0*(1-e))})})
  .then(()=>{b.remove();tick();res()})});r.fl.push(p);return p}
const _beam=window.beam;if(_beam)window.beam=beam=function(cell){try{if(S.over&&cell&&!fast()&&!RM){const r=run(),c=center(cell);r.spots.push(c);
  const per=Math.max(2,Math.ceil(r.n/Math.max(4,Math.min(10,(S.bonusN||8)))));for(let i=0;i<per&&r.spawned<r.n;i++)setTimeout(()=>{if(R===r&&r.spawned<r.n)bone([c[0]+(Math.random()-.5)*60,c[1]+(Math.random()-.5)*60])},i*60)}}catch(e){}return _beam.apply(this,arguments)};
async function finish(total){if(fast()||RM||!total){if(R){S.goals=R.saved;R=null}return}
 const r=run();r.est=total;   // the real payout from here on
 const spots=r.spots.length?r.spots:[[110,380],[280,420],[200,520],[140,600],[260,640]];
 for(let i=r.spawned;i<r.n;i++){const s=spots[i%spots.length];await new Promise(z=>setTimeout(z,45));bone([s[0]+(Math.random()-.5)*60,s[1]+(Math.random()-.5)*60])}
 await Promise.all(r.fl);show(total);await new Promise(z=>setTimeout(z,450));S.goals=r.saved;R=null}
// the goal box shows the bones icon while it counts
const _gi=goalImg;goalImg=function(g){return g&&g.k=='bones'?'g2/bone_icon_Display':_gi.apply(this,arguments)};
const _res=window.g2results;
if(_res)window.g2results=async function(stars,b){try{await finish(b)}catch(e){}return _res.apply(this,arguments)};
window.rmwTest=async(b=10)=>{await finish(b)};   // review helper
// preview only: a small "Test win" button so the bonus can be judged without playing a whole level
addEventListener('load',()=>setTimeout(()=>{const b=document.createElement('button');b.textContent='Test win';
 b.style.cssText='position:fixed;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 6px);z-index:650;font:800 12px system-ui;color:#fff;background:rgba(23,58,26,.85);border:0;padding:8px 12px;border-radius:999px';
 b.onclick=()=>{try{window.GM&&GM.close&&GM.close();S.over=false;S.busy=false;S.moves=Math.max(S.moves,10);S.goals.forEach(g=>g.left=0);b.remove();win()}catch(e){}};document.body.appendChild(b)},1200));
})();
