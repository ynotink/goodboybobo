/* Good Boy Bobo — living board (PREVIEW ONLY, loaded by game_life.html, not by the live game).
   1) Living toys: every 1.4-2.6 s one random resting toy does its own little move (never two at once).
   2) Squishy toys: pressing a toy squishes it like rubber; matched toys squash before they pop.
   The toy art itself is never redrawn or warped: only whole-image moves (lift, tilt, spin, gentle squash). */
(function(){
const css=document.createElement('style');css.textContent=`
/* each toy's own move (img inside .pc) */
.pc img.lv0{animation:lvBone .9s ease-in-out}
@keyframes lvBone{0%,100%{transform:none}15%{transform:rotate(-14deg) scale(1.06)}35%{transform:rotate(12deg) scale(1.06)}55%{transform:rotate(-9deg) scale(1.04)}75%{transform:rotate(5deg)}}
.pc img.lv1{animation:lvTennis .95s cubic-bezier(.3,0,.4,1)}
@keyframes lvTennis{0%{transform:none}12%{transform:translateY(2px) scale(1.08,.9)}40%{transform:translateY(-13px) scale(.96,1.05)}64%{transform:translateY(1px) scale(1.07,.92)}78%{transform:translateY(-4px)}90%{transform:translateY(0) scale(1.02,.98)}100%{transform:none}}
.pc img.lv2{animation:lvPaw .9s ease-in-out}
@keyframes lvPaw{0%,100%{transform:none}20%{transform:translateY(-7px) rotate(-10deg) scale(1.08)}40%{transform:translateY(-7px) rotate(9deg) scale(1.08)}60%{transform:translateY(-4px) rotate(-6deg) scale(1.05)}80%{transform:translateY(0) rotate(0) scale(1.02)}}
.pc img.lv3{animation:lvRope 1.1s cubic-bezier(.45,0,.3,1)}
@keyframes lvRope{0%{transform:none}45%{transform:translateX(5px) rotate(200deg)}75%{transform:translateX(-2px) rotate(350deg)}100%{transform:rotate(360deg)}}
.pc img.lv4{animation:lvRed .9s ease-out}
@keyframes lvRed{0%{transform:none}12%{transform:scale(1.14,.86)}30%{transform:scale(.9,1.1) translateY(-6px)}48%{transform:scale(1.08,.93)}64%{transform:scale(.97,1.03) translateY(-2px)}80%{transform:scale(1.02,.98)}100%{transform:none}}
/* ring: wobbles like a dropped ring settling */
.pc img.lv5{animation:lvRing 1s ease-out}
@keyframes lvRing{0%{transform:none}15%{transform:translateY(-8px) rotate(-12deg)}35%{transform:translateY(0) rotate(14deg) scale(1.06,.95)}55%{transform:rotate(-9deg)}72%{transform:rotate(6deg)}86%{transform:rotate(-3deg)}100%{transform:none}}
/* duck: little waddle hop */
.pc img.lv6{animation:lvDuck 1s ease-in-out}
@keyframes lvDuck{0%,100%{transform:none}16%{transform:rotate(-13deg) translateY(-3px)}33%{transform:rotate(11deg) translateY(-6px)}50%{transform:rotate(-11deg) translateY(-3px)}66%{transform:rotate(8deg) translateY(-4px)}83%{transform:rotate(-3deg) scale(1.05,.95)}}
/* frisbee: quick spin and lift */
.pc img.lv7{animation:lvFris .85s cubic-bezier(.3,0,.3,1)}
@keyframes lvFris{0%{transform:none}50%{transform:translateY(-8px) rotate(300deg) scale(1.06)}100%{transform:rotate(360deg)}}
/* press squish */
.pc img.lvPress{animation:lvPress .28s ease-out}
@keyframes lvPress{0%{transform:none}35%{transform:scale(1.14,.84)}70%{transform:scale(.95,1.07)}100%{transform:none}}
/* matched toys squash, then pop */
.pc.pop{animation:lvPop .24s ease-in forwards!important}
@keyframes lvPop{0%{transform:var(--t) scale(1)}35%{transform:var(--t) scale(1.22,.78)}60%{transform:var(--t) scale(1.18)}100%{transform:var(--t) scale(0);opacity:0}}
`;document.head.appendChild(css);

const MOVES=['lv0','lv1','lv2','lv3','lv4','lv5','lv6','lv7'];
function moveFor(src){src=src||'';
 if(/bone/.test(src))return'lv0';if(/tennis/.test(src))return'lv1';if(/paw/.test(src))return'lv2';if(/rope/.test(src))return'lv3';
 if(/ring/.test(src))return'lv5';if(/duck/.test(src))return'lv6';if(/frisbee/.test(src))return'lv7';return'lv4'}
let last=null;
function idleOk(){try{return S&&!S.busy&&!S.over&&S.cells}catch(e){return false}}
function pick(){
 const out=[];
 for(const row of S.cells)for(const cell of row){const p=cell&&cell.p;
  if(!p||!p.el||p.sp||p.blk||p.carrot||p.tied||p.dying)continue;
  if(p.el.classList.contains('sel')||p.el.classList.contains('hint')||p.el.classList.contains('pop'))continue;
  if(p===last)continue;out.push(p)}
 return out.length?out[Math.random()*out.length|0]:null}
function tick(){
 if(idleOk()&&!document.hidden){const p=pick();if(p){last=p;
  const im=p.el.querySelector('img');if(im&&/_blast|flyer|bomb|rainbow/.test(im.getAttribute('src')||'')){setTimeout(tick,600);return}const cls=im?moveFor(im.getAttribute('src')):'lv4';
  if(im){im.classList.remove(...MOVES);void im.offsetWidth;im.classList.add(cls);
   im.addEventListener('animationend',()=>im.classList.remove(cls),{once:true})}}}
 setTimeout(tick,1400+Math.random()*1200)}
setTimeout(tick,1500);

/* squish the toy you press */
addEventListener('pointerdown',e=>{const pc=e.target.closest&&e.target.closest('.pc');if(!pc||pc.classList.contains('blk'))return;
 const im=pc.querySelector('img');if(!im)return;im.classList.remove(...MOVES,'lvPress');void im.offsetWidth;im.classList.add('lvPress');
 im.addEventListener('animationend',()=>im.classList.remove('lvPress'),{once:true});
 try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}},true);
})();

