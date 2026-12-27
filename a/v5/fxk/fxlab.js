/* Good Boy Bobo — V5 FX Lab (private preview only; opened with fxlab=1 on a V5 level).
   Every button sets off its effect through the game's own code: a real swap for matches and two-special combos,
   and the game's own special firing for single specials. Nothing here changes rules, art, Rambo or the victory screen.
   Moves never run out and goals never finish, so the level can be used again and again; the preview already blocks saves. */
(function(){
if(!/[?&]fxlab=1/.test(location.search))return;
const LOG=window.__bfxlog=window.__bfxlog||[];
const ready=()=>window.GBB_V5X&&typeof S!=='undefined'&&S&&S.cells&&S.cells.length&&typeof trySwap==='function';
const css=document.createElement('style');css.textContent=`
#fxlab{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 4px);transform:translateX(-50%);z-index:2147483600;width:min(98vw,420px);
 background:rgba(8,28,52,.86);border-radius:14px;padding:6px 6px 5px;font:700 11px/1.15 -apple-system,system-ui,sans-serif;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35)}
#fxlab .t{display:flex;justify-content:space-between;align-items:center;padding:0 3px 4px;font-size:11px;letter-spacing:.3px}
#fxlab .t b{color:#ffd45a}#fxlab .g{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
#fxlab button{appearance:none;border:0;border-radius:9px;padding:7px 2px;font:800 10.5px/1.1 -apple-system,system-ui,sans-serif;color:#0b2540;background:#ffd45a;touch-action:manipulation}
#fxlab button.c{background:#8fe3ff}#fxlab button.x{background:#ffb0b0}#fxlab button:active{transform:scale(.95)}
#fxlab .s{margin-top:4px;padding:0 3px;font-weight:600;font-size:10px;opacity:.92;min-height:12px}
#fxlab.min .g,#fxlab.min .s{display:none}`;
document.head.appendChild(css);
const B=[['Match','match'],['Cascade','cascade'],['Row','row'],['Column','col'],['Bomb','bomb'],
 ['Rainbow','rainbow'],['Flyer','flyer'],['Row+Col','c:row+col'],['Bomb+Bomb','c:bomb+bomb'],['Bomb+Row','c:bomb+row'],
 ['Rnbw+Row','c:rainbow+row'],['Rnbw+Bomb','c:rainbow+bomb'],['Rnbw+Rnbw','c:rainbow+rainbow'],['Flyer+Bomb','c:flyer+bomb'],['Flyer+Flyer','c:flyer+flyer']];
const box=document.createElement('div');box.id='fxlab';
box.innerHTML='<div class="t"><span><b>FX LAB</b> · preview only</span><span><button class="c" data-a="jw" style="padding:3px 8px">Jewel: ON</button> <button class="x" data-a="hide" style="padding:3px 8px">Hide</button></span></div><div class="g">'+
 B.map(([l,a])=>`<button class="${a.startsWith('c:')?'c':''}" data-a="${a}">${l}</button>`).join('')+'</div><div class="s" id="fxls">Tap any effect. Tap again to repeat.</div>';
const stat=t=>{const e=document.getElementById('fxls');if(e)e.textContent=t};
// skip the level's start card in the lab (tap its own Play button for the player)
const autoPlay=setInterval(()=>{try{const h=document.querySelector('#g3pop .hit[aria-label="Play"]');if(h){h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));h.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));h.click()}else if(ready()&&!document.querySelector('#g3pop'))clearInterval(autoPlay)}catch(e){}},700);setTimeout(()=>clearInterval(autoPlay),20000);
// keep the lab level going forever (preview-only test level)
setInterval(()=>{try{if(!ready())return;if(S.moves<50){S.moves=99;try{drawMoves()}catch(e){}}S.goals.forEach(g=>{if(g.left<20)g.left=99});try{drawGoals()}catch(e){}}catch(e){}},400);
const plain=c=>c&&!c.b&&c.p&&!c.p.sp&&!c.p.tied&&!c.p.carrot;
const cells=()=>{const a=[];S.cells.forEach(r=>r.forEach(c=>c&&a.push(c)));return a};
function pickCell(){const R=S.cells.length,C=S.cells[0].length;let best=null,bd=1e9;cells().forEach(c=>{if(!plain(c))return;const d=Math.abs(c.r-(R-1)/2)+Math.abs(c.c-(C-1)/2)+(c.r<2?3:0);if(d<bd){bd=d;best=c}});return best}
function neighbour(c){for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]]){const n=S.cells[c.r+a]&&S.cells[c.r+a][c.c+b];if(plain(n)&&!(typeof fenced==='function'&&fenced(c,n)))return n}return null}
function put(cell,sp){const old=cell.p,dc=old&&old.t>=0?old.t:0;try{old&&old.el&&old.el.remove()}catch(e){}const p=makePiece(-1,{sp,dc});pieceEl(p);setPos(p,cell.r,cell.c);cell.p=p;p.cell=cell;return p}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function summary(from,label){const ev=LOG.slice(from),deb=ev.filter(e=>e.k==='debris'),ids=new Map();deb.forEach(e=>ids.set(e.id,(ids.get(e.id)||0)+1));const dup=[...ids.values()].filter(n=>n>1).length;
 const by=k=>ev.filter(e=>e.k===k).length;const parts=[];['streak','bomb','link','flyer','combo'].forEach(k=>{const n=by(k);if(n)parts.push(n+' '+k)});
 stat(`${label}: ${deb.length} toys broke with new debris${dup?' · '+dup+' DOUBLE':''}${parts.length?' · '+parts.join(', '):''}${by('notype')?' · '+by('notype')+' missing':''}`)}
