/* Good Boy Bobo - Gameplay B, five environments (Production V2, approved Dec 20 2026). PREVIEW ONLY:
   loaded by game_new.html only when preview mode is on. Places Antonio's approved V2 art exactly as the
   package's Gameplay_B_Layout.json says (852 x 1847 layout = this game's 390 x 845 design space) and binds it
   to the real game: real board, pieces, goals, moves, boosters, pause, pop-ups. The art itself is never changed:
   every picture is the package PNG saved as pixel-identical lossless WebP (bovo11/rd/game/gb2/). */
(function(){
const P='bovo11/rd/game/gb2/',V='?v=1';
const LAY={"counterPanels":{"goals":{"s":"shared/Counter_Panels_Atlas.webp","r":[76,42,604,742],"d":[20,341,205,252]},"moves":{"s":"shared/Counter_Panels_Atlas.webp","r":[1143,89,700,649],"d":[626,330,214,208]}},"goals":[{"iconRect":[48,364,67,63],"countRect":[128,365,68,59]},{"iconRect":[45,435,74,70],"countRect":[126,440,75,60]},{"iconRect":[45,506,78,74],"countRect":[125,513,75,60]}],"moves":{"countRect":[652,360,160,102],"labelRect":[661,482,148,43]},"pause":{"spriteRect":[682,543,111,111],"action":"existing pause handler"},"board":{"outerRect":[13,710,826,787],"innerRect":[25,722,802,763],"cornerRadius":27,"borderLayers":[{"rect":[13,710,826,787],"radius":27,"color":"#062A59"},{"rect":[17,714,818,779],"radius":23,"color":"#00B9EF"},{"rect":[21,718,810,771],"radius":19,"color":"#147CDD"}],"note":"Continuous antialiased strokes; fit genuine level rows, columns and mask. Do not render or ship the reference board image; preserve gameplay logic."},"boosters":[{"id":"pawTap","spriteRect":[28,1548,185,188],"countRect":[158,1671,46,45],"action":"existing inventory and booster handler"},{"id":"freeSwap","spriteRect":[228,1548,185,188],"countRect":[358,1671,46,45],"action":"existing inventory and booster handler"},{"id":"bomb","spriteRect":[428,1548,185,188],"countRect":[558,1671,46,45],"action":"existing inventory and booster handler"},{"id":"shuffle","spriteRect":[628,1548,185,188],"countRect":[758,1671,46,45],"action":"existing inventory and booster handler"}],"spr":{"pause":{"s":"shared/05_Gameplay_Pause_Button.webp","r":[42,45,1117,1112],"i":[1200,1200]},"pawTap":{"s":"shared/06_Gameplay_Paw_Tap.webp","r":[50,40,1100,1120],"i":[1200,1200]},"freeSwap":{"s":"shared/07_Gameplay_Free_Swap.webp","r":[56,40,1088,1120],"i":[1200,1200]},"bomb":{"s":"shared/08_Gameplay_Bomb.webp","r":[49,40,1102,1120],"i":[1200,1200]},"shuffle":{"s":"shared/09_Gameplay_Shuffle.webp","r":[57,40,1085,1120],"i":[1200,1200]},"movesWord":{"s":"shared/word_MOVES.webp","r":[14,15,619,177],"i":[647,206]}},"themes":{"Day":[{"s":"Day/Porch_Day.webp","d":[0,0,852,711]},{"s":"Day/Middle_Garden_Day.webp","d":[0,710,852,790]},{"s":"Day/Garden_Day.webp","d":[0,1496,852,351]}],"Rain":[{"s":"Rain/Porch_Rain.webp","d":[0,0,852,711]},{"s":"Rain/Middle_Garden_Rain.webp","d":[0,710,852,790]},{"s":"Rain/Garden_Rain.webp","d":[0,1496,852,351]}],"Night":[{"s":"Night/Porch_Night.webp","d":[0,0,852,711]},{"s":"Night/Middle_Garden_Night.webp","d":[0,710,852,790]},{"s":"Night/Garden_Night.webp","d":[0,1496,852,351]}],"Autumn":[{"s":"Autumn/Porch_Autumn.webp","d":[0,0,852,711]},{"s":"Autumn/Middle_Garden_Autumn.webp","d":[0,710,852,790]},{"s":"Autumn/Garden_Autumn.webp","d":[0,1496,852,351]}],"Winter":[{"s":"Winter/Porch_Winter.webp","d":[0,0,852,711]},{"s":"Winter/Middle_Garden_Winter.webp","d":[0,710,852,790]},{"s":"Winter/Garden_Winter.webp","d":[0,1496,852,351]}]},"rambo":{"r":[26,32,982,1495],"d":[252.00923076923078,181.35800673400672,324.3117948717949,493.72249158249156],"x":{"happy":"shared/Rambo_Happy.webp","bark":"shared/Rambo_Bark.webp","sad":"shared/Rambo_Sad.webp"},"i":[1024,1536]},"gly":{"white":{"0":{"s":"numbers/white_0.webp","r":[18,16,337,398],"i":[371,432],"h":1},"1":{"s":"numbers/white_1.webp","r":[16,16,255,400],"i":[290,432],"h":1},"2":{"s":"numbers/white_2.webp","r":[16,19,309,395],"i":[341,432],"h":1},"3":{"s":"numbers/white_3.webp","r":[17,18,307,395],"i":[342,432],"h":1},"4":{"s":"numbers/white_4.webp","r":[16,17,350,398],"i":[384,432],"h":1},"5":{"s":"numbers/white_5.webp","r":[17,17,313,399],"i":[346,432],"h":1},"6":{"s":"numbers/white_6.webp","r":[17,17,323,399],"i":[356,432],"h":1},"7":{"s":"numbers/white_7.webp","r":[18,17,318,399],"i":[354,432],"h":1},"8":{"s":"numbers/white_8.webp","r":[19,16,346,397],"i":[381,432],"h":1},"9":{"s":"numbers/white_9.webp","r":[17,16,334,398],"i":[370,432],"h":1},"K":{"s":"numbers/white_K.webp","r":[16,16,388,400],"i":[420,432],"h":0.95},":":{"s":"numbers/white_colon.webp","r":[17,56,177,320],"i":[210,432],"h":0.83},",":{"s":"numbers/white_comma.webp","r":[16,215,155,199],"i":[187,432],"h":0.43},"+":{"s":"numbers/white_plus.webp","r":[17,71,289,288],"i":[322,432],"h":0.89},"/":{"s":"numbers/white_slash.webp","r":[17,41,259,349],"i":[295,432],"h":1},"x":{"s":"numbers/white_x.webp","r":[17,74,293,284],"i":[327,432],"h":1}},"yellow":{"0":{"s":"numbers/yellow_0.webp","r":[16,16,325,400],"i":[357,432],"h":1},"1":{"s":"numbers/yellow_1.webp","r":[16,16,280,400],"i":[314,432],"h":1},"2":{"s":"numbers/yellow_2.webp","r":[16,16,311,399],"i":[343,432],"h":1},"3":{"s":"numbers/yellow_3.webp","r":[17,16,312,399],"i":[347,432],"h":1},"4":{"s":"numbers/yellow_4.webp","r":[16,16,334,400],"i":[366,432],"h":1},"5":{"s":"numbers/yellow_5.webp","r":[16,16,301,400],"i":[333,432],"h":1},"6":{"s":"numbers/yellow_6.webp","r":[17,18,308,397],"i":[341,432],"h":1},"7":{"s":"numbers/yellow_7.webp","r":[17,17,313,399],"i":[347,432],"h":1},"8":{"s":"numbers/yellow_8.webp","r":[16,16,318,400],"i":[353,432],"h":1},"9":{"s":"numbers/yellow_9.webp","r":[16,16,316,400],"i":[349,432],"h":1},":":{"s":"numbers/yellow_colon.webp","r":[18,56,167,318],"i":[201,432],"h":0.83}}}};
const KA=390/852,RA=r=>r.map(v=>v*KA);
// the game's 7 weather states (same rule as the preview Map: by chapter) -> the 5 approved looks (visual only)
const WX=['day','dawn','sunset','fall','rain','snow','night'];
const LOOK={day:'Day',dawn:'Day',sunset:'Day',fall:'Autumn',rain:'Rain',snow:'Winter',night:'Night'};
const lvURL=+(new URLSearchParams(location.search).get('lv')||1);
let pick=null;   // TEST ONLY: tapping the RAMBO sign steps through the 5 looks
const THEMES=['Day','Rain','Night','Autumn','Winter'];
const look=()=>pick!=null?THEMES[pick]:LOOK[WX[Math.floor(((typeof S!=='undefined'&&S&&S.li!=null?S.li+1:lvURL)-1)/10)%WX.length]];
// board: fits inside the documented maximum area (innerRect), same centre; real 8 x 8 grid, real masks
const IN=RA(LAY.board.innerRect);
const css=document.createElement('style');css.textContent=`
#v2bg,#rbFrame,#hud4,#rambo4,#rambo4v,#g2hud{display:none!important}
#g2ui .h{display:none!important}
.pc>img{scale:1 1!important}
#tiles{filter:none!important}html body #app #tiles .tile{background:#0d4e7f!important;background-image:none!important;box-shadow:none!important}html body #app #tiles .tile.a{background:#0f5384!important}
html,body{background:#1d5fae!important}
#g3fr{position:absolute;pointer-events:none;box-sizing:border-box;z-index:1}
#g3{position:absolute;left:0;top:0;width:390px;height:845px;z-index:4;pointer-events:none}
#g3 img{position:absolute;display:block;pointer-events:none;-webkit-user-drag:none;max-width:none}
#g3 .sp{position:absolute;overflow:hidden}
#g3 .tap{pointer-events:auto;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .1s}
#g3 .tap:active{transform:scale(.93)}
#g3 .bs.on .sp{filter:drop-shadow(0 0 5px #fff6b0) drop-shadow(0 0 10px rgba(255,214,60,.95))}
#g3 .bs.on{transform:translateY(-3px) scale(1.05)}
#g3 .bs::after,#g3 .pz::after{content:'';position:absolute;inset:-4px}
#g3 .nr{position:absolute}
#g3 .bump{animation:g3pulse .3s}
#g3 .pmv.low{animation:g3pulse .8s ease-in-out infinite}
@keyframes g3pulse{50%{transform:scale(1.08)}}
#g3 .ok{position:absolute;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8ad146,#3f8a18);border:2px solid #fff;display:flex;align-items:center;justify-content:center;color:#fff;font:900 14px system-ui;box-sizing:border-box}
#g3 .tag{position:absolute;left:95px;width:200px;text-align:center;font:900 15px system-ui;color:#fff;text-shadow:0 1px 3px #000;opacity:0;transition:opacity .25s}
`;document.head.appendChild(css);
const app=document.getElementById('app');
const g3=document.createElement('div');g3.id='g3';
// crop a source rect of a picture into a screen box (no stretching beyond the package's own source->dest transform)
function spr(s,r,i,box,cls){const [x,y,w,h]=box,[a,b,sw,sh]=r,d=document.createElement('div');d.className='sp'+(cls?' '+cls:'');
 d.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;const m=new Image();m.alt='';m.draggable=false;m.src=P+s+V;
 m.style.cssText=`width:${i[0]*w/sw}px;height:${i[1]*h/sh}px;left:${-a*w/sw}px;top:${-b*h/sh}px`;d.appendChild(m);return d}
const isz={};for(const k in LAY.spr)isz[LAY.spr[k].s]=LAY.spr[k].i;isz['shared/Counter_Panels_Atlas.webp']=[1915,821];
// 1) scenery: Porch, Middle Garden (under the whole board), Garden - one look at a time, manifest order
const wcss=document.createElement('style');document.head.appendChild(wcss);
// 2) Rambo: one expression at a time, same source->screen transform for all three
const rb=document.createElement('div');rb.style.cssText='position:absolute;inset:0';g3.appendChild(rb);
const rbI={};for(const k in LAY.rambo.x){const e=spr(LAY.rambo.x[k],LAY.rambo.r,LAY.rambo.i,RA(LAY.rambo.d));e.style.visibility=k==='happy'?'visible':'hidden';rbI[k]=e;rb.appendChild(e)}
// 3) blank goal + moves plaques from the atlas
for(const k of ['goals','moves']){const c=LAY.counterPanels[k];g3.appendChild(spr(c.s,c.r,[1915,821],RA(c.d)))}
// painted numbers: one height, shared baseline, fixed gap, the whole run fits its box (package rule)
function pr(el,txt,fam,w,h,fill){const F=LAY.gly[fam],ch=[...String(txt)];if(window.GBFB)GBFB.fill(F,ch,'sri',fam);el.innerHTML='';if(!ch.length||ch.some(c=>!F[c]))return false;
 const g=ch.map(c=>F[c]),tall=Math.max(...g.map(x=>x.h)),ws=g.map(x=>x.h*x.r[2]/x.r[3]),gap=.035,u=ws.reduce((a,b)=>a+b,0)+gap*(g.length-1);
 const s=Math.min(h*(fill||.96)/tall,w/u);let x=(w-u*s)/2;const bot=(h+tall*s)/2;el.setAttribute('aria-label',String(txt));
 g.forEach((p,i)=>{const gh=p.h*s,gw=ws[i]*s;el.appendChild(spr(p.s,p.r,p.i,[x,bot-gh,gw,gh]));x+=gw+gap*s});return true}
const box=(r,cls)=>{const [x,y,w,h]=r,d=document.createElement('div');d.className='nr'+(cls?' '+cls:'');d.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;return d};
// goals (real goal icons + counts)
const gl=document.createElement('div');gl.id='g3gl';gl.style.cssText='position:absolute;inset:0';g3.appendChild(gl);
// moves: live count + the separate MOVES word, drawn once
const MV=RA(LAY.moves.countRect),mv=box(MV,'pmv');g3.appendChild(mv);
{const W=LAY.spr.movesWord;g3.appendChild(spr(W.s,W.r,W.i,RA(LAY.moves.labelRect)))}
// pause
const PZ=RA(LAY.pause.spriteRect),pz=document.createElement('div');pz.className='pz tap';pz.style.cssText=`position:absolute;left:${PZ[0]}px;top:${PZ[1]}px;width:${PZ[2]}px;height:${PZ[3]}px`;
{const W=LAY.spr.pause;pz.appendChild(spr(W.s,W.r,W.i,[0,0,PZ[2],PZ[3]]))}
pz.setAttribute('aria-label','Pause');pz.onclick=()=>{window.BA&&BA.play&&BA.play('tap',{gap:60});window.g2pause&&g2pause()};g3.appendChild(pz);
// boosters: the 4 approved stickers, real inventory in the badge, real booster handler
const bs=LAY.boosters.map((L,k)=>{const R=RA(L.spriteRect),W=LAY.spr[L.id],d=document.createElement('div');d.className='bs tap';
 d.style.cssText=`position:absolute;left:${R[0]}px;top:${R[1]}px;width:${R[2]}px;height:${R[3]}px`;d.appendChild(spr(W.s,W.r,W.i,[0,0,R[2],R[3]]));
 const C=RA(L.countRect),n=box([C[0]-R[0],C[1]-R[1],C[2],C[3]]);d.appendChild(n);d._n=n;
 d.onclick=()=>{window.useBooster&&useBooster(k);setTimeout(draw,30)};g3.appendChild(d);return d});
// TEST ONLY: tap the RAMBO sign to step through the 5 looks (remove before release)
const SG=RA([40,235,200,80]),sign=document.createElement('div');sign.className='tap';sign.style.cssText=`position:absolute;left:${SG[0]}px;top:${SG[1]}px;width:${SG[2]}px;height:${SG[3]}px`;
const tag=document.createElement('div');tag.className='tag';tag.style.top=(IN[1]-26)+'px';g3.appendChild(tag);let tagT;
sign.onclick=()=>{const cur=THEMES.indexOf(curL);pick=(cur+1)%THEMES.length;setLook();tag.textContent=THEMES[pick]+' ('+(pick+1)+' of 5)';tag.style.opacity=1;clearTimeout(tagT);tagT=setTimeout(()=>tag.style.opacity=0,1500)};
g3.appendChild(sign);
app.appendChild(g3);
// thin smooth board trim (borderLayers): three continuous rounded rings around the real board, under the pieces
const fr=document.createElement('div');fr.id='g3fr';
const B=LAY.board.borderLayers,ring=(B[1].rect[0]-B[0].rect[0])*KA;   // 4 layout px per ring
fr.style.cssText+=`;border-radius:${B[0].radius*KA}px;box-shadow:inset 0 0 0 ${ring}px ${B[0].color},inset 0 0 0 ${2*ring}px ${B[1].color},inset 0 0 0 ${3*ring}px ${B[2].color},inset 0 0 0 ${3*ring+2.5}px #0d4e7f`;   // shadows, not a CSS border: browsers round border widths to whole pixels, which opened a gap
function placeFrame(){const b=document.getElementById('board');if(!b||typeof S==='undefined'||!S||!S.cells)return;
 if(fr.parentNode!==b.parentNode||fr.previousSibling!==b)b.parentNode.insertBefore(fr,b.nextSibling);
 let r0=99,r1=-1,c0=99,c1=-1;for(let r=0;r<S.R;r++)for(let c=0;c<8;c++)if(S.cells[r]&&S.cells[r][c]){r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,c);c1=Math.max(c1,c)}
 if(r1<0)return;const e=3*ring+1;   // the 3 rings (12 layout px, full width as approved) sit outside the tiles; a 1px board-blue lip under them seals the joint
 Object.assign(fr.style,{left:(S.left+c0*CS-e)+'px',top:(S.top+r0*CS-e)+'px',width:((c1-c0+1)*CS+2*e)+'px',height:((r1-r0+1)*CS+2*e)+'px'})}
// tile corners follow the trim's inner curve
const RIN=(B[2].radius-4)*KA;
const _bb=window.buildBoard;if(typeof _bb==='function')window.buildBoard=function(){const r=_bb.apply(this,arguments);
 try{document.querySelectorAll('#tiles .tile').forEach(t=>{const x=parseFloat(t.style.left),y=parseFloat(t.style.top),c=Math.round(x/CS),r=Math.round(y/CS),edge=c===0||c===7||r===0||r===S.R-1;t.style.borderRadius=edge?'0':t.style.borderRadius.replace(/14px/g,RIN+'px');t.style.width=t.style.height=(CS+1)+'px'})}catch(e){}placeFrame();return r};
// mood: happy normally, barks when a goal ticks down, sad when moves run low / out of moves. Instant swaps: no sliding.
let moodT=0,mood='happy';
function setMood(m,ms){clearTimeout(moodT);if(!rbI[m])m='happy';if(mood!==m){mood=m;for(const k in rbI)rbI[k].style.visibility=k===m?'visible':'hidden'}
 if(ms)moodT=setTimeout(()=>setMood(lowMoves()?'sad':'happy'),ms)}
const lowMoves=()=>typeof S!=='undefined'&&S&&!S.over&&S.moves<=2&&S.moves>0;
let curL='';function setLook(){const L=look();if(L===curL)return;curL=L;
 const bg=LAY.themes[L].slice().reverse().map(l=>{const [x,y,w,h]=RA(l.d);return `url(${P+l.s+V}) ${x}px ${y}px/${w}px ${h}px no-repeat`}).join(',');
 wcss.textContent=`html body #app #g2skin{background:${bg}!important}html body #app #g2top{background:${bg}!important}`}
// live numbers
let lastGoals='';
function draw(){if(typeof S==='undefined'||!S||!S.goals)return;setLook();
 {const m=Math.max(0,S.moves),low=m<=5,k=m+(low?'y':'');if(mv.dataset.k!==k){mv.dataset.k=k;pr(mv,m,low?'yellow':'white',MV[2],MV[3])}mv.classList.toggle('low',low)}
 const gi=g=>window.goalImg?goalImg(g):'g2/tennis',n=S.goals.length,key=S.goals.map(g=>gi(g)+'~'+g.k+g.t+':'+g.left).join('|');
 if(key!==lastGoals){const prev=lastGoals?lastGoals.split('|').map(x=>+x.split(':')[1]):null;lastGoals=key;gl.innerHTML='';
  // 3 goals: the package's three slots. 1-2 goals: same icon/count pairs, spread evenly down the plaque (existing adaptive rule)
  const S0=LAY.goals[0],S2=LAY.goals[2],top=S0.iconRect[1],bot=S2.iconRect[1]+S2.iconRect[3];
  const slot=i=>{if(n>=3)return LAY.goals[i];const Q=LAY.goals[1],big=n===1?1.35:1.12,ih=Q.iconRect[3]*big,step=(bot-top)/n,cy=top+step*(i+.5);
   return {iconRect:[Q.iconRect[0]+Q.iconRect[2]/2-Q.iconRect[2]*big/2,cy-ih/2,Q.iconRect[2]*big,ih],countRect:[Q.countRect[0],cy-Q.countRect[3]*big/2,Q.countRect[2]*(n===1?1.1:1),Q.countRect[3]*big]}};
  S.goals.slice(0,3).forEach((g,i)=>{const Q=slot(i),[ix,iy,iw,ih]=RA(Q.iconRect),C=RA(Q.countRect),bump=prev&&prev[i]!==g.left;
   const wrap=document.createElement('div');wrap.style.cssText='position:absolute;inset:0';if(bump)wrap.className='bump';
   const ic=new Image();ic.alt='';ic.src='a/'+gi(g)+'.webp';ic.style.cssText=`left:${ix}px;top:${iy}px;width:${iw}px;height:${ih}px;object-fit:contain;filter:drop-shadow(0 1.5px 1.5px rgba(0,20,60,.35))`;wrap.appendChild(ic);
   if(g.left>0){const c=box(C);wrap.appendChild(c);pr(c,g.left,'white',C[2],C[3])}
   else{const o=document.createElement('div');o.className='ok';o.textContent='✓';o.style.left=(C[0]+C[2]/2-12)+'px';o.style.top=(C[1]+C[3]/2-12)+'px';wrap.appendChild(o)}
   wrap.style.transformOrigin=`${C[0]}px ${C[1]+C[3]/2}px`;gl.appendChild(wrap)});
  if(prev&&prev.length===n&&S.goals.some((g,i)=>prev[i]>g.left))setMood('bark',900)}
 const sel=S.booster??-1;bs.forEach((d,k)=>{const c=(typeof SAVE!=='undefined'&&SAVE&&SAVE.boost&&SAVE.boost[k])||0,kk=c?String(c):'+';
  if(d._n.dataset.k!==kk){d._n.dataset.k=kk;pr(d._n,kk,'white',parseFloat(d._n.style.width),parseFloat(d._n.style.height),.9)}d.classList.toggle('on',k===sel)});
 if(!S.over&&mood!=='bark')setMood(lowMoves()?'sad':'happy')}
['drawMoves','drawGoals','drawBoosters'].forEach(f=>{const o=window[f];if(typeof o==='function')window[f]=function(){const r=o.apply(this,arguments);try{draw()}catch(e){}return r}});
const _lose=window.lose;if(typeof _lose==='function')window.lose=function(){setMood('sad');return _lose.apply(this,arguments)};
// board position: centred in the package's board area
window.boardTop=function(){return (window.G2OFF||0)+IN[1]+(IN[3]-8*CS)/2};
window.G3LEFT=IN[0]+(IN[2]-8*CS)/2;
function sync(){g3.style.top=(window.G2OFF||0)+'px';try{window.relayout&&relayout()}catch(e){}placeFrame()}
addEventListener('resize',()=>setTimeout(sync,60));
let last='';setInterval(()=>{const k=(window.G2OFF||0)+'|'+(typeof S!=='undefined'&&S?[S.li,S.moves,S.booster,S.over,S.top].join(','):'');if(k!==last){last=k;sync();try{draw()}catch(e){}}},150);
// full width (the art is full bleed; the paw crest sits below the camera, controls stay clear of the home bar)
function fit3(){const W=innerWidth,Hh=innerHeight,D=2796*390/1290,k=W/390,H=Math.max(D,Hh/k);
 app.style.setProperty('--k',k);app.style.height=H+'px';window.G2OFF=H-D;window.G2K=k;try{window.g2fit&&g2fit()}catch(e){}sync()}
addEventListener('resize',()=>setTimeout(fit3,40));addEventListener('load',()=>{setTimeout(fit3,40);setTimeout(fit3,760)});
setTimeout(fit3,40);setTimeout(fit3,760);setTimeout(fit3,1600);
sync();if(!(()=>{try{return !!parent.GBB_APP5}catch(e){return false}})()||(typeof S!=='undefined'&&S))setLook();
const PO='bovo11/rd/game/';  // pop-up lettering (approved Dec 20), unchanged
const LT={"white_0":[0.8514,1.0],"white_1":[0.6667,0.9659],"white_2":[0.7875,0.9907],"white_3":[0.7829,1.0124],"white_4":[0.8805,0.9845],"white_5":[0.7888,0.9969],"white_6":[0.8162,0.9938],"white_7":[0.8019,0.9845],"white_8":[0.8712,0.9133],"white_9":[0.8396,0.9071],"white_K":[0.9712,0.7523],"white_colon":[0.5763,0.7307],"white_comma":[0.7679,0.5201],"white_plus":[1.0224,0.6904],"white_slash":[0.7712,0.7307],"white_x":[1.0144,0.6471],"word_MOVES":[3.3548,1],"yellow_0":[0.8179,1.0],"yellow_1":[0.7067,1.0028],"yellow_2":[0.7899,1.0],"yellow_3":[0.7905,1.0028],"yellow_4":[0.8365,1.028],"yellow_5":[0.7541,1.014],"yellow_6":[0.7847,1.028],"yellow_7":[0.7851,1.0168],"yellow_8":[0.8021,1.0476],"yellow_9":[0.8033,1.0252],"yellow_colon":[0.5372,0.8291],"navy_0":[0.8967,1.0],"navy_1":[0.8067,1.0],"navy_2":[0.8567,1.0],"navy_3":[0.83,1.0],"navy_4":[0.9533,1.0],"navy_5":[0.88,1.0],"navy_6":[0.8833,1.0],"navy_7":[0.9067,1.0],"navy_8":[0.9033,1.0],"navy_9":[0.8867,1.0]};
const LTN={':':'colon',',':'comma','+':'plus','/':'slash','x':'x','K':'K'};
function pn(v,st,h,ov){ov=ov??.07;const s=String(v);let out='';
 for(let i=0;i<s.length;i++){const c=s[i],key=st+'_'+(LTN[c]||c),m=LT[key];if(!m)continue;
  const dig=/[0-9]/.test(c),hh=dig?h:h*m[1],ww=hh*m[0];
  let y=0;if(c===':'||c==='+'||c==='x')y=-(h-hh)/2;else if(c===',')y=hh*.28;
  out+=`<img src="${PO}lt/${key}.webp" alt="" style="height:${hh.toFixed(2)}px;width:${ww.toFixed(2)}px;margin-left:${i?(-ov*h).toFixed(2):0}px;transform:translateY(${y.toFixed(2)}px)">`}
 return `<span class="pn">${out}</span>`}
window.G3={pn,setMood:m=>setMood(m),pr};
})();