/* PREVIEW: board color switcher (Current / Periwinkle / Sky / Cream / Mint) */
(function(){
const OPTS=[['Current',null],['Periwinkle',['#aebdeb','#bccaf2']],['Sky',['#bfdff6','#d0e9fa']],['Cream',['#f3e6c8','#faf1dd']],['Mint',['#c6ebd2','#d8f3e1']]];
const st=document.createElement('style');document.head.appendChild(st);
let i=0;try{i=+(localStorage.getItem('gbb_pv_board')||0)||0}catch(e){}
const chip=document.createElement('div');
chip.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 6px);z-index:2147483600;background:rgba(20,40,45,.88);color:#fff;font:700 14px -apple-system,system-ui,sans-serif;padding:8px 14px;border-radius:20px;box-shadow:0 3px 10px rgba(0,0,0,.3);user-select:none;-webkit-user-select:none';
function apply(){const o=OPTS[i];
 st.textContent=o[1]?`html body #app #tiles .tile{background:${o[1][0]}!important;background-image:none!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 0 0 .6px rgba(0,0,0,.06)!important}html body #app #tiles .tile.a{background:${o[1][1]}!important}`:'';
 chip.textContent='Board: '+o[0]+'  (tap to switch)';try{localStorage.setItem('gbb_pv_board',i)}catch(e){}}
chip.addEventListener('click',e=>{e.stopPropagation();i=(i+1)%OPTS.length;apply()});
const add=()=>{document.body.appendChild(chip);apply()};document.body?add():addEventListener('DOMContentLoaded',add);
})();

/* PREVIEW: toy shadow switcher (Current / Soft / Strong) */
(function(){
const OPTS=[['Current',''],['Soft','drop-shadow(0 3.5px 2px rgba(0,10,14,.6)) drop-shadow(0 1px .5px rgba(0,0,0,.35))'],['Medium','drop-shadow(0 4.75px 2.5px rgba(0,8,12,.7)) drop-shadow(0 1.5px .75px rgba(0,0,0,.4))'],['Strong','drop-shadow(0 6px 3px rgba(0,6,10,.8)) drop-shadow(0 2px 1px rgba(0,0,0,.45))']];
const st=document.createElement('style');document.head.appendChild(st);
let i=0;try{i=+(localStorage.getItem('gbb_pv_shadow')||0)||0}catch(e){}
const chip=document.createElement('div');
chip.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 46px);z-index:2147483600;background:rgba(20,40,45,.88);color:#fff;font:700 14px -apple-system,system-ui,sans-serif;padding:8px 14px;border-radius:20px;box-shadow:0 3px 10px rgba(0,0,0,.3);user-select:none;-webkit-user-select:none';
function apply(){const o=OPTS[i];st.textContent=o[1]?`html body #pcs .pc>img:first-child{filter:${o[1]}!important}`:'';
 chip.textContent='Toy shadow: '+o[0]+'  (tap to switch)';try{localStorage.setItem('gbb_pv_shadow',i)}catch(e){}}
chip.addEventListener('click',e=>{e.stopPropagation();i=(i+1)%OPTS.length;apply()});
const add=()=>{document.body.appendChild(chip);apply()};document.body?add():addEventListener('DOMContentLoaded',add);
})();
