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
function open(){if(document.getElementById('dgOv'))return;sfx('tap');const s0=st();
 const ov=document.createElement('div');ov.id='dgOv';const cd=document.createElement('div');cd.id='dgCard';ov.appendChild(cd);document.body.appendChild(ov);
 const W=1536,H=1090,sc=Math.min(innerWidth*.94/W,innerHeight*.8/H);Object.assign(cd.style,{width:W*sc+'px',height:H*sc+'px'});
 const im=(src,r)=>{const i=new Image();i.alt='';i.src=src+V;Object.assign(i.style,{left:r[0]*sc+'px',top:r[1]*sc+'px',width:r[2]*sc+'px',height:r[3]*sc+'px'});cd.appendChild(i);return i};
 im('daily/Popup_Base.webp',[0,0,W,H]);
 const stOf=i=>i<s0.idx||(!s0.ready&&i===s0.idx)?'done':i===s0.idx?'now':'next';
 L.tiles.forEach((t,i)=>{const s=stOf(i);im(s==='done'?'daily/Tile_Claimed.webp':s==='now'?'daily/Tile_Today.webp':i===6?'daily/Tile_Day7.webp':'daily/Tile_Upcoming.webp',t.tile_rect_xywh);
  im(i===6?'daily/Icon_Day7_Prize.webp':'daily/Icon_Bone.webp',t.reward_icon_rect_xywh)});
 const cv=document.createElement('canvas'),dpr=Math.min(3,devicePixelRatio||1);cv.width=Math.round(W*sc*dpr);cv.height=Math.round(H*sc*dpr);Object.assign(cv.style,{left:0,top:0,width:W*sc+'px',height:H*sc+'px'});cd.appendChild(cv);
 const draw=()=>{const x=cv.getContext('2d');x.setTransform(sc*dpr,0,0,sc*dpr,0,0);x.clearRect(0,0,W,H);
  L.tiles.forEach((t,i)=>{const s=stOf(i),[b,f]=R[i];line(x,'Day '+(i+1),t.day_label_center_xy[0],t.day_label_center_xy[1]+3,34,150);
   const a=s==='done'?t.claimed_amount_label_center_xy:t.amount_label_center_xy;line(x,b+(f?'+':''),a[0],a[1],39,s==='done'?130:160)});
  line(x,s0.ready?'Claim '+R[s0.idx][0]+' Bones':'Come Back Tomorrow',L.claimC[0],L.claimC[1],92,800)};
 draw();Promise.all([document.fonts?document.fonts.load('92px BoboBubble'):0,...Object.values(gimg).map(i=>i.decode().catch(()=>0))]).then(draw);
 const cb=document.createElement('button');cb.id='dgClaim';cb.type='button';cb.setAttribute('aria-label',s0.ready?'Claim '+R[s0.idx][0]+' bones':'Come back tomorrow');
 const r=L.claim;Object.assign(cb.style,{left:r[0]*sc+'px',top:r[1]*sc+'px',width:r[2]*sc+'px',height:r[3]*sc+'px'});cd.appendChild(cb);
 const close=()=>{ov.classList.remove('on');setTimeout(()=>ov.remove(),220)};
 cb.onclick=()=>{if(!s0.ready){sfx('tap');return close()}const g=rd();g.n=s0.idx+1;g.last=day();try{localStorage.setItem('gbb_daily',JSON.stringify(g))}catch(e){}
  window.Eco&&Eco.addBones(R[s0.idx][0]);if(R[s0.idx][1]&&window.Eco)Eco.addBoost(Math.floor(Math.random()*4),1);try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}sfx('win');dot();
  window.GBBars&&GBBars.hud&&GBBars.hud();window.GBBars&&GBBars.toast('+'+R[s0.idx][0]+' Bones'+(R[s0.idx][1]?' and a free booster!':'!'));close()};
 ov.addEventListener('click',e=>{if(e.target===ov)close()});requestAnimationFrame(()=>ov.classList.add('on'))}
function init(){btn=document.createElement('button');btn.id='dgBtn';btn.type='button';bi=new Image();bi.alt='';btn.appendChild(bi);btn.onclick=open;document.body.appendChild(btn);
 dot();placeBtn();addEventListener('resize',()=>setTimeout(placeBtn,0));setInterval(dot,30000);addEventListener('storage',dot)}
window.GBDaily={init,open,dot,state:st};
})();
