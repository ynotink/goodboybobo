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
const F4=k=>IMG('a/fx4/'+k+'.webp?v=1'),F4m=k=>IMG('a/fx4/'+k+'_m.webp?v=2');
const SPK=F4('sparkle_4pt'),GLT=F4('sparkle_dot'),FLASH=F4('blast_flash_small'),BIG=F4m('blast_flash_big'),RING=F4m('shock_ring'),GLOW=F4m('glow_soft'),
 GOLD=[1,2,3,4].map(i=>F4('bone_gold_'+i)),BONE=GOLD[0];
const sfx=(n,o)=>{try{window.BA&&BA.play&&BA.play(n,o)}catch(e){}};
setTimeout(()=>{['kids/horn1','kids/poof1','kids/poof2','kids/whoosh2'].forEach(n=>sfx(n,{vol:0}));sfx('kids/bones1',{vol:0});sfx('kids/bones2',{vol:0});sfx('kids/whoosh1',{vol:0})},1500);   // load the tick sounds ahead of time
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
/* comet trails, drawn live on one canvas (Royal Match style): a bright line shoots out of the Moves counter
   and lands on the toy; its tail stays connected and then zips in after the head. Smooth at 60 fps. */
const TR=[];let trC=null,trX=null,trOn=false;
// the trail layer lives inside the game screen (390 wide, scaled to the phone) so beams start exactly at the Moves box on every phone size
let trW=390,trH=844;
function trCanvas(){if(trC)return;trC=document.createElement('canvas');trW=390;trH=app.offsetHeight||844;
 Object.assign(trC.style,{position:'absolute',left:'0',top:'0',width:trW+'px',height:trH+'px',pointerEvents:'none',zIndex:430});
 const k=window.G2K||1,d=Math.min(3,(devicePixelRatio||1)*k);trC.width=Math.round(trW*d);trC.height=Math.round(trH*d);trX=trC.getContext('2d');trX.setTransform(d,0,0,d,0,0);app.appendChild(trC)}
function trLoop(){if(!trX){trOn=false;return}trOn=true;const now=performance.now();trX.clearRect(0,0,trW,trH);
 for(let i=TR.length-1;i>=0;i--){const t=TR[i],u=(now-t.t0)/t.d;if(u>=1.55){TR.splice(i,1);continue}
  const hu=Math.min(1,u),head=1-Math.pow(1-hu,2.2),tail=Math.max(0,Math.min(1,(u-.45)/1.0));
  if(!t.hit&&u>=1){t.hit=1;t.land()}
  const P=v=>bez(t.a,t.c,t.b,v),N=14;trX.lineCap='round';
  // warm glow under, white-hot core on top, both tapering from head to tail
  const fade=u>1?Math.max(0,1-(u-1)/.55):1;
  for(const [wd,col,am] of [[26,'255,196,84',.22],[14,'255,226,150',.55],[6,'255,255,250',1]]){
   for(let k=0;k<N;k++){const v0=tail+(head-tail)*k/N,v1=tail+(head-tail)*(k+1)/N,f=(k+1)/N;const p0=P(v0),p1=P(v1);
    trX.strokeStyle='rgba('+col+','+(am*Math.sqrt(f)*fade).toFixed(3)+')';trX.lineWidth=wd*(.25+.75*f);trX.beginPath();trX.moveTo(p0[0],p0[1]);trX.lineTo(p1[0],p1[1]);trX.stroke()}}
  if(u<1){const h=P(head);trX.fillStyle='rgba(255,210,110,.35)';trX.beginPath();trX.arc(h[0],h[1],13,0,7);trX.fill();trX.fillStyle='#fff';trX.beginPath();trX.arc(h[0],h[1],6.5,0,7);trX.fill()}}
 if(TR.length)requestAnimationFrame(trLoop);else{trOn=false;trC.remove();trC=trX=null}}
