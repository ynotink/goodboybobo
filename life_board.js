/* Good Boy Bobo — board feel pass (PREVIEW ONLY: loaded by game_life.html, not by the live game).
   Toys stay still while you think. The life is in the moments:
   1) Matched toys squash, then fly up toward you and pop (the existing burst art still plays).
   2) 4/5-matches: the toys slide together into one spot, and the new power-up grows big toward you, then settles.
   3) Landings: toys land with a squash and a small rebound; power-ups do a short spin as they land, then stay put.
   4) Pressing a toy squishes it like rubber.
   5) Buttons on the Ready / Win / Out of Moves / Pause screens get a soft shadow under them.
   Only whole-image moves: the toy art is never redrawn or warped. */
(function(){
const css=document.createElement('style');css.textContent=`
/* 1) pop toward you */
.pc.pop2{z-index:9;animation:lbPop .4s cubic-bezier(.25,0,.45,1) forwards!important}
@keyframes lbPop{0%{transform:var(--t) scale(1)}18%{transform:var(--t) scale(1.28,.72)}42%{transform:var(--t) translateY(-12px) rotate(var(--rz,8deg)) scale(1.9);opacity:1}70%{transform:var(--t) translateY(-18px) rotate(var(--rz,8deg)) scale(2.35);opacity:.85}100%{transform:var(--t) translateY(-22px) rotate(var(--rz,8deg)) scale(2.7);opacity:0}}
.lbTw{position:absolute;pointer-events:none;width:22px;height:22px;margin:-11px 0 0 -11px;background:url(fx2/confetti_twinkle.webp) center/contain no-repeat;filter:drop-shadow(0 0 4px rgba(255,240,170,.9))}
.lbFlash{position:absolute;pointer-events:none;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(255,250,225,.55) 38%,rgba(255,240,200,0) 70%);mix-blend-mode:screen}
/* 2) merge into a power-up */
.pc.merge{z-index:5}
.lbShine{position:absolute;pointer-events:none;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,1) 0%,rgba(255,244,190,.7) 30%,rgba(255,220,120,0) 68%);mix-blend-mode:screen}
/* 3) landing */
.pc.land img{animation:lbLand .3s ease-out!important}
@keyframes lbLand{0%{transform:none}30%{transform:translateY(2px) scale(1.1,.86)}62%{transform:translateY(-3px) scale(.97,1.04)}100%{transform:none}}
.pc.lbSp.land img{animation:lbSpin .5s cubic-bezier(.2,.7,.3,1)!important}
@keyframes lbSpin{0%{transform:rotate(-200deg) scale(.9)}60%{transform:rotate(14deg) scale(1.06)}80%{transform:rotate(-5deg)}100%{transform:none}}
/* 4) press squish */
.pc img.lbPress{animation:lbPress .28s ease-out}
@keyframes lbPress{0%{transform:none}35%{transform:scale(1.14,.84)}70%{transform:scale(.95,1.07)}100%{transform:none}}
/* 5) shadows under moment-screen buttons */
img[src$="_normal.webp"],img[src$="_pressed.webp"]{filter:drop-shadow(0 6px 4px rgba(70,30,0,.42)) drop-shadow(0 2px 1.5px rgba(0,0,0,.28))!important}
`;document.head.appendChild(css);

const fxLayer=()=>document.getElementById('fx');
function flashAt(cell,size,cls,dur){try{if(FAST)return;const [x,y]=center(cell);const L=fxLayer();if(!L)return;const d=document.createElement('div');d.className=cls;
 const s=size*CS;Object.assign(d.style,{left:x-s/2+'px',top:y-s/2+'px',width:s+'px',height:s+'px'});L.appendChild(d);
 d.animate([{transform:'scale(.35)',opacity:0},{transform:'scale(1)',opacity:1,offset:.35},{transform:'scale(1.35)',opacity:0}],{duration:dur,easing:'ease-out'}).onfinish=()=>d.remove()}catch(e){}}

/* where the next power-up will be born (same rule the game uses) */
let swapNow=[];
const _resolve=window.resolve;window.resolve=function(sc){swapNow=sc||[];return _resolve.apply(this,arguments)};
const _find=window.findGroups;window.findGroups=function(){const gs=_find.apply(this,arguments);
 try{allCells().forEach(c=>{if(c.p)c.p._to=null});for(const g of gs){if(!g.sp)continue;const pos=g.cells.find(x=>swapNow.includes(x))||g.cells[Math.floor(g.cells.length/2)];
  g.cells.forEach(x=>{if(x.p&&x!==pos)x.p._to=pos});if(pos)pos._born=true}}catch(e){}
 swapNow=[];return gs};

/* 1 + 2) how a matched toy leaves */
const _popV5=window.popEl;window.popEl=function(p){if(window.GBB_V5X&&_popV5)return _popV5.apply(this,arguments);const el=p.el;if(FAST){el.remove();return}
 if(p._to&&p.cell!==p._to){const [x,y]=xy(p._to.r,p._to.c);el.classList.add('merge');
  el.style.transition='transform .16s cubic-bezier(.5,0,.9,.5),opacity .16s';el.style.transform=`translate(${x}px,${y}px) scale(.7)`;el.style.opacity='.2';
  setTimeout(()=>el.remove(),170);return}
 // rubber toys don't crumble: they swell up round like a balloon, then POP (gone in one frame) into a snap ring and little rubber bits
 const cell=p.cell,[x0,y0]=cell?xy(cell.r,cell.c):[0,0],im=el.querySelector('img'),src=im?im.getAttribute('src')||'':'';
 const col=TOYCOL.find(([k])=>src.includes(k));const c=col?col[1]:'#ffffff';
 el.style.zIndex=9;el.animate([{transform:`translate(${x0}px,${y0}px) scale(1)`},{transform:`translate(${x0}px,${y0}px) scale(1.12,.9)`,offset:.3},{transform:`translate(${x0}px,${y0-3}px) scale(1.34)`}],{duration:110,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'});
 setTimeout(()=>{el.remove();if(cell)burst(cell,c)},110)};
const TOYCOL=[['tennis','#e6e83a'],['rubber_ball','#e8403a'],['duck','#ffd23a'],['paw','#ff8a1e'],['ring','#46c83a'],['rope','#2f8cf0'],['squeaky_bone','#b44ee8'],['natural_bone','#f3e3c0'],['frisbee','#e8403a']];
function burst(cell,c){if(FAST)return;const [x,y]=center(cell);const L=fxLayer();if(!L)return;
 // snap ring
 const r=document.createElement('div');r.style.cssText=`position:absolute;pointer-events:none;left:${x-CS*.5}px;top:${y-CS*.5}px;width:${CS}px;height:${CS}px;border-radius:50%;border:${Math.max(3,CS*.09)}px solid ${c};box-shadow:0 0 6px rgba(255,255,255,.9),inset 0 0 6px rgba(255,255,255,.9)`;L.appendChild(r);
 r.animate([{transform:'scale(.45)',opacity:1},{transform:'scale(1.15)',opacity:.9,offset:.5},{transform:'scale(1.45)',opacity:0}],{duration:240,easing:'cubic-bezier(.2,.8,.4,1)'}).onfinish=()=>r.remove();
 // white snap flash
 const f=document.createElement('div');f.style.cssText=`position:absolute;pointer-events:none;left:${x-CS*.45}px;top:${y-CS*.45}px;width:${CS*.9}px;height:${CS*.9}px;border-radius:50%;background:radial-gradient(circle,#fff 0%,rgba(255,255,255,.85) 35%,rgba(255,255,255,0) 70%)`;L.appendChild(f);
 f.animate([{transform:'scale(.6)',opacity:1},{transform:'scale(1.1)',opacity:0}],{duration:150,easing:'ease-out'}).onfinish=()=>f.remove();
 // rubber bits: glossy little pieces in the toy's colour, flung out, falling, shrinking (they stay solid)
 const n=8;for(let i=0;i<n;i++){const d=document.createElement('div');const sz=CS*(.12+Math.random()*.1);
  d.style.cssText=`position:absolute;pointer-events:none;left:${x-sz/2}px;top:${y-sz/2}px;width:${sz}px;height:${sz*(.7+Math.random()*.5)}px;border-radius:45%;background:radial-gradient(circle at 32% 30%,#fff 0%,${c} 38%,${c} 70%,rgba(0,0,0,.25) 100%);box-shadow:0 1px 1px rgba(0,0,0,.25)`;L.appendChild(d);
  const a=(i/n)*6.283+Math.random()*.5,v=CS*(.9+Math.random()*.6),dx=Math.cos(a)*v,dy=Math.sin(a)*v,rot=(Math.random()*2-1)*360;
  d.animate([{transform:'translate(0,0) scale(1) rotate(0)'},{transform:`translate(${dx*.7}px,${dy*.7}px) scale(1) rotate(${rot*.5}deg)`,offset:.4},{transform:`translate(${dx}px,${dy+CS*.9}px) scale(.35) rotate(${rot}deg)`}],{duration:430+Math.random()*120,easing:'cubic-bezier(.15,.7,.45,1)'}).onfinish=()=>d.remove()}}
function twinkles(cell,n,k){if(FAST)return;const [x,y]=center(cell);const L=fxLayer();if(!L)return;
 for(let i=0;i<n;i++){const d=document.createElement('div');d.className='lbTw';d.style.left=x+'px';d.style.top=y+'px';L.appendChild(d);
  const a=Math.random()*6.28,r=CS*(.7+Math.random()*.6)*k,sz=.6+Math.random()*.7;
  d.animate([{transform:`translate(0,0) scale(.2) rotate(0)`,opacity:1},{transform:`translate(${Math.cos(a)*r*.7}px,${Math.sin(a)*r*.7-8}px) scale(${sz*1.3}) rotate(90deg)`,opacity:1,offset:.45},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r+10}px) scale(${sz*.4}) rotate(180deg)`,opacity:0}],{duration:520+Math.random()*200,easing:'cubic-bezier(.2,.8,.4,1)'}).onfinish=()=>d.remove()}}

/* 2) the new power-up grows big toward you, then settles */
const _draw=window.drawPiece;window.drawPiece=function(p){const r=_draw.apply(this,arguments);
 try{if(p.sp&&p.el&&!window.GBB_V5X){p.el.classList.add('lbSp');
  if(!p._grown){p._grown=true;setTimeout(()=>{const cell=p.cell;if(!cell||!cell._born||cell.p!==p)return;cell._born=false;
   setTimeout(()=>{const im=p.el&&p.el.querySelector('img');if(im)im.animate([{transform:'scale(1)'},{transform:'scale(2.1) rotate(-8deg)',offset:.4},{transform:'scale(.88) rotate(4deg)',offset:.72},{transform:'scale(1)'}],{duration:520,easing:'ease-out'});flashAt(cell,2.8,'lbShine',600);twinkles(cell,8,1.6);bump(7)},110)},0)}}}catch(e){}
 return r};

function bump(n){if(FAST)return;const a=document.getElementById('app')||document.body;try{a.animate([{translate:'0 0'},{translate:`${n}px ${-n*.4}px`},{translate:`${-n*.7}px ${n*.3}px`},{translate:`${n*.4}px 0`},{translate:'0 0'}],{duration:260,easing:'ease-out'})}catch(e){}}
/* 4) squish the toy you press */
addEventListener('pointerdown',e=>{const pc=e.target.closest&&e.target.closest('.pc');if(!pc||pc.classList.contains('blk'))return;
 const im=pc.querySelector('img');if(!im)return;if(!window.GBB_V5X){im.classList.remove('lbPress');void im.offsetWidth;im.classList.add('lbPress')}
 if(!window.GBB_V5X)im.addEventListener('animationend',()=>im.classList.remove('lbPress'),{once:true});
 // each toy squeaks like what it's made of: fabric toys a soft plush squeak, the duck a honk, hard chews a chunky ball squeak, rubber the classic
 const t=(/([a-z_]+)\.webp/.exec(im.src||'')||[])[1]||'';
 const kind=/rope|tennis|carrot|plush|teddy/.test(t)?'sq_plush':/duck/.test(t)?'sq_duck':/natural_bone|frisbee/.test(t)?'sq_ball':'squeak';
 try{window.BA&&BA.play&&BA.play(kind,{gap:40})}catch(_){}},true);

/* (sounds now live in the sound engine: audio.js) */
})();