/* Good Boy Bobo - NEW gameplay screen (PREVIEW ONLY: loaded by game_new.html only when preview mode is on).
   Antonio's approved doghouse design (Dec 19 2026): weather background + matching doghouse per chapter,
   Rambo in the door (happy / barking / sad), live goals + moves in the doghouse panels, pause, 4 booster stickers.
   All art is Antonio's ChatGPT delivery (masters/gameplay_design); this file only places it and draws live numbers.
   Board rules, input and pop-ups are untouched. Layout is in the game's 390 x 845 design space. */
(function(){
const P='bovo11/rd/game/',P2=P+'wx2/';
// Production handoff V1 (Gameplay_Layout.json, 1704 x 3692 artboard = this 390 x 845 space): layers placed exactly as supplied
const WXM={"Day":{"L":[{"f":"Day/01_Weather_Background.webp","r":[0,0,1704,3692],"role":"background"},{"f":"Day/04_Tall_Side_Hedges.webp","r":[0,0,1704,3692],"role":"side hedges"},{"f":"Day/05_Doghouse_Interior.webp","r":[0,0,1704,3692],"role":"doghouse interior"},{"f":"Day/08_Rambo_Happy.webp","r":[617,590,465,655.18],"role":"Rambo independent expression","x":"Happy","sr":[612,434,423,596],"ss":[1704,1120]},{"f":"Day/09_Rambo_Bark.webp","r":[0,0,1704,3692],"role":"Rambo independent expression","x":"Bark"},{"f":"Day/10_Rambo_Sad.webp","r":[0,0,1704,3692],"role":"Rambo independent expression","x":"Sad"},{"f":"Day/06_Doghouse_Frame.webp","r":[0,160,1704,1120],"role":"frame with baked static MOVES label"},{"f":"Day/07_Small_Corner_Bushes.webp","r":[0,0,1704,3692],"role":"corner bushes"},{"f":"Day/03_Foreground_Garden.webp","r":[0,0,1704,3692],"role":"foreground garden"}],"baked":true},"Dawn":{"L":[{"f":"Dawn/02_Board_Background_Blue.webp","r":[0,0,1704,3692],"role":"Board Background Blue"},{"f":"Dawn/01_Top_Yard.webp","r":[0,0,1704,3692],"role":"Top Yard"},{"f":"Dawn/04_Tall_Side_Hedges.webp","r":[0,0,1704,3692],"role":"Tall Side Hedges"},{"f":"Dawn/05_Doghouse_Interior.webp","r":[0,0,1704,3692],"role":"Doghouse Interior"},{"f":"Dawn/08_Rambo_Happy.webp","r":[0,0,1704,3692],"role":"Rambo Happy","x":"Happy"},{"f":"Dawn/09_Rambo_Bark.webp","r":[0,0,1704,3692],"role":"Rambo Bark","x":"Bark"},{"f":"Dawn/10_Rambo_Sad.webp","r":[0,0,1704,3692],"role":"Rambo Sad","x":"Sad"},{"f":"Dawn/06_Doghouse_Frame.webp","r":[0,0,1704,3692],"role":"Doghouse Frame"},{"f":"Dawn/07_Small_Corner_Bushes.webp","r":[0,0,1704,3692],"role":"Small Corner Bushes"},{"f":"Dawn/03_Foreground_Garden.webp","r":[0,0,1704,3692],"role":"Foreground Garden"}],"baked":false},"Sunset":{"L":[{"f":"Sunset/02_Board_Background_Blue.webp","r":[0,0,1704,3692],"role":"Board Background Blue"},{"f":"Sunset/01_Top_Yard.webp","r":[0,0,1704,3692],"role":"Top Yard"},{"f":"Sunset/04_Tall_Side_Hedges.webp","r":[0,0,1704,3692],"role":"Tall Side Hedges"},{"f":"Sunset/05_Doghouse_Interior.webp","r":[0,0,1704,3692],"role":"Doghouse Interior"},{"f":"Sunset/08_Rambo_Happy.webp","r":[0,0,1704,3692],"role":"Rambo Happy","x":"Happy"},{"f":"Sunset/09_Rambo_Bark.webp","r":[0,0,1704,3692],"role":"Rambo Bark","x":"Bark"},{"f":"Sunset/10_Rambo_Sad.webp","r":[0,0,1704,3692],"role":"Rambo Sad","x":"Sad"},{"f":"Sunset/06_Doghouse_Frame.webp","r":[0,0,1704,3692],"role":"Doghouse Frame"},{"f":"Sunset/07_Small_Corner_Bushes.webp","r":[0,0,1704,3692],"role":"Small Corner Bushes"},{"f":"Sunset/03_Foreground_Garden.webp","r":[0,0,1704,3692],"role":"Foreground Garden"}],"baked":false},"Fall":{"L":[{"f":"Fall/02_Board_Background_Blue.webp","r":[0,0,1704,3692],"role":"Board Background Blue"},{"f":"Fall/01_Top_Yard.webp","r":[0,0,1704,3692],"role":"Top Yard"},{"f":"Fall/04_Tall_Side_Hedges.webp","r":[0,0,1704,3692],"role":"Tall Side Hedges"},{"f":"Fall/05_Doghouse_Interior.webp","r":[0,0,1704,3692],"role":"Doghouse Interior"},{"f":"Fall/08_Rambo_Happy.webp","r":[0,0,1704,3692],"role":"Rambo Happy","x":"Happy"},{"f":"Fall/09_Rambo_Bark.webp","r":[0,0,1704,3692],"role":"Rambo Bark","x":"Bark"},{"f":"Fall/10_Rambo_Sad.webp","r":[0,0,1704,3692],"role":"Rambo Sad","x":"Sad"},{"f":"Fall/06_Doghouse_Frame.webp","r":[0,0,1704,3692],"role":"Doghouse Frame"},{"f":"Fall/07_Small_Corner_Bushes.webp","r":[0,0,1704,3692],"role":"Small Corner Bushes"},{"f":"Fall/03_Foreground_Garden.webp","r":[0,0,1704,3692],"role":"Foreground Garden"}],"baked":false},"Rain":{"L":[{"f":"Rain/02_Board_Background_Blue.webp","r":[0,0,1704,3692],"role":"Board Background Blue"},{"f":"Rain/01_Top_Yard.webp","r":[0,0,1704,3692],"role":"Top Yard"},{"f":"Rain/04_Tall_Side_Hedges.webp","r":[0,0,1704,3692],"role":"Tall Side Hedges"},{"f":"Rain/05_Doghouse_Interior.webp","r":[0,0,1704,3692],"role":"Doghouse Interior"},{"f":"Rain/08_Rambo_Happy.webp","r":[0,0,1704,3692],"role":"Rambo Happy","x":"Happy"},{"f":"Rain/09_Rambo_Bark.webp","r":[0,0,1704,3692],"role":"Rambo Bark","x":"Bark"},{"f":"Rain/10_Rambo_Sad.webp","r":[0,0,1704,3692],"role":"Rambo Sad","x":"Sad"},{"f":"Rain/06_Doghouse_Frame.webp","r":[0,0,1704,3692],"role":"Doghouse Frame"},{"f":"Rain/07_Small_Corner_Bushes.webp","r":[0,0,1704,3692],"role":"Small Corner Bushes"},{"f":"Rain/03_Foreground_Garden.webp","r":[0,0,1704,3692],"role":"Foreground Garden"}],"baked":false},"Snow":{"L":[{"f":"Snow/02_Board_Background_Blue.webp","r":[0,0,1704,3692],"role":"Board Background Blue"},{"f":"Snow/01_Top_Yard.webp","r":[0,0,1704,3692],"role":"Top Yard"},{"f":"Snow/04_Tall_Side_Hedges.webp","r":[0,0,1704,3692],"role":"Tall Side Hedges"},{"f":"Snow/05_Doghouse_Interior.webp","r":[0,0,1704,3692],"role":"Doghouse Interior"},{"f":"Snow/08_Rambo_Happy.webp","r":[0,0,1704,3692],"role":"Rambo Happy","x":"Happy"},{"f":"Snow/09_Rambo_Bark.webp","r":[0,0,1704,3692],"role":"Rambo Bark","x":"Bark"},{"f":"Snow/10_Rambo_Sad.webp","r":[0,0,1704,3692],"role":"Rambo Sad","x":"Sad"},{"f":"Snow/06_Doghouse_Frame.webp","r":[0,0,1704,3692],"role":"Doghouse Frame"},{"f":"Snow/07_Small_Corner_Bushes.webp","r":[0,0,1704,3692],"role":"Small Corner Bushes"},{"f":"Snow/03_Foreground_Garden.webp","r":[0,0,1704,3692],"role":"Foreground Garden"}],"baked":false},"Night":{"L":[{"f":"Night/02_Board_Background_Blue.webp","r":[0,0,1704,3692],"role":"Board Background Blue"},{"f":"Night/01_Top_Yard.webp","r":[0,0,1704,3692],"role":"Top Yard"},{"f":"Night/04_Tall_Side_Hedges.webp","r":[0,0,1704,3692],"role":"Tall Side Hedges"},{"f":"Night/05_Doghouse_Interior.webp","r":[0,0,1704,3692],"role":"Doghouse Interior"},{"f":"Night/08_Rambo_Happy.webp","r":[0,0,1704,3692],"role":"Rambo Happy","x":"Happy"},{"f":"Night/09_Rambo_Bark.webp","r":[0,0,1704,3692],"role":"Rambo Bark","x":"Bark"},{"f":"Night/10_Rambo_Sad.webp","r":[0,0,1704,3692],"role":"Rambo Sad","x":"Sad"},{"f":"Night/06_Doghouse_Frame.webp","r":[0,0,1704,3692],"role":"Doghouse Frame"},{"f":"Night/07_Small_Corner_Bushes.webp","r":[0,0,1704,3692],"role":"Small Corner Bushes"},{"f":"Night/03_Foreground_Garden.webp","r":[0,0,1704,3692],"role":"Foreground Garden"}],"baked":false}},GLY={"white":{"0":{"s":"num/white_0.webp","r":[18,16,337,398],"i":[371,432],"h":1},"1":{"s":"num/white_1.webp","r":[16,16,255,400],"i":[290,432],"h":1},"2":{"s":"num/white_2.webp","r":[16,19,309,395],"i":[341,432],"h":1},"3":{"s":"num/white_3.webp","r":[17,18,307,395],"i":[342,432],"h":1},"4":{"s":"num/white_4.webp","r":[16,17,350,398],"i":[384,432],"h":1},"5":{"s":"num/white_5.webp","r":[17,17,313,399],"i":[346,432],"h":1},"6":{"s":"num/white_6.webp","r":[17,17,323,399],"i":[356,432],"h":1},"7":{"s":"num/white_7.webp","r":[18,17,318,399],"i":[354,432],"h":1},"8":{"s":"num/white_8.webp","r":[19,16,346,397],"i":[381,432],"h":1},"9":{"s":"num/white_9.webp","r":[17,16,334,398],"i":[370,432],"h":1},"K":{"s":"num/white_K.webp","r":[16,16,388,400],"i":[420,432],"h":0.95},":":{"s":"num/white_colon.webp","r":[17,56,177,320],"i":[210,432],"h":0.83},",":{"s":"num/white_comma.webp","r":[16,215,155,199],"i":[187,432],"h":0.43},"+":{"s":"num/white_plus.webp","r":[17,71,289,288],"i":[322,432],"h":0.89},"/":{"s":"num/white_slash.webp","r":[17,41,259,349],"i":[295,432],"h":1},"x":{"s":"num/white_x.webp","r":[17,74,293,284],"i":[327,432],"h":1},".":{"s":"num/white_colon.webp","r":[16,55,179,161],"i":[210,432],"h":0.3}},"yellow":{"0":{"s":"num/yellow_0.webp","r":[16,16,325,400],"i":[357,432],"h":1},"1":{"s":"num/yellow_1.webp","r":[16,16,280,400],"i":[314,432],"h":1},"2":{"s":"num/yellow_2.webp","r":[16,16,311,399],"i":[343,432],"h":1},"3":{"s":"num/yellow_3.webp","r":[17,16,312,399],"i":[347,432],"h":1},"4":{"s":"num/yellow_4.webp","r":[16,16,334,400],"i":[366,432],"h":1},"5":{"s":"num/yellow_5.webp","r":[16,16,301,400],"i":[333,432],"h":1},"6":{"s":"num/yellow_6.webp","r":[17,18,308,397],"i":[341,432],"h":1},"7":{"s":"num/yellow_7.webp","r":[17,17,313,399],"i":[347,432],"h":1},"8":{"s":"num/yellow_8.webp","r":[16,16,318,400],"i":[353,432],"h":1},"9":{"s":"num/yellow_9.webp","r":[16,16,316,400],"i":[349,432],"h":1},":":{"s":"num/yellow_colon.webp","r":[18,56,167,318],"i":[201,432],"h":0.83}}},SPR={"pause":{"s":"shared/05_Gameplay_Pause_Button.webp","r":[42,45,1117,1112],"i":[1200,1200]},"pawTap":{"s":"shared/06_Gameplay_Paw_Tap.webp","r":[50,40,1100,1120],"i":[1200,1200]},"freeSwap":{"s":"shared/07_Gameplay_Free_Swap.webp","r":[56,40,1088,1120],"i":[1200,1200]},"bomb":{"s":"shared/08_Gameplay_Bomb.webp","r":[49,40,1102,1120],"i":[1200,1200]},"shuffle":{"s":"shared/09_Gameplay_Shuffle.webp","r":[57,40,1085,1120],"i":[1200,1200]},"movesWord":{"s":"shared/word_MOVES.webp","r":[14,15,619,177],"i":[647,206]}},LAY={"goals":[{"iconRect":[158,723,157,134],"countRect":[332,733,149,114]},{"iconRect":[158,854,157,145],"countRect":[332,867,149,114]},{"iconRect":[158,998,157,150],"countRect":[332,1001,149,114]}],"moves":{"countRect":[1250,712,290,190],"wordRect":[1265,918,260,64],"liveBinding":"remaining moves from actual game; if theme has movesLabelBaked, do not add duplicate word"},"pause":{"spriteRect":[1291,1060,204,204],"hitRect":[1281,1055,224,216],"runtimeAction":"existing pause"},"boosters":[{"id":"pawTap","spriteRect":[65,3100,342,350],"countRect":[307,3324,84,86],"hitRect":[65,3100,342,350],"runtimeAction":"existing booster action and inventory binding"},{"id":"freeSwap","spriteRect":[465,3100,342,350],"countRect":[708,3324,85,86],"hitRect":[465,3100,342,350],"runtimeAction":"existing booster action and inventory binding"},{"id":"bomb","spriteRect":[865,3100,342,350],"countRect":[1107,3324,84,86],"hitRect":[865,3100,342,350],"runtimeAction":"existing booster action and inventory binding"},{"id":"shuffle","spriteRect":[1265,3100,342,350],"countRect":[1508,3324,85,86],"hitRect":[1265,3100,342,350],"runtimeAction":"existing booster action and inventory binding"}],"board":{"maxRect":[52,1323,1600,1587],"cornerRadius":48,"layout":"existing level board rows/columns/mask; fit actual cells to this maximum rect; do not force a fixed 8x8 grid","referenceBoardOnly":"approved proof shows 8x8, not runtime level data","zOrder":"above scenery and below active effects and popups; no frame"}};
const KA=390/1704,RA=r=>r.map(v=>v*KA);const THEME=w=>w[0].toUpperCase()+w.slice(1);
const WX=['day','dawn','sunset','fall','rain','snow','night'];          // same rule as the preview Map: by chapter
const lvURL=+(new URLSearchParams(location.search).get('lv')||1);
let wxPick=null;const wx=()=>wxPick!=null?WX[wxPick]:WX[Math.floor(((typeof S!=='undefined'&&S&&S.li!=null?S.li+1:lvURL)-1)/10)%WX.length];
// Dec 20: doghouse a bit smaller (roof still just under the camera bar) so the board and boosters sit higher for thumbs
const SC=1,KD=390/1704*SC,DX=(390-390*SC)/2,DY=35.2,UP=0;      // UP = how far the board/boosters moved up
const C=(x,y,w,h)=>[DX+x*KD,DY+y*KD,w*KD,h*KD];                       // doghouse-canvas (1704x1120) -> screen
const DH={x:DX,y:DY,w:390*SC,h:1120*KD};
const BOOST=LAY.boosters.map(b=>RA(b.hitRect));
const PAUSE=RA(LAY.pause.hitRect),PAUSEIMG=RA(LAY.pause.spriteRect);
const GB=C(120,554,384,446),GOALS={x:GB[0],y:GB[1],w:GB[2],h:GB[3]};
const MB=C(1199,501,393,262),MOVES={x:MB[0],y:MB[1],w:MB[2],h:MB[3]};
const BOARD_TOP=LAY.board.maxRect[1]*KA;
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
#g3 .bs img{position:absolute}
#g3 .bs.on>div:first-child{filter:drop-shadow(0 0 5px #fff6b0) drop-shadow(0 0 10px rgba(255,214,60,.95))}
#g3 .bs.on{transform:translateY(-3px) scale(1.05)}
#g3 .bs .num{font-size:17px}
#g3 .pn{display:inline-flex;align-items:flex-end;white-space:nowrap}
#g3 .pn img{position:static;display:block;flex:none;filter:none}
#g3 .pmv{position:absolute;left:286.09px;width:66.37px;top:162.96px;height:43.49px;pointer-events:none}
#g3 .pmv.low{animation:g3pulse .8s ease-in-out infinite}
#g3 .pmw{position:absolute;left:289.52px;top:210.11px;width:59.51px;height:14.65px;overflow:hidden}
#g3 .gl.slots{display:block}#g3 .gl.slots .gs{position:absolute;inset:0}#g3 .gl.slots .gs.bump{animation:g3pulse .3s}#g3 .pgc{position:relative}#g3 .gr .pga{}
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
// scenery above the board, back to front (the background / board blue / top yard go under the board, see setWeather)
const UND=['background','Board Background Blue','Top Yard'];
const front=document.createElement('div');front.style.cssText='position:absolute;left:0;top:0;width:390px;height:845px';g3.appendChild(front);
const rbBox=document.createElement('div');rbBox.className='rb';rbBox.style.cssText='position:absolute;left:0;top:0;width:390px;height:845px';
let rbImgs={};
function spr(e){const [x,y,w,h]=RA(e.r);const box=document.createElement('div');box.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;overflow:hidden`;
 const i=new Image();i.alt='';i.draggable=false;i.src=P2+e.f+'?v=1';
 if(e.sr){const [a,b,sw,sh]=e.sr,[iw,ih]=e.ss;Object.assign(i.style,{position:'absolute',maxWidth:'none',width:iw*w/sw+'px',height:ih*h/sh+'px',left:-a*w/sw+'px',top:-b*h/sh+'px'})}
 else Object.assign(i.style,{position:'absolute',left:0,top:0,width:w+'px',height:h+'px'});
 box.appendChild(i);return box}
function buildScene(w){const T=WXM[THEME(w)];front.innerHTML='';rbBox.innerHTML='';rbImgs={};
 for(const e of T.L){if(UND.includes(e.role))continue;
  if(e.x){const b=spr(e);b.dataset.x=e.x.toLowerCase();b.style.visibility=e.x.toLowerCase()===mood?'visible':'hidden';rbImgs[e.x.toLowerCase()]=b;rbBox.appendChild(b);
   if(!rbBox.parentNode||rbBox.parentNode!==front)front.appendChild(rbBox);
   const r=RA(e.r);rbBox.style.transformOrigin=e.sr?`50% ${(r[1]+r[3])}px`:'50% 32.3%';continue}
  front.appendChild(spr(e))}
 mvw.style.display=T.baked?'none':''}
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
function pr(el,txt,fam,w,h,fill){const F=GLY[fam],ch=[...String(txt)];el.innerHTML='';if(!ch.length||ch.some(c=>!F[c]))return;
 const g=ch.map(c=>F[c]),tall=Math.max(...g.map(x=>x.h)),ws=g.map(x=>x.h*x.r[2]/x.r[3]),gap=.025,units=ws.reduce((a,b)=>a+b,0)+gap*(g.length-1);
 const s=Math.min(h*(fill||.97)/tall,w/units),gw=units*s,bot=(h+tall*s)/2;let x=(w-gw)/2;el.setAttribute('aria-label',String(txt));
 g.forEach((p,i)=>{const gh=p.h*s,g2=ws[i]*s,f=document.createElement('div');f.style.cssText=`position:absolute;overflow:hidden;left:${x}px;top:${bot-gh}px;width:${g2}px;height:${gh}px`;
  const im=new Image();im.alt='';im.src=P2+p.s+'?v=1';im.style.cssText=`position:absolute;max-width:none;width:${p.i[0]*g2/p.r[2]}px;height:${p.i[1]*gh/p.r[3]}px;left:${-p.r[0]*g2/p.r[2]}px;top:${-p.r[1]*gh/p.r[3]}px`;f.appendChild(im);el.appendChild(f);x+=g2+gap*s})}
const mv=document.createElement('div');mv.className='pmv';g3.appendChild(mv);
const mvw=document.createElement('div');mvw.className='pmw';{const W=SPR.movesWord,[a,b,sw,sh]=W.r,[iw,ih]=W.i,[x,y,w,h]=RA(LAY.moves.wordRect),i=new Image();i.alt='';i.src=P2+W.s+'?v=1';Object.assign(i.style,{position:'absolute',maxWidth:'none',width:iw*w/sw+'px',height:ih*h/sh+'px',left:-a*w/sw+'px',top:-b*h/sh+'px'});mvw.appendChild(i)}g3.appendChild(mvw);
const pz=document.createElement('div');pz.className='pz tap';Object.assign(pz.style,{left:PAUSE[0]+'px',top:PAUSE[1]+'px',width:PAUSE[2]+'px',height:PAUSE[3]+'px'});
{const W=SPR.pause,[a,b,sw,sh]=W.r,[iw,ih]=W.i,w=PAUSEIMG[2],h=PAUSEIMG[3];pz.innerHTML=`<div style="position:absolute;left:${PAUSEIMG[0]-PAUSE[0]}px;top:${PAUSEIMG[1]-PAUSE[1]}px;width:${w}px;height:${h}px;overflow:hidden"><img src="${P2+W.s}?v=1" alt="" style="position:absolute;max-width:none;width:${iw*w/sw}px;height:${ih*h/sh}px;left:${-a*w/sw}px;top:${-b*h/sh}px;inset:auto"></div>`}pz.setAttribute('aria-label','Pause');pz.onclick=()=>{window.BA&&BA.play&&BA.play('tap',{gap:60});window.g2pause&&g2pause()};g3.appendChild(pz);
const bs=BOOST.map((b,k)=>{const d=document.createElement('div');d.className='bs tap';Object.assign(d.style,{left:b[0]+'px',top:b[1]+'px',width:b[2]+'px',height:b[3]+'px'});
 {const L=LAY.boosters[k],W=SPR[L.id],[a,bb,sw,sh]=W.r,[iw,ih]=W.i,[sx,sy,w,h]=RA(L.spriteRect),[cx,cy,cw,ch]=RA(L.countRect);
 d.innerHTML=`<div style="position:absolute;left:${sx-b[0]}px;top:${sy-b[1]}px;width:${w}px;height:${h}px;overflow:hidden"><img src="${P2+W.s}?v=1" alt="" style="position:absolute;max-width:none;width:${iw*w/sw}px;height:${ih*h/sh}px;left:${-a*w/sw}px;top:${-bb*h/sh}px"></div><div class="num" style="left:${cx-b[0]}px;top:${cy-b[1]}px;width:${cw}px;height:${ch}px"></div>`}
 d.onclick=()=>{window.useBooster&&useBooster(k);setTimeout(draw,30)};g3.appendChild(d);return d});
// TEST ONLY: tap the RAMBO bone sign to step through all 7 weathers (remove once the weather rule is decided)
const sign=document.createElement('div');sign.className='tap';{const sb=C(105,345,435,185);Object.assign(sign.style,{position:'absolute',left:sb[0]+'px',top:sb[1]+'px',width:sb[2]+'px',height:sb[3]+'px'})};
const tag=document.createElement('div');tag.className='num';Object.assign(tag.style,{left:'95px',top:(DH.y+DH.h+4)+'px',width:'200px',height:'0',fontSize:'15px',opacity:'0',transition:'opacity .25s'});g3.appendChild(tag);let tagT;
sign.onclick=()=>{const cur=WX.indexOf(curW);wxPick=(cur+1)%WX.length;setWeather();tag.textContent=WX[wxPick][0].toUpperCase()+WX[wxPick].slice(1)+' ('+(wxPick+1)+' of 7)';tag.style.opacity=1;clearTimeout(tagT);tagT=setTimeout(()=>tag.style.opacity=0,1500)};
g3.appendChild(sign);
app.appendChild(g3);
// mood: happy normally, barks when a goal ticks down, sad on out of moves
let moodT=0,mood='happy';
function setMood(m,ms){clearTimeout(moodT);if(mood!==m){mood=m;for(const k in rbImgs)rbImgs[k].style.visibility=k===m?'visible':'hidden';rbBox.classList.remove('pop');void rbBox.offsetWidth;rbBox.classList.add('pop')}
 if(ms)moodT=setTimeout(()=>setMood(lowMoves()?'sad':'happy'),ms)}
const lowMoves=()=>typeof S!=='undefined'&&S&&!S.over&&S.moves<=2&&S.moves>0;
// weather: background + doghouse + a soft light on Rambo to match
const _LIGHT_UNUSED={day:'none',dawn:'saturate(1.02) sepia(.06)',sunset:'sepia(.14) saturate(1.08) brightness(.98)',fall:'sepia(.08)',rain:'brightness(.94) saturate(.92)',snow:'brightness(1.02) saturate(.95)',night:'brightness(.9) sepia(.12) saturate(1.05)'};
const wcss=document.createElement('style');document.head.appendChild(wcss);
let curW='';function setWeather(){const w=wx();if(w===curW)return;curW=w;
 const T=WXM[THEME(w)],und=T.L.filter(e=>UND.includes(e.role)).reverse().map(e=>`url(${P2+e.f}?v=1)`).join(',');   // under the board: CSS lists front first
 wcss.textContent=`html body #app #g2skin{background:${und} center top/390px 845px no-repeat!important}html body #app #g2top{background:${und} center top/390px 845px no-repeat!important}`;
 buildScene(w)}
// live numbers
let lastGoals='';
function draw(){if(typeof S==='undefined'||!S||!S.goals)return;setWeather();
 {const m=Math.max(0,S.moves),low=m<=5,k=String(m)+(low?'y':'');if(mv.dataset.k!==k){mv.dataset.k=k;const r=RA(LAY.moves.countRect);pr(mv,m,low?'yellow':'white',r[2],r[3],.95)}mv.classList.toggle('low',low)}
 const gi=g=>window.goalImg?goalImg(g):'g2/tennis';const key=S.goals.map(g=>gi(g)+'~'+g.k+g.t+':'+g.left).join('|');
 if(key!==lastGoals){const prev=lastGoals?lastGoals.split('|').map(x=>+x.split(':')[1]):null;lastGoals=key;
  gl.className='gl n'+S.goals.length;
  if(S.goals.length===3){gl.classList.add('slots');gl.innerHTML=S.goals.map((g,i)=>{const Q=LAY.goals[i],[ix,iy,iw,ih]=RA(Q.iconRect),[cx,cy,cw,chh]=RA(Q.countRect);
    return `<div class="gs${prev&&prev[i]!==g.left?' bump':''}"><img src="a/${gi(g)}.webp" alt="" style="position:absolute;left:${ix-GOALS.x}px;top:${iy-GOALS.y}px;width:${iw}px;height:${ih}px;object-fit:contain">${g.left>0?`<div class="pgc" data-v="${g.left}" style="position:absolute;left:${cx-GOALS.x}px;top:${cy-GOALS.y}px;width:${cw}px;height:${chh}px"></div>`:`<div class="ok" style="position:absolute;left:${cx-GOALS.x+cw/2-11}px;top:${cy-GOALS.y+chh/2-11}px"></div>`}</div>`}).join('')}
  else gl.innerHTML=S.goals.map((g,i)=>`<div class="gr${prev&&prev[i]!==g.left?' bump':''}"><img src="a/${gi(g)}.webp" alt="">${g.left>0?`<div class="pgc pga" data-v="${g.left}" style="position:absolute;left:${65-(GOALS.w-65-2)}px;top:50%;transform:translateY(-50%);width:${2*(GOALS.w-65-2)}px;height:${S.goals.length===1?40:34}px"></div>`:'<div class="ok">✓</div>'}</div>`).join('');
  gl.querySelectorAll('.pgc').forEach(e=>pr(e,e.dataset.v,'white',e.offsetWidth||parseFloat(e.style.width),e.offsetHeight||parseFloat(e.style.height),.95));
  gl.querySelectorAll('.gs .ok').forEach(e=>e.textContent='✓');
  if(prev&&prev.length===S.goals.length&&S.goals.some((g,i)=>prev[i]>g.left))setMood('bark',900)}
 const sel=S.booster??-1;bs.forEach((d,k)=>{const n=(typeof SAVE!=='undefined'&&SAVE&&SAVE.boost&&SAVE.boost[k])||0;{const e=d.querySelector('.num'),k=n?String(n):'+';if(e.dataset.k!==k){e.dataset.k=k;pr(e,k,'white',parseFloat(e.style.width),parseFloat(e.style.height),.9)}}d.classList.toggle('on',k===sel)});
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
