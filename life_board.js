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
.pc.pop2{z-index:6;animation:lbPop .3s cubic-bezier(.3,0,.5,1) forwards!important}
@keyframes lbPop{0%{transform:var(--t) scale(1)}22%{transform:var(--t) scale(1.16,.84)}55%{transform:var(--t) translateY(-5px) scale(1.42);opacity:1}100%{transform:var(--t) translateY(-9px) scale(1.78);opacity:0}}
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
window.popEl=function(p){const el=p.el;if(FAST){el.remove();return}
 if(p._to&&p.cell!==p._to){const [x,y]=xy(p._to.r,p._to.c);el.classList.add('merge');
  el.style.transition='transform .16s cubic-bezier(.5,0,.9,.5),opacity .16s';el.style.transform=`translate(${x}px,${y}px) scale(.7)`;el.style.opacity='.2';
  setTimeout(()=>el.remove(),170);return}
 el.classList.add('pop2');setTimeout(()=>el.remove(),300)};

/* 2) the new power-up grows big toward you, then settles */
const _draw=window.drawPiece;window.drawPiece=function(p){const r=_draw.apply(this,arguments);
 try{if(p.sp&&p.el){p.el.classList.add('lbSp');
  if(!p._grown){p._grown=true;setTimeout(()=>{const cell=p.cell;if(!cell||!cell._born||cell.p!==p)return;cell._born=false;
   setTimeout(()=>{const im=p.el&&p.el.querySelector('img');if(im)im.animate([{transform:'scale(1)'},{transform:'scale(1.55)',offset:.45},{transform:'scale(.92)',offset:.75},{transform:'scale(1)'}],{duration:520,easing:'ease-out'});flashAt(cell,1.9,'lbShine',520)},110)},0)}}}catch(e){}
 return r};

/* 4) squish the toy you press */
addEventListener('pointerdown',e=>{const pc=e.target.closest&&e.target.closest('.pc');if(!pc||pc.classList.contains('blk'))return;
 const im=pc.querySelector('img');if(!im)return;im.classList.remove('lbPress');void im.offsetWidth;im.classList.add('lbPress');
 im.addEventListener('animationend',()=>im.classList.remove('lbPress'),{once:true})},true);
})();
