/* Good Boy Bobo - NEW gameplay screen (PREVIEW ONLY: loaded by game_new.html only when preview mode is on).
   Antonio's approved doghouse design (Dec 19 2026): weather background + matching doghouse per chapter,
   Rambo in the door (happy / barking / sad), live goals + moves in the doghouse panels, pause, 4 booster stickers.
   All art is Antonio's ChatGPT delivery (masters/gameplay_design); this file only places it and draws live numbers.
   Board rules, input and pop-ups are untouched. Layout is in the game's 390 x 845 design space. */
(function(){
const P='bovo11/rd/game/';
const WX=['day','dawn','sunset','fall','rain','snow','night'];          // same rule as the preview Map: by chapter
const lvURL=+(new URLSearchParams(location.search).get('lv')||1);
let wxPick=null;const wx=()=>wxPick!=null?WX[wxPick]:WX[Math.floor(((typeof S!=='undefined'&&S&&S.li!=null?S.li+1:lvURL)-1)/10)%WX.length];
// Dec 20: doghouse a bit smaller (roof still just under the camera bar) so the board and boosters sit higher for thumbs
const SC=1,KD=390/1704*SC,DX=(390-390*SC)/2,DY=35.2,UP=0;      // UP = how far the board/boosters moved up
const C=(x,y,w,h)=>[DX+x*KD,DY+y*KD,w*KD,h*KD];                       // doghouse-canvas (1704x1120) -> screen
const DH={x:DX,y:DY,w:390*SC,h:1120*KD};
const BOOST=[[13.7,710.4-UP,83.3,84.2],[108,710.4-UP,82.4,84.2],[199.6,711.3-UP,81.6,83.4],[293,710.4-UP,82.4,84.2]];
const PAUSE=C(1304,910,188,188);
const GB=C(120,554,384,446),GOALS={x:GB[0],y:GB[1],w:GB[2],h:GB[3]};
const MB=C(1199,501,393,262),MOVES={x:MB[0],y:MB[1],w:MB[2],h:MB[3]};
const BOARD_TOP=302.5-UP;
const BGY=0;                                                          // background slides up with the layout
const ring=(r,c)=>{const a=[];for(let k=0;k<16;k++){const t=2*Math.PI*k/16;a.push(`${(r*Math.cos(t)).toFixed(2)}px ${(r*Math.sin(t)).toFixed(2)}px 0 ${c}`)}return a.join(',')};
const css=document.createElement('style');css.textContent=`
@font-face{font-family:G3R;src:url(${P}font.woff2);font-weight:900}
#v2bg,#rbFrame,#hud4,#rambo4,#rambo4v,#g2hud{display:none!important}
#g2ui .h{display:none!important}
html body #app #g2skin{background:url(${P}bg_day.webp) 0 0/100% 100% no-repeat!important}
html body #app #g2top{background:url(${P}bg_day.webp) center top/390px 845px no-repeat!important}
html,body{background:#2a7fd8!important}
#g3{position:absolute;left:0;top:0;width:390px;height:845px;z-index:4;pointer-events:none}
#g3 img{position:absolute;display:block;pointer-events:none;-webkit-user-drag:none}
#g3 .dh{left:${DH.x}px;top:${DH.y}px;width:${DH.w}px;height:${DH.h}px}
#g3 .gsh{position:absolute;left:-10px;width:410px;top:${DY+1072*KD}px;height:${56*KD}px;background:linear-gradient(to bottom,rgba(0,14,40,.85),rgba(0,14,40,.6) 40%,rgba(0,14,40,.2) 75%,rgba(0,14,40,0))}px;width:${390*SC+12}px;top:${DY+1078*KD}px;height:${70*KD}px;border-radius:50%;background:radial-gradient(ellipse 50% 50% at 50% 35%,rgba(0,18,52,.75),rgba(0,18,52,.4) 60%,rgba(0,22,60,0) 100%);filter:blur(2px)}
#g3 .door{position:absolute;left:${DH.x}px;top:${DH.y}px;width:${DH.w}px;height:${DH.h}px;-webkit-mask:url(${P}wall.webp) 0 0/100% 100% no-repeat;mask:url(${P}wall.webp) 0 0/100% 100% no-repeat}
#g3 .door .rb{left:${-111.9*KD}px;top:${-83.4*KD}px;width:${1704*1.16*KD}px;height:${1120*1.16*KD}px}
#g3 .rb{transform-origin:50% 90%;animation:g3breathe 3.2s ease-in-out infinite;transition:filter .6s}
#g3 .rb.pop{animation:g3pop .5s cubic-bezier(.3,1.6,.5,1)}
@keyframes g3breathe{50%{transform:translateY(-1.2px) scaleY(1.012)}}
@keyframes g3pop{0%{transform:translateY(6px) scale(.96)}60%{transform:translateY(-4px) scale(1.03)}100%{transform:none}}
#g3 .num{position:absolute;display:flex;align-items:center;justify-content:center;font:900 20px/1 G3R,ui-rounded,"Arial Rounded MT Bold",sans-serif;color:#fffaf0;text-shadow:${ring(1.6,'#0b1f4a')},0 2.4px 0 #0b1f4a;white-space:nowrap;pointer-events:none}
#g3 .mv{font-size:44px;letter-spacing:-1px}
#g3 .mv.low{color:#ffd84a;animation:g3pulse .8s ease-in-out infinite}
@keyframes g3pulse{50%{transform:scale(1.08)}}
#g3 .gl{position:absolute;left:${GOALS.x}px;top:${GOALS.y}px;width:${GOALS.w}px;height:${GOALS.h}px;display:flex;flex-direction:column;justify-content:space-evenly}
#g3 .gr{position:relative;display:flex;align-items:center;justify-content:space-between;padding:0 4px 0 2px}
#g3 .gr img{position:relative;width:28px;height:28px;object-fit:contain;filter:drop-shadow(0 1.5px 1.5px rgba(0,20,60,.35))}
#g3 .gr .num{position:relative;flex:1;justify-content:flex-end;font-size:22px}
#g3 .gl.n1 .gr img{width:44px;height:44px}#g3 .gl.n1 .gr .num{font-size:30px}
#g3 .gl.n2 .gr img{width:34px;height:34px}#g3 .gl.n2 .gr .num{font-size:26px}
#g3 .gr.bump{animation:g3pulse .3s}
#g3 .ok{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#8ad146,#3f8a18);border:2px solid #fff;display:flex;align-items:center;justify-content:center;color:#fff;font:900 13px system-ui;margin-left:auto}
#g3 .tap{pointer-events:auto;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .1s}
#g3 .tap:active{transform:scale(.93)}
#g3 .bs{position:absolute;pointer-events:auto}
#g3 .bs img{left:0;top:0;width:100%;height:100%}
#g3 .bs.on img{filter:drop-shadow(0 0 5px #fff6b0) drop-shadow(0 0 10px rgba(255,214,60,.95))}
#g3 .bs.on{transform:translateY(-3px) scale(1.05)}
#g3 .bs .num{font-size:17px}
#g3 .pz{position:absolute;pointer-events:auto}
#g3 .pz img{inset:0;width:100%;height:100%}
#g3 .pz::after,#g3 .bs::after{content:'';position:absolute;inset:-6px}
`;document.head.appendChild(css);
const app=document.getElementById('app');
const g3=document.createElement('div');g3.id='g3';
const im=(cls,src,box)=>{const i=new Image();i.className=cls;i.src=src;i.alt='';if(box)Object.assign(i.style,{left:box[0]+'px',top:box[1]+'px',width:box[2]+'px',height:box[3]+'px'});g3.appendChild(i);return i};
// soft ground shadow under the doghouse and its corner bushes (like the approved screen)
const hedge=im('dh',P+'hedge_day.webp');                             // tall side hedges behind the doghouse (one per weather)
const sh=document.createElement('div');sh.className='gsh';g3.appendChild(sh);
const wall=im('dh',P+'wall.webp');
// Rambo sits exactly as in the approved screen: 16% bigger than the piece, and clipped to the door opening (wall shape)
const door=document.createElement('div');door.className='door';g3.appendChild(door);
const rb=new Image();rb.className='rb';rb.src=P+'happy.webp';rb.alt='';door.appendChild(rb);
const dh=im('dh',P+'dh_day.webp');
const bush=im('dh',P+'bush_day.webp');                               // corner bushes so the doghouse sits on the ground
['bark','sad'].forEach(n=>{const i=new Image();i.src=P+n+'.webp'});            // preload moods
const gl=document.createElement('div');gl.className='gl';g3.appendChild(gl);
const mv=document.createElement('div');mv.className='num mv';Object.assign(mv.style,{left:MOVES.x+'px',top:MOVES.y+'px',width:MOVES.w+'px',height:MOVES.h+'px'});g3.appendChild(mv);
const pz=document.createElement('div');pz.className='pz tap';Object.assign(pz.style,{left:PAUSE[0]+'px',top:PAUSE[1]+'px',width:PAUSE[2]+'px',height:PAUSE[3]+'px'});
pz.innerHTML=`<img src="${P}pause.webp" alt="">`;pz.setAttribute('aria-label','Pause');pz.onclick=()=>{window.BA&&BA.play&&BA.play('tap',{gap:60});window.g2pause&&g2pause()};g3.appendChild(pz);
const bs=BOOST.map((b,k)=>{const d=document.createElement('div');d.className='bs tap';Object.assign(d.style,{left:b[0]+'px',top:b[1]+'px',width:b[2]+'px',height:b[3]+'px'});
 d.innerHTML=`<img src="${P}b${k}.webp" alt=""><div class="num" style="left:${b[2]*.68}px;top:${b[3]*.64}px;width:${b[2]*.24}px;height:${b[3]*.23}px"></div>`;
 d.onclick=()=>{window.useBooster&&useBooster(k);setTimeout(draw,30)};g3.appendChild(d);return d});
// TEST ONLY: tap the RAMBO bone sign to step through all 7 weathers (remove once the weather rule is decided)
const sign=document.createElement('div');sign.className='tap';{const sb=C(105,345,435,185);Object.assign(sign.style,{position:'absolute',left:sb[0]+'px',top:sb[1]+'px',width:sb[2]+'px',height:sb[3]+'px'})};
const tag=document.createElement('div');tag.className='num';Object.assign(tag.style,{left:'95px',top:(DH.y+DH.h+4)+'px',width:'200px',height:'0',fontSize:'15px',opacity:'0',transition:'opacity .25s'});g3.appendChild(tag);let tagT;
sign.onclick=()=>{const cur=WX.indexOf(curW);wxPick=(cur+1)%WX.length;setWeather();tag.textContent=WX[wxPick][0].toUpperCase()+WX[wxPick].slice(1)+' ('+(wxPick+1)+' of 7)';tag.style.opacity=1;clearTimeout(tagT);tagT=setTimeout(()=>tag.style.opacity=0,1500)};
g3.appendChild(sign);
app.appendChild(g3);
// mood: happy normally, barks when a goal ticks down, sad on out of moves
let moodT=0,mood='happy';
function setMood(m,ms){clearTimeout(moodT);if(mood!==m){mood=m;rb.src=P+m+'.webp';rb.classList.remove('pop');void rb.offsetWidth;rb.classList.add('pop')}
 if(ms)moodT=setTimeout(()=>setMood(lowMoves()?'sad':'happy'),ms)}
const lowMoves=()=>typeof S!=='undefined'&&S&&!S.over&&S.moves<=2&&S.moves>0;
// weather: background + doghouse + a soft light on Rambo to match
const LIGHT={day:'none',dawn:'saturate(1.02) sepia(.06)',sunset:'sepia(.14) saturate(1.08) brightness(.98)',fall:'sepia(.08)',rain:'brightness(.94) saturate(.92)',snow:'brightness(1.02) saturate(.95)',night:'brightness(.9) sepia(.12) saturate(1.05)'};
const wcss=document.createElement('style');document.head.appendChild(wcss);
let curW='';function setWeather(){const w=wx();if(w===curW)return;
 curW=w;wcss.textContent=`html body #app #g2skin{background:url(${P}bg_${w}.webp) 50% ${BGY}px/${390*(845-BGY)/845}px ${845-BGY}px no-repeat!important}html body #app #g2top{background:url(${P}bg_${w}.webp) center top/390px 845px no-repeat!important}`;
 dh.src=P+'dh_'+w+'.webp';bush.src=P+'bush_'+w+'.webp';hedge.src=P+'hedge_'+w+'.webp';rb.style.filter=LIGHT[w]||'none'}
// live numbers
let lastGoals='';
function draw(){if(typeof S==='undefined'||!S||!S.goals)return;setWeather();
 mv.textContent=Math.max(0,S.moves);mv.classList.toggle('low',S.moves<=5);
 const gi=g=>window.goalImg?goalImg(g):'g2/tennis';const key=S.goals.map(g=>gi(g)+'~'+g.k+g.t+':'+g.left).join('|');
 if(key!==lastGoals){const prev=lastGoals?lastGoals.split('|').map(x=>+x.split(':')[1]):null;lastGoals=key;
  gl.className='gl n'+S.goals.length;
  gl.innerHTML=S.goals.map((g,i)=>`<div class="gr${prev&&prev[i]!==g.left?' bump':''}"><img src="a/${gi(g)}.webp" alt="">${g.left>0?`<div class="num">${g.left}</div>`:'<div class="ok">✓</div>'}</div>`).join('');
  if(prev&&prev.length===S.goals.length&&S.goals.some((g,i)=>prev[i]>g.left))setMood('bark',900)}
 const sel=S.booster??-1;bs.forEach((d,k)=>{const n=(typeof SAVE!=='undefined'&&SAVE&&SAVE.boost&&SAVE.boost[k])||0;d.querySelector('.num').textContent=n?String(n):'+';d.classList.toggle('on',k===sel)});
 if(!S.over&&mood!=='bark')setMood(lowMoves()?'sad':'happy')}
['drawMoves','drawGoals','drawBoosters'].forEach(f=>{const o=window[f];if(typeof o==='function')window[f]=function(){const r=o.apply(this,arguments);try{draw()}catch(e){}return r}});
const _lose=window.lose;if(typeof _lose==='function')window.lose=function(){setMood('sad');return _lose.apply(this,arguments)};
// stay lined up with the game's own layout (taller phones add space at the top)
window.boardTop=function(){return (window.G2OFF||0)+BOARD_TOP};
function sync(){g3.style.top=(window.G2OFF||0)+'px';try{window.relayout&&relayout()}catch(e){}}
addEventListener('resize',()=>setTimeout(sync,60));
let last='';setInterval(()=>{const k=(window.G2OFF||0)+'|'+(typeof S!=='undefined'&&S?[S.li,S.moves,S.booster,S.over].join(','):'');if(k!==last){last=k;sync();try{draw()}catch(e){}}},150);
// FULL SCREEN: the older preview skin shrank the whole game to clear the notch (blue strips at the sides, everything low).
// The new design already leaves room for the notch above the roof, so fill the phone's width instead.
function fit3(){const W=innerWidth,Hh=innerHeight,D=2796*390/1290,k=W/390,H=Math.max(D,Hh/k);
 app.style.setProperty('--k',k);app.style.height=H+'px';window.G2OFF=H-D;window.G2K=k;try{window.g2fit&&g2fit()}catch(e){}sync()}
addEventListener('resize',()=>setTimeout(fit3,40));addEventListener('load',()=>{setTimeout(fit3,40);setTimeout(fit3,760)});
setTimeout(fit3,40);setTimeout(fit3,760);setTimeout(fit3,1600);
sync();setWeather();
})();
