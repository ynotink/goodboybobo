/* Good Boy Bobo — board reactions (presentation only).
   The board, the goal counter and Rambo answer the same move together:
   - matched toys squeeze, then pop
   - a special gives a short pulse in its own cell before it goes off
   - the goal counter glows when a collected piece lands in it, and a crate's last break gets a bigger burst
   - praise words (Good Boy!, Pawsome!, Fetch!) wait until the move has finished and show above the board, not over it
   - Rambo gives ONE reaction per move: a cheer for a big chain, otherwise a happy look for a special or a finished goal
   - one move left: the moves counter pulses once and Rambo leans in to watch
   - win/lose take over and clear everything; restart and app resume reset it
   Nothing here changes the board, the rules, the random draws or how long input is locked. */
(function(){
if(window.__boardReact)return;window.__boardReact=1;
window.RR_EVENT=1;   // tells rambo_live2.js to stop its own per-combo triggers: reactions come from here
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const $=id=>document.getElementById(id);
const fast=()=>typeof FAST!=='undefined'&&FAST;
const live=()=>typeof S!=='undefined'&&S&&!S.over;
const css=document.createElement('style');css.textContent=`
.pc.pop{animation:brpop .2s ease-in forwards!important}
@keyframes brpop{0%{transform:var(--t) scale(1)}28%{transform:var(--t) scale(.86,.9)}55%{transform:var(--t) scale(1.14);opacity:1}100%{transform:var(--t) scale(.2);opacity:0}}
.brPulse{position:absolute;pointer-events:none;border-radius:50%;z-index:31;background:radial-gradient(circle,rgba(255,250,205,.95) 0%,rgba(255,226,120,.55) 38%,rgba(255,226,120,0) 70%);mix-blend-mode:screen}
.brGlow{position:absolute;pointer-events:none;border-radius:50%;z-index:6;background:radial-gradient(circle,rgba(255,248,200,.9) 0%,rgba(255,220,110,.45) 45%,rgba(255,220,110,0) 72%)}
#rambo4v,#rambo4{transition:translate .45s cubic-bezier(.3,.7,.3,1),rotate .45s cubic-bezier(.3,.7,.3,1)}
#rambo4v.brLean,#rambo4.brLean{translate:-5px 4px;rotate:-6deg}
@media (prefers-reduced-motion: reduce){#rambo4v,#rambo4{transition:none}#rambo4v.brLean,#rambo4.brLean{translate:none;rotate:none}}`;
document.head.appendChild(css);

// ---------- one reaction per move ----------
let mv=null;          // the move being played: {max, word, react}
const RANK={happy:1,cheer:2};
function want(kind){if(!mv){react(kind);return}if(!mv.react||RANK[kind]>RANK[mv.react])mv.react=kind}
function react(kind){if(!live())return;try{window.rReact&&rReact(kind,kind==='cheer')}catch(e){}}

// ---------- small pulses ----------
function pulseAt(parent,x,y,size,dur,cls){if(fast()||!parent||window.GBB_V5X)return;const d=document.createElement('div');d.className=cls||'brPulse';
 Object.assign(d.style,{left:x-size/2+'px',top:y-size/2+'px',width:size+'px',height:size+'px'});parent.appendChild(d);
 d.animate(RM?[{opacity:0},{opacity:.85,offset:.3},{opacity:0}]:[{transform:'scale(.45)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.35},{transform:'scale(1.35)',opacity:0}],{duration:dur,easing:'ease-out'}).onfinish=()=>d.remove()}
const KC=390/1290,L=390/360;
function hudGlow(x,y,s){pulseAt($('g2ui'),x,y,s,RM?320:420,'brGlow')}
function movesGlow(){hudGlow(209*L,156*L-12,74)}

// ---------- the move: start, end ----------
const _try=window.trySwap;
if(_try)window.trySwap=async function(a,b){
 if(typeof S==='undefined'||!S||S.busy||S.over)return _try.apply(this,arguments);
 lean(false);mv={max:0,word:null,react:null};
 try{return await _try.apply(this,arguments)}finally{flush()}};
const _tap=window.tapSpecial;
if(_tap)window.tapSpecial=async function(){if(typeof S==='undefined'||!S||S.busy||S.over)return _tap.apply(this,arguments);
 lean(false);mv={max:0,word:null,react:null};try{return await _tap.apply(this,arguments)}finally{flush()}};
const _res=window.resolve;
if(_res)window.resolve=async function(){const r=await _res.apply(this,arguments);
 if(mv&&typeof S!=='undefined'&&S)mv.max=Math.max(mv.max,S.combo||0);showWord();return r};
// the chain's word and Rambo's single reaction land together, once the board has settled
function land(){if(!mv||mv.done)return;mv.done=true;if(!live())return;
 if(mv.word){_ct.call(window,mv.word);place()}
 let k=mv.react;if((mv.max||0)>=4)k='cheer';if(k)react(k)}
function showWord(){land()}
function flush(){if(!mv)return;land();mv=null}

// ---------- praise words wait for the board, then sit above it ----------
const PRAISE=/^(GOOD BOY!|PAWSOME!|BOBO-TASTIC!|MEGA COMBO!|WOOF!)$/i;
const ORDER=['WOOF!','GOOD BOY!','PAWSOME!','BOBO-TASTIC!','MEGA COMBO!'];
const _ct=window.comboText;
window.comboText=function(t){const u=String(t).toUpperCase();
 if(mv&&PRAISE.test(u)){if(!mv.word||ORDER.indexOf(u)>ORDER.indexOf(String(mv.word).toUpperCase()))mv.word=t;return}
 const r=_ct&&_ct.apply(this,arguments);if(PRAISE.test(u))place();return r};
try{comboText=window.comboText}catch(e){}
// move the newest word art into the open strip under the board (above the boosters), a little smaller,
// so the board and the goal counters stay readable
function place(){const app=$('app');if(!app||typeof S==='undefined'||!S)return;const ws=app.querySelectorAll('img.g3w');const i=ws[ws.length-1];if(!i||i._br)return;i._br=1;
 const w=parseFloat(i.style.width)||260,w2=Math.round(w*.72);const ar=(i.naturalWidth?i.naturalHeight/i.naturalWidth:.42)||.42;
 const cs=(typeof CS!=='undefined'?CS:44),sy=(typeof SY!=='undefined'?SY:1);const bottom=S.top+S.R*cs*sy;
 const boost=2233*KC+(window.G2OFF||0);const mid=(bottom+boost)/2;
 Object.assign(i.style,{width:w2+'px',marginLeft:(-w2/2)+'px',top:Math.round(mid-w2*ar*.5)+'px'})}

// ---------- specials: a short pulse in their own cell ----------
const _fire=window.fire;
if(_fire)window.fire=function(p,cell){try{if(cell&&typeof center==='function'&&!fast()){const [x,y]=center(cell);const cs=(typeof CS!=='undefined'?CS:44);
 pulseAt($('fx'),x,y,cs*1.7,RM?200:240)}}catch(e){}
 want('happy');return _fire.apply(this,arguments)};

// ---------- crates: the last break hits harder ----------
const _hb=window.hitBlock;
if(_hb)window.hitBlock=function(cell){const had=cell&&cell.b;const r=_hb.apply(this,arguments);
 try{if(had&&!cell.b&&!fast()&&typeof center==='function'){const [x,y]=center(cell);const cs=(typeof CS!=='undefined'?CS:44);
  pulseAt($('fx'),x,y,cs*2.1,RM?220:320);if(!RM&&!window.GBB_V5X&&typeof particles==='function')particles(cell,'#e0a45a',6)}}catch(e){}
 return r};

// ---------- goal counter: glow when a piece actually lands in it ----------
const _dg=window.drawGoals;let lastLeft=null;
window.drawGoals=function(bump){const r=_dg.apply(this,arguments);
 try{if(typeof S!=='undefined'&&S&&S.goals){
  if(bump>=0&&window.G_BOX&&G_BOX[bump]){const b=G_BOX[bump];hudGlow((b[0]+b[2]/2)*KC+6,(b[1]+b[3]/2)*KC,b[2]*KC*2.3)}
  const left=S.goals.map(g=>g.left);
  if(lastLeft&&lastLeft.length===left.length&&left.some((v,i)=>v<=0&&lastLeft[i]>0))want('happy');   // a goal just finished
  lastLeft=left}}catch(e){}
 return r};

// ---------- one move left: the counter pulses once, Rambo leans in ----------
function lean(on){for(const id of ['rambo4v','rambo4']){const e=$(id);if(e)e.classList.toggle('brLean',!!on&&!RM)}}
const _et=window.endTurn;
if(_et)window.endTurn=async function(){const r=await _et.apply(this,arguments);
 try{if(live()&&S.moves===1){movesGlow();lean(true)}}catch(e){}return r};

// ---------- win / lose / restart / resume: the outcome owns the frame ----------
function reset(){mv=null;lean(false);lastLeft=null}
for(const n of ['win','lose']){const f=window[n];if(f)window[n]=function(){reset();return f.apply(this,arguments)}}
const _sl=window.startLevel;if(_sl)window.startLevel=function(){reset();return _sl.apply(this,arguments)};
const _mm=window.moreMoves;if(_mm)window.moreMoves=function(){reset();return _mm.apply(this,arguments)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)lean(live()&&S.moves===1&&!S.busy)});
})();
