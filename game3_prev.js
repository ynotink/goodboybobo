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
const PAUSE=[295.7,241.3,47.9,47.9];                      // measured on the approved v3 design
const GB=C(120,554,384,446),GOALS={x:GB[0],y:GB[1],w:GB[2],h:GB[3]};
const MB=C(1199,501,393,262),MOVES={x:MB[0],y:MB[1],w:MB[2],h:MB[3]};
const BOARD_TOP=302.5-UP;
const BGY=0;                                                          // background slides up with the layout
const ring=(r,c)=>{const a=[];for(let k=0;k<16;k++){const t=2*Math.PI*k/16;a.push(`${(r*Math.cos(t)).toFixed(2)}px ${(r*Math.sin(t)).toFixed(2)}px 0 ${c}`)}return a.join(',')};
const css=document.createElement('style');css.textContent=`
@font-face{font-family:G3R;src:url(${P}font.woff2);font-weight:900}
#v2bg,#rbFrame,#hud4,#rambo4,#rambo4v,#g2hud{display:none!important}
#g2ui .h{display:none!important}
.pc>img{scale:1 1!important}
#tiles{filter:none!important}html body #app #tiles .tile{background:#0d4e7f!important;background-image:none!important;border-radius:0!important;box-shadow:none!important}html body #app #tiles .tile.a{background:#0f5384!important}
html body #app #g2skin{background:url(${P}bg_day.webp?v=3) 0 0/100% 100% no-repeat!important}
html body #app #g2top{background:url(${P}bg_day.webp?v=3) center top/390px 845px no-repeat!important}
html,body{background:#2a7fd8!important}
#g3{position:absolute;left:0;top:0;width:390px;height:845px;z-index:4;pointer-events:none}
#g3 img{position:absolute;display:block;pointer-events:none;-webkit-user-drag:none}
#g3 .dh{left:${DH.x}px;top:${DH.y}px;width:${DH.w}px;height:${DH.h}px}
#g3 .fs{left:0;top:0;width:390px;height:845px}
#g3 .rb{transform-origin:50% 32.3%;animation:g3breathe 3.2s ease-in-out infinite;transition:filter .6s}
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
#g3 .pn{display:inline-flex;align-items:flex-end;white-space:nowrap}
#g3 .pn img{position:static;display:block;flex:none;filter:none}
#g3 .pmv{position:absolute;left:258px;width:120px;top:${165.9-0}px;height:39px;display:flex;justify-content:center;align-items:flex-end;pointer-events:none}
#g3 .pmv.low{animation:g3pulse .8s ease-in-out infinite}
#g3 .pmw{left:${319.3-29.2}px;top:210.1px;width:58.4px;height:auto}
#g3 .gr .pgn{position:absolute;left:65px;top:50%;transform:translate(-50%,-50%);display:flex}
#g3 .bs .num{display:flex;align-items:center;justify-content:center}
#g3 .pz{position:absolute;pointer-events:auto}
#g3 .pz img{inset:0;width:100%;height:100%}
#g3 .pz::after,#g3 .bs::after{content:'';position:absolute;inset:-6px}
`;document.head.appendChild(css);
const app=document.getElementById('app');
const g3=document.createElement('div');g3.id='g3';
const im=(cls,src,box)=>{const i=new Image();i.className=cls;i.src=src;i.alt='';if(box)Object.assign(i.style,{left:box[0]+'px',top:box[1]+'px',width:box[2]+'px',height:box[3]+'px'});g3.appendChild(i);return i};
// Day layers from the approved design (ChatGPT), stacked back to front exactly as delivered; each is a full-screen canvas
const hedges=im('fs',P+'L_hedges.webp');
const wall=im('fs',P+'L_interior.webp');
const rb=im('fs rb',P+'L_rb_happy.webp?v=2');                      // Rambo behind the frame so the ledge covers his bottom edge (no gap line)
const dh=im('fs',P+'L_frame.webp?v=2');
const bush=im('fs',P+'L_bushes.webp?v=3');
['bark','sad'].forEach(n=>{const i=new Image();i.src=P+'L_rb_'+n+'.webp'});            // preload moods
const gl=document.createElement('div');gl.className='gl';g3.appendChild(gl);
// Painted lettering (ChatGPT pieces cut from the approved style): every number is built from painted digit pieces, like tiles
const LT={"white_0":[0.8514,1.0],"white_1":[0.6667,0.9659],"white_2":[0.7875,0.9907],"white_3":[0.7829,1.0124],"white_4":[0.8805,0.9845],"white_5":[0.7888,0.9969],"white_6":[0.8162,0.9938],"white_7":[0.8019,0.9845],"white_8":[0.8712,0.9133],"white_9":[0.8396,0.9071],"white_K":[0.9712,0.7523],"white_colon":[0.5763,0.7307],"white_comma":[0.7679,0.5201],"white_plus":[1.0224,0.6904],"white_slash":[0.7712,0.7307],"white_x":[1.0144,0.6471],"word_MOVES":[3.3548,1],"yellow_0":[0.8179,1.0],"yellow_1":[0.7067,1.0028],"yellow_2":[0.7899,1.0],"yellow_3":[0.7905,1.0028],"yellow_4":[0.8365,1.028],"yellow_5":[0.7541,1.014],"yellow_6":[0.7847,1.028],"yellow_7":[0.7851,1.0168],"yellow_8":[0.8021,1.0476],"yellow_9":[0.8033,1.0252],"yellow_colon":[0.5372,0.8291],"navy_0":[0.8967,1.0],"navy_1":[0.8067,1.0],"navy_2":[0.8567,1.0],"navy_3":[0.83,1.0],"navy_4":[0.9533,1.0],"navy_5":[0.88,1.0],"navy_6":[0.8833,1.0],"navy_7":[0.9067,1.0],"navy_8":[0.9033,1.0],"navy_9":[0.8867,1.0]};
const LTN={':':'colon',',':'comma','+':'plus','/':'slash','x':'x','K':'K'};
function pn(v,st,h,ov){ov=ov??.07;const s=String(v);let out='';
 for(let i=0;i<s.length;i++){const c=s[i],key=st+'_'+(LTN[c]||c),m=LT[key];if(!m)continue;
  const dig=/[0-9]/.test(c),hh=dig?h:h*m[1],ww=hh*m[0];
  let y=0;if(c===':'||c==='+'||c==='x')y=-(h-hh)/2;else if(c===',')y=hh*.28;
  out+=`<img src="${P}lt/${key}.webp" alt="" style="height:${hh.toFixed(2)}px;width:${ww.toFixed(2)}px;margin-left:${i?(-ov*h).toFixed(2):0}px;transform:translateY(${y.toFixed(2)}px)">`}
 return `<span class="pn">${out}</span>`}