function streak(cell){if(fast()||RM)return;let to;try{to=center(cell)}catch(e){return}
 trCanvas();const from=movesXY(),side=(to[0]<from[0]?-1:1),c=[(from[0]+to[0])/2+side*Math.min(36,Math.abs(to[0]-from[0])*.3),(from[1]+to[1])/2-14];
 sfx('kids/whoosh1',{gap:90,vol:.18});
 {const lf=put(FLASH,'rmw',40);lf.animate([{transform:`translate(${from[0]-20}px,${from[1]-20}px) scale(.4)`,opacity:1},{transform:`translate(${from[0]-20}px,${from[1]-20}px) scale(1.1)`,opacity:0}],{duration:200,easing:'ease-out'}).onfinish=()=>lf.remove()}
 TR.push({a:from,b:to,c,t0:performance.now(),d:230,land(){
  const f=put(FLASH,'rmw',70);f.animate([{transform:`translate(${to[0]-35}px,${to[1]-35}px) scale(.3)`,opacity:1},{transform:`translate(${to[0]-35}px,${to[1]-35}px) scale(1.2)`,opacity:0}],{duration:300,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>f.remove();
  const el=cell.p&&cell.p.el;if(el)el.animate([{scale:'1'},{scale:'1.3'},{scale:'.94'},{scale:'1'}],{duration:260,easing:'ease-out'})}});
 if(!trOn){trOn=true;requestAnimationFrame(trLoop)}}
const _dp=drawPiece;
drawPiece=function(p){const r=_dp.apply(this,arguments);try{if(S.over&&p&&p.sp&&p.dc!=null&&!p._rmw&&!fast()&&!window.GBB_V5X){p._rmw=1;const cell=allCells().find(c=>c.p===p);if(cell)streak(cell)}}catch(e){}return r};

/* 2) bones burst out of the bonus blasts while they go off, then stream into the counter */
let R=null;   // one win's bones run
function run(){if(R)return R;
 let k=0;try{k=S.score/target3()}catch(e){}const st=k>=1?3:k>=.65?2:1;
 const est=window.Eco&&Eco.winBones?Eco.winBones(st):[5,7,10][st-1];
 R={est,n:Math.min(36,Math.max(16,est*3)),spawned:0,arrived:0,fl:[],spots:[],saved:S.goals};
 S.goals=[{k:'bones',left:0,_rm:1}];return R}
function show(v){if(S.goals[0]&&S.goals[0]._rm){S.goals[0].left=v;try{drawGoals()}catch(e){}}}
function tick(){const r=R;if(!r)return;r.arrived++;const g=goalXY();show(Math.max(1,Math.round(r.arrived*r.est/r.n)));
 sfx(r.arrived%2?'kids/bones1':'kids/bones2',{gap:45,vol:.26,rate:1+Math.min(.25,r.arrived*.008)});
 {const sp=put(SPK,'rmw',34);sp.style.mixBlendMode='screen';sp.animate([{transform:`translate(${g[0]-17}px,${g[1]-17}px) scale(.3) rotate(0deg)`,opacity:1},{transform:`translate(${g[0]-17}px,${g[1]-17}px) scale(1.2) rotate(45deg)`,opacity:0}],{duration:300,easing:'ease-out'}).onfinish=()=>sp.remove()}
 const B=window.G_BOX&&G_BOX[0];if(B){const b=put(BONE,'rmb',B[2]*KC);at(b,g[0],g[1],B[2]*KC);b.animate([{transform:b.style.transform+' scale(1)'},{transform:b.style.transform+' scale(1.35)'},{transform:b.style.transform+' scale(1)'}],{duration:220,easing:'ease-out'}).onfinish=()=>b.remove()}}
// one bone: pops toward you spinning, hangs a beat, then curves up into the counter
function bone(s){const r=R;r.spawned++;const p=new Promise(res=>{const g=goalXY(),sx=s[0]+(Math.random()-.5)*40,sy=s[1]+(Math.random()-.5)*30;
  const w=46,box=document.createElement('div');box.className='rmb';box.style.width=w+'px';box.style.height=w+'px';box.style.filter='none';
  const gl=GLOW.cloneNode();Object.assign(gl.style,{position:'absolute',left:'-20%',top:'-20%',width:'140%',height:'140%',mixBlendMode:'screen',opacity:.35});
  const bi=GOLD[0].cloneNode();Object.assign(bi.style,{position:'absolute',left:0,top:'12%',width:'100%',height:'76%',objectFit:'contain',filter:'drop-shadow(0 3px 3px rgba(80,40,0,.35))'});
  box.appendChild(gl);box.appendChild(bi);app.appendChild(box);
  const hx=sx+(Math.random()-.5)*80,hy=sy-34-Math.random()*56,r0=(Math.random()-.5)*50,f0=Math.floor(Math.random()*4),fps=11+Math.random()*5,t0=performance.now();
  // spin: step through the 4 turned views of the bone
  const atS=(x,y,sc,rot)=>{const fi=(f0+Math.floor((performance.now()-t0)/1000*fps))%4;if(bi._f!==fi){bi._f=fi;bi.src=GOLD[fi].src}
   box.style.transform=`translate(${x-w/2}px,${y-w/2}px) rotate(${rot}deg) scale(${sc})`};
  tween(240,u=>{const e=ease.back(u);atS(sx+(hx-sx)*ease.out(u),sy+(hy-sy)*ease.out(u),.3+1.3*e,r0*u)})
  .then(()=>tween(90+Math.random()*70,()=>atS(hx,hy,1.6,r0)))
  .then(()=>{const c=[hx+(g[0]-hx)*.15+(Math.random()-.5)*60,Math.min(hy,g[1])-60-Math.random()*40];
   return tween(430+Math.random()*80,u=>{const e=ease.in(u*.7+.3*u*u),[x,y]=bez([hx,hy],c,g,e);atS(x,y,1.6-1.0*e,r0*(1-e));gl.style.opacity=.35*(1-e*.6)})})
  .then(()=>{box.remove();tick();res()})});r.fl.push(p);return p}
function boom(c){const f=put(BIG,'rmw',190);f.style.mixBlendMode='screen';f.animate([{transform:`translate(${c[0]-95}px,${c[1]-95}px) scale(.2) rotate(0deg)`,opacity:1},{transform:`translate(${c[0]-95}px,${c[1]-95}px) scale(1) rotate(25deg)`,opacity:1,offset:.35},{transform:`translate(${c[0]-95}px,${c[1]-95}px) scale(1.25) rotate(40deg)`,opacity:0}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>f.remove();
 const r=put(RING,'rmw',150);r.style.mixBlendMode='screen';r.animate([{transform:`translate(${c[0]-75}px,${c[1]-75}px) scale(.2)`,opacity:1},{transform:`translate(${c[0]-75}px,${c[1]-75}px) scale(1.5)`,opacity:0}],{duration:480,easing:'ease-out'}).onfinish=()=>r.remove()}
const _beam=window.beam;if(_beam)window.beam=beam=function(cell){try{if(S.over&&cell&&!fast()&&!RM&&!window.GBB_V5X){const r=run(),c=center(cell);r.spots.push(c);boom(c);
  const per=Math.max(2,Math.ceil(r.n/Math.max(4,Math.min(10,(S.bonusN||8)))));for(let i=0;i<per&&r.spawned<r.n;i++)setTimeout(()=>{if(R===r&&r.spawned<r.n)bone([c[0]+(Math.random()-.5)*60,c[1]+(Math.random()-.5)*60])},i*60)}}catch(e){}return _beam.apply(this,arguments)};
async function finish(total){if(fast()||RM||!total||window.GBB_V5X){if(R){S.goals=R.saved;R=null}return}
 const r=run();r.est=total;   // the real payout from here on
 const spots=r.spots.length?r.spots:[[110,380],[280,420],[200,520],[140,600],[260,640]];
 for(let i=r.spawned;i<r.n;i++){const s=spots[i%spots.length];await new Promise(z=>setTimeout(z,45));bone([s[0]+(Math.random()-.5)*60,s[1]+(Math.random()-.5)*60])}
 await Promise.all(r.fl);show(total);await new Promise(z=>setTimeout(z,450));S.goals=r.saved;R=null}
// keep the board clear while the comets fly (Royal Match shows no banner here)
const _toast=window.toast;window.toast=function(t){if(/^Bobo Bonus/i.test(t||''))return;return _toast&&_toast.apply(this,arguments)};
// the goal box shows the bones icon while it counts
const _gi=goalImg;goalImg=function(g){return g&&g.k=='bones'?'fx4/bone_gold_1':_gi.apply(this,arguments)};
const _res=window.g2results;
if(_res)window.g2results=async function(stars,b){try{await finish(b)}catch(e){}return _res.apply(this,arguments)};

/* 3) "GOOD BOY!" — our version of Royal Match's trumpet banner: the board dims, warm light rays open up,
   the ribbon title drops in with a bounce, fireworks pop behind it, Mr Bunny and Mr Cardinal pop up from the
   bottom corners blowing party horns, streamers rain down. ~2 s, then it clears for the bonus. */
const BN={title:F4m('win_title'),fw:[1,2,3].map(i=>F4m('firework_'+i)),bun:F4m('win_bunny_horn'),car:F4m('win_cardinal_horn'),st:[1,2,3].map(i=>F4m('streamer_'+i))};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(()=>{[BN.title,BN.bun,BN.car,...BN.fw,...BN.st,BIG,FLASH,RING,GLOW].forEach(i=>{try{i.decode&&i.decode().catch(()=>{})}catch(e){}})},1500);
window.gbbBanner=async function(){if(fast()||RM||window.GBB_V5X)return;
 const ov=document.createElement('div');Object.assign(ov.style,{position:'fixed',inset:'0',zIndex:420,pointerEvents:'none',overflow:'hidden'});document.body.appendChild(ov);
 const W=innerWidth,H=innerHeight,k=Math.min(W/390,H/844);
 const add=(im,css)=>{const e=im.cloneNode();e.style.position='absolute';e.style.willChange='transform,opacity';Object.assign(e.style,css);ov.appendChild(e);return e};
 const dim=document.createElement('div');Object.assign(dim.style,{position:'absolute',inset:'0',background:'radial-gradient(ellipse at 50% 38%,rgba(8,26,34,.55),rgba(4,14,22,.82))',opacity:0,transition:'opacity .22s'});ov.appendChild(dim);requestAnimationFrame(()=>dim.style.opacity=1);
 const ty=H*.34,tw=Math.min(W*.9,420*k);
 const glow=add(GLOW,{left:(W/2-tw*.65)+'px',top:(ty-tw*.42)+'px',width:tw*1.3+'px',height:tw*.84+'px',opacity:0});
 glow.animate([{opacity:0,transform:'scale(.5)'},{opacity:.55,transform:'scale(1)'}],{duration:420,delay:300,easing:'ease-out',fill:'forwards'});
 const th=tw*793/2092,title=add(BN.title,{left:(W/2-tw/2)+'px',top:(ty-th/2)+'px',width:tw+'px',filter:'drop-shadow(0 8px 10px rgba(0,0,0,.4))',zIndex:3});
 title.animate([{transform:'translateY(-75vh) scale(.7) rotate(-4deg)',opacity:1},{transform:'translateY(14px) scale(1.06) rotate(1deg)',offset:.62},{transform:'translateY(-4px) scale(.98) rotate(0)',offset:.82},{transform:'translateY(0) scale(1)'}],{duration:520,easing:'cubic-bezier(.3,0,.4,1)',fill:'forwards'});
 sfx('kids/whoosh2',{vol:.25});await wait(380);sfx('popper',{gap:0,vol:.4});try{buzz&&buzz(25)}catch(e){}
 // fireworks behind the title
 [[.2,.2,0],[.8,.24,260],[.5,.12,520],[.15,.42,780],[.86,.45,980]].forEach(([fx,fy,d],i)=>setTimeout(()=>{const s=(230+70*(i%2))*k,f=add(BN.fw[i%3],{left:(W*fx-s/2)+'px',top:(H*fy-s/2)+'px',width:s+'px',height:s+'px',zIndex:1});
  f.animate([{transform:'scale(.15)',opacity:1},{transform:'scale(1)',opacity:1,offset:.45},{transform:'scale(1.12) translateY(10px)',opacity:0}],{duration:950,easing:'cubic-bezier(.15,.8,.3,1)',fill:'forwards'});sfx('kids/poof'+(1+i%2),{gap:120,vol:.2})},d));
 // friends pop up from the bottom corners and blow their horns
 const fh=Math.min(H*.27,235*k),bun=add(BN.bun,{left:(W*.01)+'px',bottom:'1.5%',height:fh+'px',width:'auto',transformOrigin:'50% 100%',zIndex:3,filter:'drop-shadow(0 6px 10px rgba(0,0,0,.35))'}),car=add(BN.car,{right:(W*.01)+'px',bottom:'1.5%',height:fh*.8+'px',width:'auto',transformOrigin:'50% 100%',zIndex:3,filter:'drop-shadow(0 6px 10px rgba(0,0,0,.35))'});
 [bun,car].forEach((e,i)=>{e.animate([{transform:'translateY(110%) rotate('+(i?8:-8)+'deg)'},{transform:'translateY(-6%) rotate('+(i?-3:3)+'deg)',offset:.7},{transform:'translateY(0) rotate(0)'}],{duration:420,delay:120+i*90,easing:'cubic-bezier(.3,0,.4,1)',fill:'both'})});
 await wait(560);
 const toot=e=>e.animate([{transform:'scale(1,1)'},{transform:'scale(1.07,.94)'},{transform:'scale(.98,1.03)'},{transform:'scale(1,1)'}],{duration:300,easing:'ease-out'});
 toot(bun);sfx('kids/horn1',{gap:0,vol:.32});await wait(170);toot(car);sfx('kids/horn1',{gap:0,vol:.28,rate:1.12});
 // streamers rain down
 for(let i=0;i<10;i++){const s=(64+Math.random()*34)*k,x=Math.random()*W,e=add(BN.st[i%3],{left:(x-s/2)+'px',top:(-s)+'px',width:s+'px',zIndex:2});const dx=(Math.random()-.5)*80,r=(Math.random()-.5)*540;
  e.animate([{transform:'translate(0,0) rotate(0deg)'},{transform:`translate(${dx}px,${H*.55}px) rotate(${r*.6}deg)`,offset:.6},{transform:`translate(${dx*1.6}px,${H+s}px) rotate(${r}deg)`}],{duration:1500+Math.random()*700,delay:Math.random()*350,easing:'cubic-bezier(.3,.1,.6,1)',fill:'both'})}
 await wait(620);toot(bun);toot(car);sfx('kids/horn1',{gap:0,vol:.24,rate:1.05});
 window.__bnrT=performance.now();
 // hand over now: the board's own ~0.9 s pause runs while the banner clears, so the comets follow without a dead gap
 setTimeout(()=>{ov.style.transition='opacity .35s';ov.style.opacity=0;setTimeout(()=>ov.remove(),360)},420)};
const afterB=ms=>window.__bnrT&&performance.now()-window.__bnrT<ms;
try{const _ct=comboText,_say=say;comboText=function(t){if(afterB(1500))return;return _ct.apply(this,arguments)};say=function(t){if(afterB(1500))return;return _say.apply(this,arguments)}}catch(e){}

/* the bonus fires lots of blasts at once: keep them under the music instead of stacking into a roar */
if(window.BA&&!BA._rmq){const _p=BA.play;BA._rmq=1;BA.play=function(n,o){if(afterB(3500)&&/^(win|rambo_double|voice_m9)$/.test(n))return;try{if(typeof S!=='undefined'&&S.over&&!/^(rambo|voice|win$|kids\/horn|popper)/.test(n)){o=Object.assign({},o||{});o.vol=(o.vol??1)*.4;o.gap=Math.max(o.gap||0,80)}}catch(e){}return _p.call(this,n,o)}}
window.rmwTest=async(b=10)=>{await finish(b)};   // review helper
// preview only: a small "Test win" button so the bonus can be judged without playing a whole level
if(/[?&]test=1/.test(location.search))addEventListener('load',()=>setTimeout(()=>{const b=document.createElement('button');b.textContent='Test win';
 b.style.cssText='position:fixed;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 6px);z-index:650;font:800 12px system-ui;color:#fff;background:rgba(23,58,26,.85);border:0;padding:8px 12px;border-radius:999px';
 b.onclick=()=>{try{window.GM&&GM.close&&GM.close();S.over=false;S.busy=false;S.moves=Math.max(S.moves,10);S.goals.forEach(g=>g.left=0);b.remove();win()}catch(e){}};document.body.appendChild(b)},1200));
})();