let busy=false;
async function act(a){if(!ready()){stat('Level still loading…');return}if(busy||S.busy||S.over){stat('Busy — wait a moment');return}busy=true;const from=LOG.length;const label=(B.find(b=>b[1]===a)||[a])[0];stat(label+' …');
 try{
  if(a==='match'||a==='cascade'){let m=null;
   if(a==='cascade'){let best=null;const R=S.cells.length;for(const c of cells())for(const n of [S.cells[c.r]&&S.cells[c.r][c.c+1],S.cells[c.r+1]&&S.cells[c.r+1][c.c]]){if(!plain(c)||!plain(n))continue;const t=c.p;c.p=n.p;n.p=t;const ok=(localMatch(c)||localMatch(n));n.p=c.p;c.p=t;if(ok){const sc=Math.max(c.r,n.r);if(!best||sc>best[0])best=[sc,c,n]}}if(best)m=[best[1],best[2]]}
   else m=findMove();
   if(!m){stat('No move found');return}await trySwap(m[0],m[1],true)}
  else if(a.startsWith('c:')){const [x,y]=a.slice(2).split('+');const c1=pickCell(),c2=c1&&neighbour(c1);if(!c1||!c2){stat('No room');return}
   put(c1,x==='row'?'row':x);put(c2,y==='row'?'row':y==='col'?'col':y);await wait(250);await trySwap(c1,c2,true)}
  else{const c=pickCell();if(!c){stat('No room');return}put(c,a);await wait(250);await tapSpecial(c)}
  await wait(900);summary(from,label)}catch(e){stat('Error: '+(e&&e.message||e))}finally{busy=false}}
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();const a=b.dataset.a;if(a==='jw'){window.__noJewel=!window.__noJewel;b.textContent='Jewel: '+(window.__noJewel?'OFF':'ON');stat(window.__noJewel?'Ordinary matches now use the RC12 look (for comparison).':'Ordinary matches now use Jewel Impact.');return}if(a==='hide'){box.classList.toggle('min');b.textContent=box.classList.contains('min')?'Show':'Hide';return}act(a)},true);
const add=()=>{if(document.body&&!document.getElementById('fxlab'))document.body.appendChild(box)};if(document.body)add();else addEventListener('DOMContentLoaded',add);
window.GBB_FXLAB={act,log:LOG};
})();
