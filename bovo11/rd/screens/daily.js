/* Good Boy Bobo - Daily Gift on the new Home (preview only). Same rules as the live game's Daily Gift (one gift a day, 7-day streak,
   a missed day starts over at Day 1; 20/25/30/40/50/60 bones, Day 7 = 100 bones + a free booster; saved in gbb_daily).
   Art: ChatGPT's Chat 3 production pieces, exact lossless copies in daily/. Words use the game's BoboBubble lettering, numbers the painted digits. */
(function(){
const V='?v=1',L={"btn":[1185,421,206,206],"claim":[326,757,880,222],"claimC":[768,865],"tiles":[{"tile_rect_xywh":[117,390,180,253],"day_label_center_xy":[207,432],"reward_icon_rect_xywh":[153,444,108,108],"amount_label_center_xy":[207,556],"claimed_amount_label_center_xy":[192,556]},{"tile_rect_xywh":[304,390,180,253],"day_label_center_xy":[394,432],"reward_icon_rect_xywh":[340,444,108,108],"amount_label_center_xy":[394,556],"claimed_amount_label_center_xy":[379,556]},{"tile_rect_xywh":[491,390,180,253],"day_label_center_xy":[581,432],"reward_icon_rect_xywh":[527,444,108,108],"amount_label_center_xy":[581,556],"claimed_amount_label_center_xy":[566,556]},{"tile_rect_xywh":[678,390,180,253],"day_label_center_xy":[768,432],"reward_icon_rect_xywh":[714,444,108,108],"amount_label_center_xy":[768,556],"claimed_amount_label_center_xy":[753,556]},{"tile_rect_xywh":[865,390,180,253],"day_label_center_xy":[955,432],"reward_icon_rect_xywh":[901,444,108,108],"amount_label_center_xy":[955,556],"claimed_amount_label_center_xy":[940,556]},{"tile_rect_xywh":[1052,390,180,253],"day_label_center_xy":[1142,432],"reward_icon_rect_xywh":[1088,444,108,108],"amount_label_center_xy":[1142,556],"claimed_amount_label_center_xy":[1127,556]},{"tile_rect_xywh":[1239,390,180,253],"day_label_center_xy":[1329,432],"reward_icon_rect_xywh":[1275,444,108,108],"amount_label_center_xy":[1329,556],"claimed_amount_label_center_xy":[1314,556]}]},GL={"0":{"s":"v3/num/white_0.webp","r":[18,16,337,398],"i":[371,432],"h":1},"1":{"s":"v3/num/white_1.webp","r":[16,16,255,400],"i":[290,432],"h":1},"2":{"s":"v3/num/white_2.webp","r":[16,19,309,395],"i":[341,432],"h":1},"3":{"s":"v3/num/white_3.webp","r":[17,18,307,395],"i":[342,432],"h":1},"4":{"s":"v3/num/white_4.webp","r":[16,17,350,398],"i":[384,432],"h":1},"5":{"s":"v3/num/white_5.webp","r":[17,17,313,399],"i":[346,432],"h":1},"6":{"s":"v3/num/white_6.webp","r":[17,17,323,399],"i":[356,432],"h":1},"7":{"s":"v3/num/white_7.webp","r":[18,17,318,399],"i":[354,432],"h":1},"8":{"s":"v3/num/white_8.webp","r":[19,16,346,397],"i":[381,432],"h":1},"9":{"s":"v3/num/white_9.webp","r":[17,16,334,398],"i":[370,432],"h":1},"K":{"s":"v3/num/white_K.webp","r":[16,16,388,400],"i":[420,432],"h":0.95},",":{"s":"v3/num/white_comma.webp","r":[16,215,155,199],"i":[187,432],"h":0.43},"+":{"s":"v3/num/white_plus.webp","r":[17,71,289,288],"i":[322,432],"h":0.89}},R=[[20],[25],[30],[40],[50],[60],[100,1]];
const day=d=>{const x=d||new Date();return x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate()};
const yest=()=>{const x=new Date();x.setDate(x.getDate()-1);return day(x)};
const rd=()=>{try{return JSON.parse(localStorage.getItem('gbb_daily')||'{}')}catch(e){return{}}};
const st=()=>{const g=rd();const ready=g.last!==day();const streak=g.last===day()||g.last===yest()?(g.n||0):0;return{ready,idx:ready?streak%7:((g.n||1)-1)%7}};
const css=document.createElement('style');css.textContent=`
@font-face{font-family:BoboBubble;src:url(shop3/BoboBubble-Review2.woff?v=1) format('woff')}
#dgBtn{position:fixed;z-index:51;margin:0;padding:0;border:0;background:transparent;-webkit-tap-highlight-color:transparent;cursor:pointer;transition:transform .1s}
#dgBtn:active{transform:scale(.93)}#dgBtn img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#dgOv{position:fixed;inset:0;z-index:90;background:rgba(6,20,48,.62);opacity:0;transition:opacity .2s}#dgOv.on{opacity:1}
#dgCard{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(.9);transition:transform .22s cubic-bezier(.2,.8,.3,1.2)}#dgOv.on #dgCard{transform:translate(-50%,-50%) scale(1)}
#dgCard img,#dgCard canvas{position:absolute;pointer-events:none}
#dgClaim{position:absolute;margin:0;padding:0;border:0;background:transparent;-webkit-tap-highlight-color:transparent;cursor:pointer;transition:transform .1s}#dgClaim:active{transform:scale(.97)}`;
document.head.appendChild(css);
const sfx=k=>{try{window.BA&&(BA.play?BA.play(k,{gap:60}):BA.sfx&&BA.sfx(k))}catch(e){}};
let btn,bi;
function placeBtn(){if(!btn||!window.GBBars)return;const g=GBBars.geo(),k=g.W/1414,r=L.btn;Object.assign(btn.style,{left:r[0]*k+'px',top:(g.barTop+(r[1]-208)*k)+'px',width:r[2]*k+'px',height:r[3]*k+'px'})}
function dot(){if(!bi)return;const want=st().ready?'daily/Button_Ready.webp':'daily/Button.webp';if(!bi.src.includes(want))bi.src=want+V;btn.setAttribute('aria-label',st().ready?'Daily Gift, ready to claim':'Daily Gift')}
// painted digits + BoboBubble words on one canvas line, white with the navy outline
const gimg={};const gi=s=>{if(!gimg[s]){const i=new Image();i.src=s+V;gimg[s]=i}return gimg[s]};for(const c in GL)gi(GL[c].s);
function line(x,txt,cx,cy,size,maxW){const parts=String(txt).split(/([0-9+,]+)/).filter(Boolean);let s=size,ps;
 const meas=()=>{x.font=s+'px BoboBubble';ps=parts.map(p=>{const num=/^[0-9+,]+$/.test(p)&&[...p].every(c=>GL[c]),h=s*.8;return{p,num,h,w:num?[...p].reduce((a,c)=>a+h*GL[c].r[2]/GL[c].r[3],0)+h*.025*(p.length-1):x.measureText(p).width}});return ps.reduce((a,q)=>a+q.w,0)};
 let W=meas();if(maxW&&W>maxW){s=Math.floor(s*maxW/W);W=meas()}let xx=cx-W/2;const base=cy+s*.32;x.lineJoin='round';
 for(const q of ps){if(q.num){let gx=xx;[...q.p].forEach(c=>{const g=GL[c],w=q.h*g.r[2]/g.r[3];x.drawImage(gi(g.s),g.r[0],g.r[1],g.r[2],g.r[3],gx,base-q.h,w,q.h);gx+=w+q.h*.025})}
  else{x.textBaseline='alphabetic';x.strokeStyle='#092957';x.lineWidth=s*.16;x.strokeText(q.p,xx,base);x.fillStyle='#fffdf4';x.fillText(q.p,xx,base)}xx+=q.w}}
// V5 Option B Daily Gift (approved larger layout + approved state art): 3x2 day tiles, featured Day 7 plaque, painted live lettering.
// Same rules as before: st() / R / gbb_daily / Eco grant are untouched.
const D2='daily2/',DV='?v=1',DIM={"daily_gift_claim_button":[666,220],"daily_gift_claimed":[290,290],"daily_gift_claimed_check_candidate":[158,158],"daily_gift_day7":[580,290],"daily_gift_frame":[1086,1448],"daily_gift_icon_bone":[456,386],"daily_gift_icon_day7_prize":[587,510],"daily_gift_today":[290,290],"daily_gift_upcoming":[290,290],"white_0":[371,432],"white_1":[290,432],"white_2":[341,432],"white_3":[342,432],"white_4":[384,432],"white_5":[346,432],"white_6":[356,432],"white_7":[354,432],"white_8":[381,432],"white_9":[370,432],"white_plus":[322,432],"word_Claim":[1228,320],"word_Claimed":[1777,335],"word_Day":[847,322],"word_Today":[1406,335],"word_bones":[596,203],"word_booster":[1831,331]};
// one painted line: items are digit strings / word keys, laid out centred at (cx,cy) in frame units, digit glyph height h
function pline(cd,k,items,cx,cy,h,maxW){const parts=[];items.forEach(t=>{if(/^[0-9+]+$/.test(t))[...t].forEach(c=>parts.push(c==='+'?'white_plus':'white_'+c));else parts.push('word_'+t)});
 const hOf=p=>/^white/.test(p)?h*432/400:(p==='word_bones'?h*.98:h*1.02),wOf=p=>hOf(p)*DIM[p][0]/DIM[p][1],gap=h*.06,sp=h*.28;
 const isW=p=>/^word/.test(p);let tot=0;parts.forEach((p,n)=>{tot+=wOf(p);if(n)tot+=(isW(p)||isW(parts[n-1]))?sp:gap*-.6});let sc=maxW&&tot>maxW?maxW/tot:1;
 let x=cx-tot*sc/2;parts.forEach((p,n)=>{if(n)x+=((isW(p)||isW(parts[n-1]))?sp:gap*-.6)*sc;const w=wOf(p)*sc,hh=hOf(p)*sc;const i=new Image();i.alt='';i.src=D2+p+'.png'+DV;
  Object.assign(i.style,{left:x*k+'px',top:(cy-hh*(p==='word_bones'?.38:.5))*k+'px',width:w*k+'px',height:hh*k+'px'});cd.appendChild(i);x+=w});
 return parts.length}
let k=1;
function open(){if(document.getElementById('dgOv'))return;sfx('tap');const s0=st();
 const ov=document.createElement('div');ov.id='dgOv';const cd=document.createElement('div');cd.id='dgCard';ov.appendChild(cd);document.body.appendChild(ov);
 const se=innerHeight<720,FW=Math.min(se?350:362,innerWidth*.93,innerHeight*.86*720/960);k=FW/720;
 Object.assign(cd.style,{width:720*k+'px',height:960*k+'px',marginTop:(se?-30:0)+'px'});cd.setAttribute('aria-label','Daily Gift');
 const JM=window.GBBMotion;if(JM){Object.assign(cd.style,{left:(innerWidth-720*k)/2+'px',top:((innerHeight-960*k)/2+(se?-30:0))+'px',marginTop:'0px',transform:'none',transition:'none'});cd.classList.add('gbb-motion-card');ov.style.transition='none'}
 const im=(n,cx,cy,w,h,extra)=>{const i=new Image();i.alt='';i.src=D2+n+'.png'+DV;Object.assign(i.style,{left:(cx-w/2)*k+'px',top:(cy-h/2)*k+'px',width:w*k+'px',height:h*k+'px'},extra||{});cd.appendChild(i);return i};
 const fit=(n,bw,bh)=>{const [w,h]=DIM[n],s=Math.min(bw/w,bh/h);return [w*s,h*s]};
 im('daily_gift_frame',360,480,720,960);
 const stOf=i=>i<s0.idx||(!s0.ready&&i===s0.idx)?'done':i===s0.idx?'now':'next';
 const C=[[150,337],[360,337],[570,337],[150,541],[360,541],[570,541]];
 const icons=[];
 C.forEach(([cx,cy],i)=>{const s=stOf(i);im(s==='done'?'daily_gift_claimed':s==='now'?'daily_gift_today':'daily_gift_upcoming',cx,cy,201,201);
  const [bw,bh]=fit('daily_gift_icon_bone',122,110);icons[i]=[im('daily_gift_icon_bone',cx,cy+2,bw,bh),cx,cy+2];
  pline(cd,k,['Day',String(i+1)],cx-(s==='done'?12:0),cy-66,25,150);pline(cd,k,[String(R[i][0])],cx,cy+64,34,130);
  if(s==='done')im('daily_gift_claimed_check_candidate',cx+62,cy-67,34,34)});
 // Day 7 featured plaque: horizontal three-slice (caps kept, centre stretched)
 {const s=stOf(6),pl=document.createElement('div'),H=164,cap=Math.round(290*.42);Object.assign(pl.style,{position:'absolute',left:(360-310)*k+'px',top:(732-H/2)*k+'px',width:620*k+'px',height:H*k+'px',boxSizing:'border-box',
   borderStyle:'solid',borderWidth:`0 ${cap*H/290*k}px`,borderImage:`url(${D2}daily_gift_day7.png${DV}) 0 ${cap} fill / 0 ${cap*H/290*k}px stretch`,pointerEvents:'none'});cd.appendChild(pl);
  const [pw,ph]=fit('daily_gift_icon_day7_prize',161,133);icons[6]=[im('daily_gift_icon_day7_prize',161,732,pw,ph),161,732];
  pline(cd,k,s==='now'?['Today']:s==='done'?['Claimed']:['Day','7'],432,695,36,330);pline(cd,k,[String(R[6][0]),'bones','+','1','booster'],432,750,28,370);
  if(s==='done')im('daily_gift_claimed_check_candidate',640,690,50,50)}
 // Claim bar: three-slice; live "Claim" when today's gift is ready, "Claimed" when it has been taken (tap closes)
 {const cb=document.createElement('button');cb.id='dgClaim';cb.type='button';const W=470,H=96,cap=Math.round(220*.5);Object.assign(cb.style,{left:(360-W/2)*k+'px',top:(861-H/2)*k+'px',width:W*k+'px',height:Math.max(H*k,44)+'px',boxSizing:'border-box',
   borderStyle:'solid',borderWidth:`0 ${cap*H/220*k}px`,borderImage:`url(${D2}daily_gift_claim_button.png${DV}) 0 ${cap} fill / 0 ${cap*H/220*k}px stretch`});cd.appendChild(cb);
  pline(cd,k,[s0.ready?'Claim':'Claimed'],360,859,50,320);cb.setAttribute('aria-label',s0.ready?'Claim '+R[s0.idx][0]+' bones':'Claimed today');
  const close=()=>{ov.classList.remove('on');setTimeout(()=>ov.remove(),220)};
  // close without claiming: the approved pop-up Close X (same art as the Get Booster pop-up), top-right of the gift frame
  {const xb=document.createElement('button');xb.type='button';xb.id='dgClose';xb.setAttribute('aria-label','Close');const S=78*k,sc=S/186;
   Object.assign(xb.style,{position:'absolute',left:(662*k-S/2)+'px',top:(132*k-S/2)+'px',width:S+'px',height:S+'px',padding:0,border:0,background:'none',overflow:'hidden',cursor:'pointer',zIndex:5,pointerEvents:'auto',WebkitTapHighlightColor:'transparent'});
   const xi=new Image();xi.alt='';xi.src=D2+'close_x.png'+DV;Object.assign(xi.style,{position:'absolute',left:(-922*sc)+'px',top:(-54*sc)+'px',width:(1122*sc)+'px',height:(1402*sc)+'px',maxWidth:'none',pointerEvents:'none'});xb.appendChild(xi);
   xb.onclick=e=>{e.stopPropagation();sfx('tap');close()};cd.appendChild(xb)}
  let taken=false;cb.onclick=()=>{if(!s0.ready||taken){sfx('tap');return close()}taken=true;s0.ready=false;const g=rd();g.n=s0.idx+1;g.last=day();try{localStorage.setItem('gbb_daily',JSON.stringify(g))}catch(e){}
   window.Eco&&Eco.addBones(R[s0.idx][0]);if(R[s0.idx][1]&&window.Eco)Eco.addBoost(Math.floor(Math.random()*4),1);try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}sfx('gift_claim');dot();
   window.GBBars&&GBBars.toast('+'+R[s0.idx][0]+' Bones'+(R[s0.idx][1]?' and a free booster!':'!'));
   const JM=window.GBBMotion,ic=icons[s0.idx];if(JM&&ic){try{JM.star(ic[0]);const gl=document.createElement('div');gl.className='gbb-glint-layer';cd.appendChild(gl);JM.glints(gl,ic[1]*k,ic[2]*k,'reward')}catch(e){}setTimeout(()=>{close();window.GBBars&&GBBars.hud&&GBBars.hud()},480)}else{window.GBBars&&GBBars.hud&&GBBars.hud();close()}};
  ov.addEventListener('click',e=>{if(e.target===ov)close()})}
 if(window.GBBMotion){ov.classList.add('on');GBBMotion.dim(ov);GBBMotion.modal(cd);setTimeout(()=>{ov.style.transition='';cd.style.transition='none'},320)}else requestAnimationFrame(()=>ov.classList.add('on'))}
function init(){btn=document.createElement('button');btn.id='dgBtn';btn.type='button';bi=new Image();bi.alt='';btn.appendChild(bi);btn.onclick=open;document.body.appendChild(btn);
 dot();placeBtn();addEventListener('resize',()=>setTimeout(placeBtn,0));function midnight(){
 const d=new Date();d.setHours(24,0,0,100);
 setTimeout(()=>{dot();midnight()},Math.max(100,d-Date.now()));
 }
 midnight();document.addEventListener('visibilitychange',dot);addEventListener('storage',dot)
 if(window.GBBMotion){try{const M=GBBMotion,c2=document.createElement('style');c2.textContent='#dgBtn:active{transform:none!important}#dgBtn img{transform-origin:50% 60%}';document.head.appendChild(c2);M.bindButton(btn,bi);
  const nud=el=>{if(st().ready)M.nudge(el)};let stop=null;const fe=window.frameElement,vis=()=>!document.hidden&&!(fe&&fe.classList.contains('off')&&!fe.classList.contains('peek'));
  const run=()=>{if(vis()){if(!stop){stop=M.ambient(bi,nud,8000);setTimeout(()=>{if(vis())nud(bi)},900)}}else if(stop){stop();stop=null}};
  run();document.addEventListener('visibilitychange',run);try{if(fe)new MutationObserver(run).observe(fe,{attributes:true,attributeFilter:['class']})}catch(e){}}catch(e){}}}
window.GBDaily={init,open,dot,state:st};
})();
