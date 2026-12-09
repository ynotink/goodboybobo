/* Good Boy Bobo — "life" pass for the gameplay board (test build, switched on with ?life=1, off with ?life=0).
   1. Level start: the board lands, then the toys pour in column by column and squash as they land; Rambo barks once.
   2. Idle: the toys are never frozen — a few hop, wiggle or catch a glint; the hint comes after 5 s.
   3. Specials come out at you: the special lifts up off the board on its own shadow before it goes off,
      the toys it blasts fly up toward the glass, and big blasts punch the camera.
   Everything that moves is the game's own art (toys, board, effects pack) — nothing is drawn in code. */
(function(){
const q=new URLSearchParams(location.search);
try{if(q.get('life')==='1')localStorage.setItem('gbb_life','1');if(q.get('life')==='0')localStorage.removeItem('gbb_life')}catch(e){}
let on=false;try{on=localStorage.getItem('gbb_life')==='1'}catch(e){}
if(!on)return;
window.GBB_LIFE=true;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fast=()=>(typeof FAST!=='undefined'&&FAST)||RM;
const live=()=>typeof S!=='undefined'&&S&&!S.over;
const W=ms=>new Promise(r=>setTimeout(r,ms));
const $=id=>document.getElementById(id);
const sfx=(n,o)=>{try{if(typeof fx==='function')fx(n,o)}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a);
const st=document.createElement('style');
st.textContent=`
#board.lf-wait #pcs,#board.lf-wait #tiles{visibility:hidden}
.lf-up{position:absolute;pointer-events:none;z-index:40;will-change:transform,opacity}
.lf-up img{width:100%;height:100%;object-fit:contain;display:block}
.lf-sh{position:absolute;pointer-events:none;z-index:39;border-radius:50%;background:radial-gradient(closest-side,rgba(40,20,5,.45),rgba(40,20,5,0));will-change:transform,opacity}
`;document.head.appendChild(st);

// ================= 1. level start =================
let pending=false,entering=false;
const _sl=window.startLevel;
if(_sl)window.startLevel=function(li,o){
 // the Ready screen covers the board; keep the toys hidden until PLAY so they can pour in
 const go=!fast()&&!(o&&o.noIntro);if(go){pending=true;$('board').classList.add('lf-wait')}
 const r=_sl.apply(this,arguments);
 // hold the board (and the first-play tips) until the toys have poured in
 const hold=()=>{if(go&&pending&&typeof S!=='undefined'&&S)S.busy=true};hold();Promise.resolve(r).then(hold);
 return r};
const _ha=window.hintArm;
window.hintArm=function(){if(pending){pending=false;enter();return}
 if(entering)return;return arm()};
try{hintArm=window.hintArm}catch(e){}
// safety: a tap on the board or any way out of the level always shows the board
function reveal(){pending=false;$('board').classList.remove('lf-wait');if(typeof S!=='undefined'&&S&&!entering)S.busy=false}
for(const n of ['win','lose','tapCell']){const f=window[n];if(f)window[n]=function(){if(pending||$('board').classList.contains('lf-wait'))reveal();return f.apply(this,arguments)}}

async function enter(){
 const b=$('board');if(!live()){reveal();return}
 entering=true;S.busy=true;
 const base=b.style.transform||'';
 const cells=allCells().filter(c=>c.p&&c.p.el||c.bp&&c.bp.el);
 // hide every toy above its cell before the board shows
 const H=S.R*CS;
 cells.forEach(c=>{const p=c.p||c.bp;if(c.p)p.el.style.opacity=0});
 b.classList.remove('lf-wait');const pcs=$('pcs');pcs.style.clipPath=`inset(0 -${CS}px -${CS}px -${CS}px)`;
 // the board lands: drops in a touch larger, overshoots, settles — with a thump
 const BW=COLS*CS,BH=S.R*CS*SY;const sc=(s,ty)=>`translate(${-(s-1)*BW/2}px,${ty-(s-1)*BH/2}px) scale(${s}) ${base}`;
 const land=b.animate([
  {transform:sc(1.1,-CS*1.4),opacity:0},
  {transform:sc(.985,CS*.12),opacity:1,offset:.62},
  {transform:sc(1.004,-CS*.04),offset:.82},
  {transform:base,opacity:1}],{duration:420,easing:'cubic-bezier(.3,.7,.4,1)'});
 setTimeout(()=>{sfx('land',{gap:0});try{if(typeof shake==='function')shake(3)}catch(e){};window.buzz&&buzz(12)},260);
 await W(60);   // the toys start falling while the board is still settling
 // the toys pour in: each column falls from the top, bottom toy first, and squashes as it lands
 let last=0;const drops=[];
 for(const c of cells){if(!c.p)continue;const p=c.p,el=p.el;
  const delay=c.c*18+(S.R-1-c.r)*55;const dist=(c.r+1.15)*CS;const dur=150+62*Math.sqrt(c.r+1.15);
  last=Math.max(last,delay+dur);
  drops.push(W(delay).then(()=>{if(!el.isConnected)return;el.style.opacity=1;
   const t=`translate(${p.x}px,${p.y}px)`;
   return el.animate([{transform:`translate(${p.x}px,${p.y-dist}px)`},{transform:t}],{duration:dur,easing:'cubic-bezier(.55,0,1,.45)'}).finished.catch(()=>{}).then(()=>{
    el.style.transform=t;const im=el.querySelector('img');
    if(im)im.animate([{transform:'scaleY(.78) scaleX(1.12) translateY(5px)'},{transform:'scaleY(1.06) scaleX(.96) translateY(-3px)',offset:.45},{transform:'none'}],{duration:230,easing:'ease-out'});
   })}));
  if(c.r===S.R-1||!cellAt(c.r+1,c.c))setTimeout(()=>sfx('tap',{gap:30,vol:.35}),delay+dur)}
 await Promise.all(drops);
 cells.forEach(c=>{if(c.p&&c.p.el)c.p.el.style.opacity=''});pcs.style.clipPath='';
 // Rambo barks once: the board is ready
 // (not while the Ready screen is up: there Rambo's barks belong to his mouth in the living clip)
 if(!(window.GM&&GM.kind))sfx('rambo_bark',{gap:0});try{window.ramboReact&&ramboReact('happy')}catch(e){}
 if(live())S.busy=false;entering=false;arm()}

// ================= 2. idle life =================
let hintT,idleT;
function arm(){clearTimeout(hintT);hintStopSoft();if(fast())return;
 hintT=setTimeout(()=>{if(!live()||S.busy)return;const m=findMove();if(!m)return;
  // the hint: the two toys hop toward each other twice
  const [a,b]=m;if(!a||!b||!a.p||!b.p)return;const dx=(b.c-a.c)*CS*.14,dy=(b.r-a.r)*CS*.14;
  [[a,dx,dy],[b,-dx,-dy]].forEach(([c,x,y])=>{const im=c.p.el.querySelector('img');if(!im)return;
   im.animate([{transform:'none'},{transform:`translate(${x}px,${y}px) scale(1.14)`,offset:.3},{transform:'none',offset:.55},{transform:`translate(${x}px,${y}px) scale(1.14)`,offset:.75},{transform:'none'}],{duration:1100,easing:'ease-in-out',iterations:2})});
  hintT=setTimeout(arm,4200)},5000)}
function hintStopSoft(){}
const _hs=window.hintStop;
window.hintStop=function(){clearTimeout(hintT);return _hs&&_hs.apply(this,arguments)};
try{hintStop=window.hintStop}catch(e){}
const MOVES=[
 im=>im.animate([{transform:'none'},{transform:'translateY(4px) scaleY(.86) scaleX(1.1)',offset:.15},{transform:'translateY(-14px) scaleY(1.08) scaleX(.95)',offset:.45},{transform:'translateY(2px) scaleY(.9) scaleX(1.06)',offset:.75},{transform:'none'}],{duration:620,easing:'ease-in-out'}),
 im=>im.animate([{transform:'none'},{transform:'rotate(-11deg) scale(1.05)',offset:.25},{transform:'rotate(9deg) scale(1.05)',offset:.55},{transform:'rotate(-4deg)',offset:.8},{transform:'none'}],{duration:640,easing:'ease-in-out'}),
 im=>im.animate([{transform:'none'},{transform:'scale(1.12)',offset:.3},{transform:'scale(.97)',offset:.65},{transform:'none'}],{duration:520,easing:'ease-in-out'})];
function glint(cell){const fxl=$('fx');if(!fxl)return;const [x,y]=center(cell);const s=CS*.7;
 const g=document.createElement('img');g.src='fx2/sparkle_glint.webp?v=1';g.className='lf-up';
 Object.assign(g.style,{left:(x+CS*.18)+'px',top:(y-CS*.18)+'px',width:s+'px',height:s+'px',marginLeft:-s/2+'px',marginTop:-s/2+'px',mixBlendMode:'screen'});
 fxl.appendChild(g);g.animate([{transform:'scale(.2) rotate(0)',opacity:0},{transform:'scale(1) rotate(45deg)',opacity:1,offset:.4},{transform:'scale(.3) rotate(90deg)',opacity:0}],{duration:700,easing:'ease-out'}).finished.then(()=>g.remove(),()=>g.remove())}
function idle(){clearTimeout(idleT);idleT=setTimeout(idle,R(700,1300));
 if(fast()||!live()||S.busy||entering||pending||document.hidden)return;
 const pool=allCells().filter(c=>c.p&&c.p.el&&!c.p.sp&&!c.p.tied&&!c.b);if(!pool.length)return;
 const n=Math.random()<.5?2:1;
 for(let i=0;i<n;i++){const c=pool[Math.floor(Math.random()*pool.length)];const im=c.p.el.querySelector('img');if(!im||im.getAnimations().length)continue;
  const k=Math.random();
  if(k<.22){glint(c);MOVES[2](im)}
  else MOVES[k<.62?0:1](im)}}
idle();

// ================= 3. specials come out at you =================
let lastFire=0,inMove=0;
const BIG={bomb:1.9,rainbow:2.3,row:1.65,col:1.65,flyer:1.6};
const SPIMG_=()=>(typeof SPIMG!=='undefined'?SPIMG:{});
function cxy(cell){return center(cell)}
function camera(k,d){try{app.animate([{transform:'scale(var(--k,1))'},{transform:`scale(calc(var(--k,1) * ${1+k}))`,offset:.3},{transform:'scale(var(--k,1))'}],{duration:d,easing:'cubic-bezier(.2,.8,.3,1)'})}catch(e){}}
// a copy of a toy lifts off the board toward the player, its shadow stays on the board
async function lift(p,cell,scale,ms){const fxl=$('fx');if(!fxl||!p||!p.el)return;
 const src=p.el.querySelector('img');if(!src)return;const [x,y]=cxy(cell);const s=CS*1.1;
 const sh=document.createElement('div');sh.className='lf-sh';Object.assign(sh.style,{left:x-s*.45+'px',top:y-s*.1+'px',width:s*.9+'px',height:s*.36+'px'});
 const d=document.createElement('div');d.className='lf-up';Object.assign(d.style,{left:x-s/2+'px',top:y-s/2+'px',width:s+'px',height:s+'px'});
 const im=src.cloneNode();im.style.cssText=src.style.cssText;im.style.width=im.style.height='100%';d.appendChild(im);
 fxl.appendChild(sh);fxl.appendChild(d);p.el.style.visibility='hidden';
 const up=CS*.55*scale;
 sh.animate([{transform:'scale(.6)',opacity:.2},{transform:`translateY(${CS*.35}px) scale(1.25)`,opacity:.55}],{duration:ms,easing:'ease-out',fill:'forwards'});
 const a=d.animate([{transform:'translateY(0) scale(1) rotate(0)',filter:'brightness(1)'},
  {transform:`translateY(-${up*.8}px) scale(${scale*.92}) rotate(-6deg)`,filter:'brightness(1.15) drop-shadow(0 0 10px #fff3b0)',offset:.55},
  {transform:`translateY(-${up}px) scale(${scale}) rotate(4deg)`,filter:'brightness(1.35) drop-shadow(0 0 18px #fff6c8)'}],{duration:ms,easing:'cubic-bezier(.2,.9,.3,1)',fill:'forwards'});
 await a.finished.catch(()=>{});
 // it slams back down into the board and goes off
 const b=d.animate([{transform:`translateY(-${up}px) scale(${scale}) rotate(4deg)`,opacity:1},{transform:'translateY(0) scale(1.3)',opacity:1,offset:.6},{transform:'translateY(0) scale(1.7)',opacity:0}],{duration:150,easing:'cubic-bezier(.6,0,.9,.4)',fill:'forwards'});
 sh.animate([{opacity:.55},{opacity:0}],{duration:150,fill:'forwards'});
 await W(95);setTimeout(()=>{d.remove();sh.remove()},170)}
// toys hit by a blast fly up toward the glass instead of just vanishing
function fling(cells,from,power){const fxl=$('fx');if(!fxl)return;const [fx0,fy0]=cxy(from);let n=0;
 for(const c of cells){if(n>=10)break;if(!c||!c.p||!c.p.el||c.p.sp||c.b)continue;const src=c.p.el.querySelector('img');if(!src)continue;n++;
  const [x,y]=cxy(c);const s=CS*1.05;const d=document.createElement('div');d.className='lf-up';
  Object.assign(d.style,{left:x-s/2+'px',top:y-s/2+'px',width:s+'px',height:s+'px',zIndex:41});
  const im=src.cloneNode();im.style.cssText=src.style.cssText;im.style.width=im.style.height='100%';d.appendChild(im);fxl.appendChild(d);
  let vx=x-fx0,vy=y-fy0;const L=Math.hypot(vx,vy)||1;vx/=L;vy/=L;if(L<2){vx=R(-1,1);vy=-1}
  const dist=CS*R(1.4,2.4)*power,sc=R(1.9,2.6)*Math.min(1.15,power),rot=R(-70,70),dur=R(430,560);
  d.animate([{transform:'translate(0,0) scale(1) rotate(0)',opacity:1},
   {transform:`translate(${vx*dist*.55}px,${vy*dist*.55-CS*.6}px) scale(${sc*.7}) rotate(${rot*.5}deg)`,opacity:1,offset:.45},
   {transform:`translate(${vx*dist}px,${vy*dist-CS*.2}px) scale(${sc}) rotate(${rot}deg)`,opacity:0}],{duration:dur,easing:'cubic-bezier(.15,.7,.4,1)'}).finished.then(()=>d.remove(),()=>d.remove())}}
const areaOf=(r,c,rad)=>{const a=[];for(let dr=-rad;dr<=rad;dr++)for(let dc=-rad;dc<=rad;dc++){if(rad<=1||Math.abs(dr)+Math.abs(dc)<=rad){const x=cellAt(r+dr,c+dc);if(x)a.push(x)}}return a};
const _fire=window.fire;
window.fire=async function(p,cell,o){
 if(fast()||!p||!cell||!p.sp)return _fire.apply(this,arguments);
 const now=performance.now();const quick=now-lastFire<450;lastFire=now;   // in a chain, later specials lift faster
 const kind=p.sp;const keep=o&&o.keepEl;
 try{
  if(p.el&&!keep&&p.el.isConnected){await lift(p,cell,BIG[kind]||1.6,quick?110:(kind==='rainbow'?300:kind==='bomb'?220:170))}
  const r=cell.r,c=cell.c;
  if(kind==='bomb'){fling(areaOf(r,c,2).filter(x=>x!==cell),cell,1.2);camera(.035,360);setTimeout(()=>{try{shake(8)}catch(e){}},40);window.buzz&&buzz(35)}
  else if(kind==='row'||kind==='col'){const line=[];for(let k=0;k<(kind==='row'?COLS:S.R);k++){const x=kind==='row'?cellAt(r,k):cellAt(k,c);if(x&&x!==cell)line.push(x)}
   fling(line.filter((_,i)=>i%2===0),cell,.8);camera(.018,260)}
  else if(kind==='rainbow'){camera(.03,420);window.buzz&&buzz(30)}
 }catch(e){}
 return _fire.apply(this,arguments)};
try{fire=window.fire}catch(e){}
// rainbow: no extra fling — its toys already fly to the goal counter, more copies would only clutter it

document.addEventListener('visibilitychange',()=>{if(!document.hidden)idle()});
})();