const mv=document.createElement('div');mv.className='pmv';g3.appendChild(mv);
const mvw=new Image();mvw.className='pmw';mvw.src=P+'lt/word_MOVES.webp';mvw.alt='';g3.appendChild(mvw);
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
function setMood(m,ms){clearTimeout(moodT);if(mood!==m){mood=m;rb.src=P+'wx/'+(curW||'day')+'/L_rb_'+m+'.webp';rb.classList.remove('pop');void rb.offsetWidth;rb.classList.add('pop')}
 if(ms)moodT=setTimeout(()=>setMood(lowMoves()?'sad':'happy'),ms)}
const lowMoves=()=>typeof S!=='undefined'&&S&&!S.over&&S.moves<=2&&S.moves>0;
// weather: background + doghouse + a soft light on Rambo to match
const LIGHT={day:'none',dawn:'saturate(1.02) sepia(.06)',sunset:'sepia(.14) saturate(1.08) brightness(.98)',fall:'sepia(.08)',rain:'brightness(.94) saturate(.92)',snow:'brightness(1.02) saturate(.95)',night:'brightness(.9) sepia(.12) saturate(1.05)'};
const wcss=document.createElement('style');document.head.appendChild(wcss);
let curW='';function setWeather(){const w=wx();if(w===curW)return;
 curW=w;wcss.textContent=`html body #app #g2skin{background:url(${P}wx/${w}/bg.webp?v=1) 50% ${BGY}px/${390*(845-BGY)/845}px ${845-BGY}px no-repeat!important}html body #app #g2top{background:url(${P}wx/${w}/bg.webp?v=1) center top/390px 845px no-repeat!important}`;
 const WD=P+'wx/'+w+'/';hedges.src=WD+'L_hedges.webp';wall.src=WD+'L_interior.webp';dh.src=WD+'L_frame.webp';bush.src=WD+'L_bushes.webp';rb.src=WD+'L_rb_'+mood+'.webp';rb.style.filter='none';
 ['bark','sad'].forEach(n=>{const i=new Image();i.src=WD+'L_rb_'+n+'.webp'})}
// live numbers
let lastGoals='';
function draw(){if(typeof S==='undefined'||!S||!S.goals)return;setWeather();
 {const m=Math.max(0,S.moves),low=m<=5,k=String(m)+(low?'y':'');if(mv.dataset.k!==k){mv.dataset.k=k;const h=String(m).length>2?30:38.9;mv.innerHTML=pn(m,low?'yellow':'white',h,.08)}mv.classList.toggle('low',low)}
 const gi=g=>window.goalImg?goalImg(g):'g2/tennis';const key=S.goals.map(g=>gi(g)+'~'+g.k+g.t+':'+g.left).join('|');
 if(key!==lastGoals){const prev=lastGoals?lastGoals.split('|').map(x=>+x.split(':')[1]):null;lastGoals=key;
  gl.className='gl n'+S.goals.length;
  gl.innerHTML=S.goals.map((g,i)=>`<div class="gr${prev&&prev[i]!==g.left?' bump':''}"><img src="a/${gi(g)}.webp" alt="">${g.left>0?`<div class="pgn">${pn(g.left,'white',S.goals.length===1?30:S.goals.length===2?26:22,.08)}</div>`:'<div class="ok">✓</div>'}</div>`).join('');
  if(prev&&prev.length===S.goals.length&&S.goals.some((g,i)=>prev[i]>g.left))setMood('bark',900)}
 const sel=S.booster??-1;bs.forEach((d,k)=>{const n=(typeof SAVE!=='undefined'&&SAVE&&SAVE.boost&&SAVE.boost[k])||0;{const e=d.querySelector('.num'),k=n?String(n):'+';if(e.dataset.k!==k){e.dataset.k=k;e.innerHTML=pn(k,'white',e.offsetHeight*.92||16,.06)}}d.classList.toggle('on',k===sel)});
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
window.G3={pn,setMood:m=>setMood(m)};
})();
