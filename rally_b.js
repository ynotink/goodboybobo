/* Pop preview only: approved Rally Pop redesign - 01 Rally B gameplay skin + 08 Ready pop-up shell.
   Board coordinates, rules and input are untouched: only skins/HUD/tray are drawn here. */
(function(){
const KC=390/1290;
const css=document.createElement('style');css.textContent=`
@font-face{font-family:BB;src:url(a/fonts/baloo800.woff2?v=1);font-weight:800}
#g2skin,#g2top{background:transparent!important}
html,body{background:#3d8fb0!important}
#v2bg{position:fixed;inset:0;z-index:0;background-position:center bottom;background-size:cover;background-repeat:no-repeat;pointer-events:none}#v2bg::after{content:'';position:absolute;left:0;right:0;top:0;height:calc(var(--v2sat,0px) + 30px);background:linear-gradient(rgba(0,25,60,.38),rgba(0,25,60,.18) 60%,rgba(0,25,60,0))}#app{z-index:1}
#app #tiles .tile{background:#00547a!important;background-image:none!important;box-shadow:inset 0 0 0 .5px rgba(0,20,40,.25)!important}
#app #tiles .tile.a{background:#006493!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),inset 0 0 0 .5px rgba(0,20,40,.25)!important}
#app #tiles{filter:drop-shadow(0 5px 8px rgba(0,20,60,.45))!important}

#rbFrame{position:absolute;pointer-events:none;box-sizing:border-box;border-style:solid;border-color:transparent;border-image-source:url(bovo11/v2/board_frame.webp?v=1);border-image-slice:200;border-image-repeat:stretch;z-index:3}
#hud4,#g2hud>canvas:not(#rambo4v),#g2hud>img.pl,#rambo4,#rambo4v{display:none!important}
.rb{position:absolute;box-sizing:border-box;pointer-events:none}
.rb-txt{font-family:BB,system-ui;font-weight:800;color:#fff;line-height:1;text-align:center;-webkit-text-stroke:0;paint-order:stroke fill}
.rb-sb{border-radius:14px;background:linear-gradient(180deg,#2f86f0 0%,#0068e3 45%,#0145a7 100%);border:2.2px solid #ffc937;box-shadow:inset 0 0 0 1.6px #0a3a8a,inset 0 2px 0 rgba(255,255,255,.35),0 3px 0 #08316e,0 6px 8px rgba(0,25,70,.45)}
.rb-goals{border-radius:10px;background:linear-gradient(180deg,#0b4fae,#0a3f91);box-shadow:inset 0 2px 3px rgba(0,0,40,.45),inset 0 -1px 0 rgba(255,255,255,.15)}
.rb-mv{border-radius:12px;background:linear-gradient(180deg,#ffc93a 0%,#fdac18 25%,#f68508 60%,#ea5405 100%);border:2px solid #ffd66b;box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -3px 0 rgba(150,40,0,.35),0 2px 0 #a8410a,0 5px 7px rgba(80,20,0,.4)}
.rb-lv{border-radius:999px;background:linear-gradient(180deg,#2a7ce8,#0146a6);border:2px solid #ffc937;box-shadow:inset 0 0 0 1.4px #0a3a8a,inset 0 2px 0 rgba(255,255,255,.35),0 3px 4px rgba(0,25,70,.45)}
.rb-name{border-radius:10px;background:linear-gradient(180deg,#ffffff,#e4ecf6);border:1.6px solid #ffc937;box-shadow:0 2px 3px rgba(0,25,70,.35)}
.rb-tray{border-radius:18px;background:linear-gradient(180deg,#1f6fd6,#0146a6 60%,#023a8c);border:2.4px solid #ffc937;box-shadow:inset 0 0 0 1.6px #0a3a8a,inset 0 2px 0 rgba(255,255,255,.3),0 4px 0 #062d66,0 8px 10px rgba(0,25,70,.45)}
.rb-pl{transition:transform 110ms ease-out,filter 110ms}

.rb-pl>img.ic{position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);width:68%;height:68%;object-fit:contain;filter:drop-shadow(0 1.5px 1px rgba(0,0,0,.3))}
.rb-bd{position:absolute;width:29.5px;height:29.5px;background:url(bovo11/v2/btn_badge.webp?v=1) center/100% 100% no-repeat;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 1.5px 1px rgba(25,12,5,.45))}
.rb-pause{background:url(bovo11/v2/pause.webp?v=1) center/100% 100% no-repeat;filter:drop-shadow(0 2.5px 2px rgba(25,12,5,.55))}


#g2ui .bh.sel{outline:none!important}
.rb-pl.sel{transform:translateY(-3px) scale(1.05);filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 6px #ffe36a)}
/* ---- 08 Ready pop-up shell ---- */
#v2pop{position:absolute;inset:0;z-index:70;display:none}
#v2pop.on{display:block}
#v2pop .scr{position:absolute;inset:0;background:rgba(4,30,70,.55);opacity:0;transition:opacity 140ms}
#v2pop.on .scr{opacity:1}
#v2pop .shell{position:absolute;transform-origin:50% 45%;animation:v2in 220ms ease-out both}
@keyframes v2in{0%{transform:scale(.92);opacity:0}60%{transform:scale(1.02);opacity:1}100%{transform:scale(1)}}
#v2pop.out .shell{transition:opacity 130ms,transform 130ms;opacity:0;transform:scale(.96)}#v2pop.out .scr{opacity:0;transition:opacity 130ms}
.v2card{position:absolute;inset:0;border-radius:22px;background:linear-gradient(180deg,#3d93ea,#1a63c9 60%,#0f4fae);border:2.4px solid #ffd968;box-shadow:inset 0 0 0 2px #0b3f94,0 6px 0 #082f6e,0 12px 18px rgba(0,15,45,.5)}
.v2body{position:absolute;border-radius:16px;background:linear-gradient(180deg,#e8f5fe,#c7e5fa 55%,#aed7f6);box-shadow:inset 0 2px 0 #fff,inset 0 -2px 3px rgba(20,80,150,.25)}
.v2pic{position:absolute;border-radius:14px;overflow:hidden;border:2.4px solid #fff3c4;box-shadow:0 0 0 1.6px #e8a52a,0 3px 4px rgba(0,30,70,.35)}
.v2pic img{width:100%;height:100%;object-fit:cover;object-position:50% 40%;display:block}
.v2title{position:absolute;left:50%;transform:translateX(-50%) skewX(-6deg);white-space:nowrap;font:800 64px/1 BB,system-ui;font-style:italic;letter-spacing:-.5px;
 background:linear-gradient(180deg,#ffffff 0%,#fff6d8 40%,#ffd75a 72%,#f7b52c 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
 -webkit-text-stroke:0;filter:drop-shadow(0 0 0 #0b2f7a) drop-shadow(2.2px 0 0 #0b2f7a) drop-shadow(-2.2px 0 0 #0b2f7a) drop-shadow(0 2.2px 0 #0b2f7a) drop-shadow(0 -2.2px 0 #0b2f7a) drop-shadow(0 4px 0 #0b2f7a) drop-shadow(0 7px 5px rgba(0,15,45,.45))}
.v2line{position:absolute;left:0;right:0;text-align:center;font:800 26px/1 BB,system-ui;color:#0b2a6e}
.v2goals{position:absolute;background:url(bovo11/v2/goals_panel.webp?v=1) center/100% 100% no-repeat;display:flex;align-items:center;justify-content:space-evenly}
.v2goals .g{display:flex;align-items:center;gap:7px;font:800 25px/1 BB,system-ui;color:#0b2a6e}
.v2goals img{width:44px;height:44px;object-fit:contain;filter:drop-shadow(0 2px 1px rgba(0,30,70,.3))}
.v2btn{position:absolute;border-radius:999px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform 110ms ease-out;display:flex;align-items:center;justify-content:center}
.v2btn.dn{transform:scale(.96);transition-duration:70ms}
.v2btn.or{background:url(bovo11/v2/pbtn_orange.webp?v=1) center/100% 100% no-repeat;filter:drop-shadow(0 3px 2.5px rgba(25,12,5,.5))}
.v2btn.bl{background:url(bovo11/v2/pbtn_blue.webp?v=1) center/100% 100% no-repeat;filter:drop-shadow(0 3px 2.5px rgba(25,12,5,.5))}
.v2btn .lab{font:800 27px/1 BB,system-ui;color:#fff;text-shadow:0 2px 0 #0a2f75,0 0 2px #0a2f75}
.v2btn img.word{height:62%;filter:drop-shadow(0 2px 2px rgba(90,30,0,.35))}
`;document.head.appendChild(css);
const $=(cls,parent,st)=>{const d=document.createElement('div');d.className=cls;if(st)Object.assign(d.style,st);parent.appendChild(d);return d};
const px=v=>v+'px';
// ---------------- HUD + tray ----------------
const WM={"level": [931, 346], "moves": [1120, 346], "0": [266, 346], "1": [245, 346], "2": [257, 346], "3": [261, 346], "4": [292, 346], "5": [259, 346], "6": [269, 346], "7": [255, 346], "8": [271, 346], "9": [264, 346]};
function wtxt(el,str,h){el.innerHTML='';Object.assign(el.style,{display:'flex',justifyContent:'center',alignItems:'flex-end',height:h+'px'});String(str).split(' ').forEach((tok,ti)=>{if(ti){const sp=document.createElement('span');sp.style.width=(h*.22)+'px';el.appendChild(sp)}
 const parts=tok=='Level'?['level']:tok=='Moves'?['moves']:tok.split('');parts.forEach((k,i)=>{if(!WM[k])return;const im=new Image();im.src='bovo11/v2/white/'+k+'.webp?v=1';im.alt=k;im.style.height=h+'px';im.style.width=(h*WM[k][0]/WM[k][1])+'px';im.style.marginLeft=i?(-h*.07)+'px':'0';im.style.display='block';im.style.filter='drop-shadow(0 '+(h*.07)+'px 0 #0b2350) drop-shadow(0 '+(h*.1)+'px '+(h*.06)+'px rgba(25,12,5,.45))';el.appendChild(im)})})}
const NM={"level": [1464, 488], "moves": [1740, 488], "dot": [209, 488], "0": [340, 488], "1": [308, 488], "2": [336, 488], "3": [318, 488], "4": [364, 488], "5": [316, 488], "6": [349, 488], "7": [316, 488], "8": [347, 488], "9": [349, 488]};
function ntxt(el,str,h){el.innerHTML='';Object.assign(el.style,{display:'flex',justifyContent:'center',alignItems:'flex-end',height:h+'px'});String(str).split(' ').forEach((tok,ti)=>{if(ti){const sp=document.createElement('span');sp.style.width=(h*.24)+'px';el.appendChild(sp)}
 const parts=tok=='Level'?['level']:tok=='Moves'?['moves']:tok=='•'?['dot']:tok.split('');parts.forEach((k,i)=>{if(!NM[k])return;const im=new Image();im.src='bovo11/v2/navyup/'+k+'.webp?v=1';im.alt=k;im.style.height=h+'px';im.style.width=(h*NM[k][0]/NM[k][1])+'px';im.style.marginLeft=i?(-h*.03)+'px':'0';im.style.display='block';el.appendChild(im)})})}
let H={};
function build(){const h=document.getElementById('g2hud');if(!h||typeof S==='undefined'||!S||!S.goals)return setTimeout(build,80);if(h.dataset.rb)return;h.dataset.rb=1;
 const r4=document.getElementById('rambo4');
 // scoreboard (approved 01 landmarks, ref*0.806 + 28)
 const sb=new Image();sb.className='rb';sb.src='bovo11/v2/scoreboard.webp?v=4';sb.alt='';Object.assign(sb.style,{left:px(5.6),top:px(117.3),width:px(377),height:px(88.7),filter:'drop-shadow(0 2.5px 2px rgba(25,12,5,.55))'});h.appendChild(sb);
 const goals=$('rb',h,{left:px(14),top:px(141),width:px(182),height:px(53)});
 if(r4){Object.assign(r4.style,{left:px(240),top:px(20),width:px(166),height:px(149),translate:'0 0'});h.appendChild(r4)}
 const rm=new Image();rm.className='rb rb-ram';rm.src='bovo11/v2/rambo_hud.webp?v=1';rm.alt='Rambo';Object.assign(rm.style,{left:px(248),top:px(13),width:px(122),height:px(151.1),filter:'drop-shadow(0 2px 2px rgba(25,12,5,.45))'});h.appendChild(rm);
 const rp=new Image();rp.className='rb rb-rpaw';rp.src='bovo11/v2/rambo_hud_paw.webp?v=4';rp.alt='';Object.assign(rp.style,{left:px(248),top:px(13),width:px(122),height:px(151.1),zIndex:5,filter:'drop-shadow(0 2px 1.5px rgba(25,12,5,.5))'});h.appendChild(rp);

 const sbf=new Image();sbf.className='rb rb-front';sbf.src='bovo11/v2/scoreboard_front.webp?v=6';sbf.alt='';Object.assign(sbf.style,{left:px(5.6),top:px(117.3),width:px(377),height:px(88.7),zIndex:4});h.appendChild(sbf);
 const nm=new Image();nm.className='rb rb-nm';nm.src='bovo11/v2/rambo_name.webp?v=1';Object.assign(nm.style,{left:px(276),top:px(161),width:px(98),height:px(35.7),objectFit:'contain',filter:'drop-shadow(0 2px 1px rgba(0,25,70,.5))',zIndex:6});h.appendChild(nm);
 const mv=$('rb',h,{left:px(197.5),top:px(132),width:px(70),height:px(68),zIndex:5,background:'url(bovo11/v2/moves_box.webp?v=1) center/100% 100% no-repeat',filter:'drop-shadow(0 2.5px 2px rgba(25,12,5,.55))'});
 const mvN=$('rb',mv,{left:0,right:0,top:px(8)});const mvL=$('rb',mv,{left:0,right:0,top:px(41)});wtxt(mvL,'Moves',16);
 const lv=$('rb',h,{left:px(33),top:px(94),width:px(132),height:px(41.2),background:'url(bovo11/v2/level_tag.webp?v=1) center/100% 100% no-repeat',filter:'drop-shadow(0 2.5px 2px rgba(25,12,5,.55))'});
 const lvT=$('rb',lv,{left:0,right:0,top:px(9.5)});
 // tray + 4 booster plates aligned to the existing hit areas
 const tr=$('rb',h,{left:px(5),top:px(666),width:px(380),height:px(97.4),background:'url(bovo11/v2/tray.webp?v=1) center/100% 100% no-repeat',filter:'drop-shadow(0 3px 2.5px rgba(25,12,5,.55))'});
 const PL=[['#ff6b62','#ff2a22','#c21d18','#8a1210','paw'],['#ffcb6b','#ffa21e','#f07c08','#a84c06','swap'],['#d9a2ff','#a352ec','#7d2fc9','#521c8c','bomb'],['#b7f5cf','#62d690','#2fb36a','#1b7a45','shuffle']];
 const hits=[...document.querySelectorAll('#g2ui .h.bh')];
 H.pl=PL.map(([a,b,c2,ed,ic],k)=>{const r=hits[k]?hits[k].getBoundingClientRect():null;const ap=document.getElementById('app').getBoundingClientRect(),sc=ap.width/390;
  const x=r?(r.left-ap.left)/sc:12+k*104,y=r?(r.top-ap.top)/sc-(window.G2OFF||0):677,w=r?r.width/sc:87,hh=r?r.height/sc:78;
  const PW=79,PH=70.2;const p=$('rb rb-pl',h,{left:px(x+w/2-PW/2),top:px(y+hh/2-PH/2-1),width:px(PW),height:px(PH),background:'url(bovo11/v2/btn_'+['red','orange','purple','green'][k]+'.webp?v=1) center/100% 100% no-repeat'});
  const im=new Image();im.className='ic';im.src='bovo11/v2/bst_'+ic+'.webp?v=1';im.alt='';p.appendChild(im);const bd=$('rb-bd',p,{left:px(PW-28),top:px(PH-29.5)});return [p,bd]});
 const ph=document.querySelector('#g2ui .h:not(.bh)');{const ap=document.getElementById('app').getBoundingClientRect(),sc=ap.width/390,r=ph?ph.getBoundingClientRect():null;
  const x=r?(r.left-ap.left)/sc:12,y=r?(r.top-ap.top)/sc-(window.G2OFF||0):780,w=r?r.width/sc:48;$('rb rb-pause',h,{left:px(x),top:px(y),width:px(w),height:px(w)})}
 Object.assign(H,{goals,mvN,lvT});refresh()}
let sig='';
function syncRam(){const r4=document.getElementById('rambo4'),cv=document.getElementById('rambo4v');if(!r4||!cv)return;const L=parseFloat(r4.style.left),T=parseFloat(r4.style.top),W=parseFloat(r4.style.width);const size=W/(998/1280);
 if(cv.dataset.rbsz==String(size))return;cv.dataset.rbsz=size;Object.assign(cv.style,{left:(L-141/1280*size)+'px',top:(T-382/1280*size)+'px',width:size+'px',height:size+'px'});const h=document.getElementById('g2hud');if(h&&cv.parentNode!==h)h.appendChild(cv);else if(h)h.appendChild(cv);const fr=h.querySelector('img.rb-front');fr&&h.appendChild(fr);const nm=h.querySelector('img.rb-nm');nm&&h.appendChild(nm)}
function frame(){const t=document.getElementById('tiles');if(!t||!t.offsetWidth||true)return;let f=document.getElementById('rbFrame');if(!f){f=document.createElement('div');f.id='rbFrame';t.parentNode.insertBefore(f,t.nextSibling)}
 const W=t.offsetWidth,pad=W*38/2400,bw=W*200/2400;const c0=t.querySelector('.tile');const full=!c0||t.querySelectorAll('.tile').length>=Math.round(W/c0.offsetWidth)*Math.round(t.offsetHeight/c0.offsetHeight)-0;t.classList.toggle('rbShape',!full);f.style.display=full?'':'none';const k=f.dataset.k;const nk=[t.offsetLeft,t.offsetTop,W,t.offsetHeight].join();if(k===nk)return;f.dataset.k=nk;Object.assign(f.style,{left:(t.offsetLeft-pad)+'px',top:(t.offsetTop-pad)+'px',width:(W+2*pad)+'px',height:(t.offsetHeight+2*pad)+'px',borderWidth:bw+'px'})}
function refresh(){syncRam();frame();if(!H.goals||typeof S==='undefined'||!S||!S.goals)return;
 const s=S.li+'|'+S.moves+'|'+S.goals.map(g=>g.left).join(',')+'|'+(SAVE.boost||[]).join(',')+'|'+(S.booster??-1);
 if(s!==sig){sig=s;wtxt(H.lvT,'Level '+(S.li+1),22);wtxt(H.mvN,String(Math.max(0,S.moves)),S.moves>99?24:30);
  const n=S.goals.length;H.goals.innerHTML='';const gw=182/n;
  S.goals.forEach((g,i)=>{Object.assign(H.goals.style,{display:'flex',alignItems:'center',justifyContent:'space-evenly',padding:'0 '+px(4),boxSizing:'border-box'});const cell=$('',H.goals,{position:'relative',height:px(53),display:'flex',alignItems:'center',gap:px(n>2?2:4)});
   const im=new Image();im.src='a/'+goalImg(g)+'.webp';Object.assign(im.style,{width:px(n>2?30:38),height:px(n>2?30:38),objectFit:'contain',filter:'drop-shadow(0 2px 1px rgba(0,0,40,.4))'});cell.appendChild(im);
   const t=$('rb-txt',cell,{position:'relative',fontSize:px(n>2?19:23),textShadow:'0 2px 0 #062a66'});if(g.left>0){t.style.position='relative';wtxt(t,String(g.left),n>2?20:23)}else{t.textContent='✓';t.style.color='#7dff8a'}
   const ix=14+i*gw+gw/2-(n>2?28:32),iy=152-(n>2?0:3);(window.G_BOX||(window.G_BOX=[]))[i]=[ix/KC,iy/KC,(n>2?30:36)/KC,(n>2?30:36)/KC]});
  (H.pl||[]).forEach(([p,bd],k)=>{const v=(SAVE.boost||[])[k];if(bd.dataset.v!==String(v||0)){bd.dataset.v=v||0;if(v){bd.innerHTML='';const sp=document.createElement('div');bd.appendChild(sp);wtxt(sp,String(v),17)}else{bd.innerHTML='';bd.textContent='+';bd.style.color='#fff';bd.style.font='800 18px BB,system-ui'}}p.classList.toggle('sel',(S.booster??-1)===k)})}}
['drawMoves','drawGoals','drawBoosters'].forEach(f=>{const o=window[f];if(typeof o==='function')window[f]=function(){const r=o.apply(this,arguments);refresh();return r}});
setInterval(refresh,250);build();
// ---------------- 08 Ready? ----------------
const app=()=>document.getElementById('app');
let pop=null,busy=false,kind=null;
function shell(k){if(!pop){pop=document.createElement('div');pop.id='v2pop';app().appendChild(pop)}pop.className='';pop.innerHTML='<div class="scr"></div>';kind=k;busy=false;void pop.offsetWidth;pop.classList.add('on');return pop}
function close(){if(pop){pop.className='';pop.innerHTML=''}kind=null;busy=false}
function shut(fn){if(busy)return;busy=true;try{window.BA&&BA.play&&BA.play('tap',{gap:60})}catch(e){}pop.classList.add('out');setTimeout(()=>{close();fn&&fn()},130)}
function press(b){b.addEventListener('pointerdown',()=>b.classList.add('dn'));['pointerup','pointerleave','pointercancel'].forEach(e=>b.addEventListener(e,()=>b.classList.remove('dn')))}
// geometry = approved 08 reference * 0.816 (478 x 1040 -> 390 x 848)
window.showIntro=function(){if(window.Eco&&Eco.hearts()<1&&!window.GBB_REVIEW_FREE)return gpNoLives();
 if(typeof S==='undefined'||!S||S.over)return;document.documentElement.classList.remove('gmwait');
 const p=shell('ready');const out=$('shell',p,{left:px(17),top:px(214+(window.G2OFF||0)),width:px(359),height:px(506)});const sh=$('',out,{position:'absolute',inset:0,transform:'scale(.97)',transformOrigin:'50% 0'});
 
 const pic=$('',sh,{position:'absolute',left:px(11.5),top:px(15.5),width:px(335.5),height:px(211),overflow:'hidden',borderRadius:px(24)});const im=new Image();im.src='bovo11/v2/pop_ready.jpg?v=1';im.alt='';Object.assign(im.style,{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 40%',display:'block'});pic.appendChild(im);
 const cd=new Image();cd.src='bovo11/v2/card_ready.webp?v=1';cd.alt='';Object.assign(cd.style,{position:'absolute',left:0,top:0,width:px(359),height:px(506),filter:'drop-shadow(0 6px 6px rgba(0,15,45,.45))'});sh.appendChild(cd);
 const t=new Image();t.src='bovo11/v2/title_ready.webp?v=1';t.alt='Ready?';t.setAttribute('role','heading');Object.assign(t.style,{position:'absolute',left:px(76),top:px(166),width:px(248),height:px(79.2),filter:'drop-shadow(0 4px 3px rgba(0,15,45,.45))',zIndex:2});out.appendChild(t);Object.assign(t.style,{left:px(76-17),top:px(166-214)});
 const ln=$('v2line',sh,{top:px(233)});ntxt(ln,'Level '+(S.li+1)+' • '+S.moves+' Moves',22);ln.setAttribute('aria-label','Level '+(S.li+1)+', '+S.moves+' moves');
 const gl=$('v2goals',sh,{left:px(26),top:px(271),width:px(307),height:px(61.4)});
 S.goals.forEach(g=>{const d=$('g',gl);const i=new Image();i.src='a/'+goalImg(g)+'.webp';i.alt='';d.appendChild(i);const s=document.createElement('span');d.appendChild(s);ntxt(s,String(g.n),22)});
 const pl=$('v2btn or',sh,{left:px(39),top:px(345),width:px(279),height:px(73.7)});pl.setAttribute('role','button');pl.setAttribute('aria-label','Play');
 const w=new Image();w.className='word';w.src='bovo11/v2/play_word.webp?v=1';w.alt='Play';pl.appendChild(w);
 const mp=$('v2btn bl',sh,{left:px(53),top:px(430),width:px(253),height:px(49.7)});mp.setAttribute('role','button');mp.setAttribute('aria-label','Back to Map');{const w=new Image();w.src='bovo11/v2/word_backtomap.webp?v=1';w.alt='Back to Map';Object.assign(w.style,{height:px(26),width:px(148),display:'block',marginTop:px(-2)});mp.appendChild(w)}
 [pl,mp].forEach(press);
 pl.addEventListener('click',()=>shut(()=>{window.say&&say('You got this!');window.hintArm&&hintArm()}));
 mp.addEventListener('click',()=>shut(()=>{S.over=true;BA.nav('map.html')}));
 try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}};
// ---------------- approved pop-ups 09-14 + 16, built from ChatGPT-painted pieces (approved px * Q) ----------------
const Q=390/478,UI='bovo11/v2/ui/',PV='?v=1';
const CG={paused:[[22,252,433,610],[36.3,271.5,404.4,228.5]],outmoves:[[20,262,437,600],[34.4,281.7,408.2,235.3]],soclose:[[16,268,448,590],[30.8,288.2,418.4,291.8]],
 outlives:[[17,268,447,587],[31.8,288.1,417.5,298.9]],booster:[[16,270,448,585],[30.8,290.2,418.4,309.8]],needbones:[[12,262,454,586],[27,282.4,424,279.6]],pawsome:[[9,262,460,593],[24.2,282.7,429.6,285.3]]};
const TR={paused:[113,205,269,816/247],outmoves:[48,222,390,1100/226],soclose:[95,212,317,889/236],outlives:[60,220,365,1060/233],booster:[50,212,392,1085/218],needbones:[45,212,423,1279/191],pawsome:[65,207,375,1013/224]};
const q=v=>v*Q+'px';
function L(par,src,b,sh,z){const i=new Image();i.src=src;i.alt='';i.draggable=false;Object.assign(i.style,{position:'absolute',left:q(b[0]),top:q(b[1]),width:q(b[2]),display:'block',pointerEvents:'none'});if(b[3]!=null)i.style.height=q(b[3]);if(sh)i.style.filter='drop-shadow(0 '+sh[0]+'px '+sh[1]+'px rgba(10,25,60,'+sh[2]+'))';if(z)i.style.zIndex=z;par.appendChild(i);return i}
function T(par,str,set,x,base,cap,al){const e=document.createElement('div');par.appendChild(e);const m=GBBText(e,String(str),set,cap*Q,{});const a=al||'c';const l=a==='c'?x*Q-m.w/2:a==='r'?x*Q-m.w:x*Q;
 Object.assign(e.style,{position:'absolute',left:l+'px',top:(base*Q-m.asc)+'px',pointerEvents:'none'});if(set==='white')e.style.filter='drop-shadow(0 1.5px 1px rgba(60,20,0,.45))';return e}
function NB(par,src,b,sl,sw){const d=document.createElement('div');Object.assign(d.style,{position:'absolute',left:q(b[0]),top:q(b[1]),width:q(b[2]),height:q(b[3]),boxSizing:'border-box',borderStyle:'solid',borderColor:'transparent',
 borderWidth:sw.map(v=>v*Q+'px').join(' '),borderImage:'url('+src+') '+sl.join(' ')+' fill / 1 stretch',pointerEvents:'none'});par.appendChild(d);return d}
// painted button: orange (2570x679) or blue (2298x451), ends kept round, word piece centred
function BT(par,col,b,word,wh,label,fn){const or=col==='or',H=b[3];const d=document.createElement('div');d.className='v2btn';d.setAttribute('role','button');d.setAttribute('aria-label',label);
 Object.assign(d.style,{left:q(b[0]),top:q(b[1]),width:q(b[2]),height:q(H),boxSizing:'border-box',borderStyle:'solid',borderColor:'transparent',borderRadius:0,
  borderWidth:'0 '+(H*(or?330/679:220/451)*Q)+'px',borderImage:'url(bovo11/v2/pbtn_'+(or?'orange':'blue')+'.webp?v=1) 0 '+(or?330:220)+' fill / 1 stretch',filter:'drop-shadow(0 3px 2.5px rgba(25,12,5,.5))'});
 const inner=document.createElement('div');Object.assign(inner.style,{position:'absolute',left:-(H*(or?330/679:220/451)*Q)+'px',right:-(H*(or?330/679:220/451)*Q)+'px',top:0,bottom:0});d.appendChild(inner);
 if(word){const w=new Image();w.src=UI+word+'.webp'+PV;w.alt='';Object.assign(w.style,{position:'absolute',left:'50%',top:'47%',height:(H*wh*Q)+'px',transform:'translate(-50%,-50%)',display:'block',filter:'drop-shadow(0 2px 1.5px rgba(80,25,0,.35))'});inner.appendChild(w)}
 par.appendChild(d);press(d);d.addEventListener('click',fn);return {d,inner}}
// relative-to-button helpers (approved px inside button box)
function BL(btn,b0,src,b,sh){return L(btn.inner,src,[b[0]-b0[0],b[1]-b0[1],b[2],b[3]],sh)}
function BTX(btn,b0,str,set,x,base,cap,al){return T(btn.inner,str,set,x-b0[0],base-b0[1],cap,al)}
// centred content row inside a painted button: items {src,h,ar} | {txt,cap} | {div,h}; all sizes approved px
function ROW(btn,b0,items,gap,maxw){const r=document.createElement('div');Object.assign(r.style,{position:'absolute',left:'50%',top:'46%',display:'flex',alignItems:'center',gap:q(gap),whiteSpace:'nowrap',transformOrigin:'50% 50%'});
 btn.inner.appendChild(r);items.forEach(it=>{let e;if(it.src){e=new Image();e.src=UI+it.src+'.webp'+PV;e.alt='';Object.assign(e.style,{height:q(it.h),width:q(it.h*it.ar),display:'block',flex:'none',filter:'drop-shadow(0 2px 1.5px rgba(80,25,0,.35))'})}
  else if(it.div){e=document.createElement('div');Object.assign(e.style,{width:'1.5px',height:q(it.h),background:'rgba(255,240,215,.8)',borderRadius:'1px',flex:'none',margin:'0 '+q(4)})}
  else{e=document.createElement('div');e.style.position='relative';e.style.flex='none';GBBText(e,String(it.txt),'white',it.cap*Q,{});e.style.filter='drop-shadow(0 2px 1.5px rgba(80,25,0,.45))'}r.appendChild(e)});
 requestAnimationFrame(()=>{const w=r.offsetWidth,lim=(maxw||b0[2]*.8)*Q;const k=w>lim?lim/w:1;r.style.transform='translate(-50%,-50%) scale('+k+')'});r.style.transform='translate(-50%,-50%)';return r}
function vcard(k,pic){const p=shell(k);const [cb,wb]=CG[k];const out=$('shell',p,{left:0,top:(window.G2OFF||0)+'px',right:0,bottom:0,transformOrigin:(cb[0]+cb[2]/2)*Q+'px '+(cb[1]+cb[3]*.45)*Q+'px'});
 const ph=$('',out,{position:'absolute',left:q(wb[0]),top:q(wb[1]),width:q(wb[2]),height:q(wb[3]),overflow:'hidden',borderRadius:q(26)});const im=new Image();im.src='bovo11/v2/pop_'+(pic||k)+'.jpg?v=2';im.alt='';
 Object.assign(im.style,{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 55%',display:'block'});ph.appendChild(im);
 L(out,UI+'card_'+k+'.webp'+PV,cb,[6,6,.45]);const t=TR[k],tw=t[2]*1.06;const ti=L(out,UI+'t_'+k+'.webp'+PV,[t[0]-(tw-t[2])/2,t[1]-(tw-t[2])/t[3]/2,tw,tw/t[3]],[4,3,.45],3);ti.setAttribute('role','heading');
 try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}return out}
const tap=()=>{try{window.BA&&BA.play&&BA.play('tap',{gap:60})}catch(e){}};
const goMap=()=>{S.over=true;window.BA&&BA.nav?BA.nav('map.html'):location.href='map.html'};
function chips(par,b,list){const gl=$('v2goals',par,{left:q(b[0]),top:q(b[1]),width:q(b[2]),height:q(b[3])});
 list.forEach(g=>{const d=$('g',gl);const i=new Image();i.src='a/'+goalImg(g)+'.webp';i.alt='';d.appendChild(i);const s=document.createElement('span');d.appendChild(s);ntxt(s,String(g.left!=null?g.left:g.n),22)});return gl}
// ---------- PAUSED ----------
const STG=()=>{try{return Object.assign({music:70,sounds:80},JSON.parse(localStorage.getItem('gbb_settings')||'{}'))}catch(e){return{music:70,sounds:80}}};
window.g2pause=function(){if(typeof S==='undefined'||!S||S.over)return;const st=STG();const o=vcard('paused');
 [['music','Music','ic_music',[84,516,42,46],510,551],['sounds','Sound','ic_speaker',[80,587,48,42],578,619]].forEach(([key,lab,ic,ib,y,base])=>{
  NB(o,'bovo11/v2/goals_panel.webp?v=1',[62,y,355,58],[130,130,130,130],[29,29,29,29]);L(o,UI+ic+'.webp'+PV,ib,[2,1.5,.35]);T(o,lab,'navy',lab==='Music'?146:148,base+2,27,'l');
  const sw=L(o,UI+(st[key]>0?'sw_on':'sw_off')+'.webp'+PV,[302,y+6,95,48],[2,1.5,.35]);const h=$('',o,{position:'absolute',left:q(62),top:q(y),width:q(355),height:q(58),cursor:'pointer'});
  h.addEventListener('click',()=>{const v=!(st[key]>0);if(!v){st['_'+key]=st[key];st[key]=0}else st[key]=st['_'+key]||(key=='music'?70:80);try{localStorage.setItem('gbb_settings',JSON.stringify(st))}catch(_){}window.BA&&BA.apply&&BA.apply();sw.src=UI+(v?'sw_on':'sw_off')+'.webp'+PV;tap()})});
 BT(o,'or',[66,650,346,80],'w_resume',.72,'Resume',()=>shut());
 BT(o,'bl',[55,745,182,52],'w_restart',.6,'Restart, uses one life',()=>shut(()=>{window.Eco&&Eco.loseHeart();if(window.Eco&&Eco.hearts()<1)return gpNoLives();startLevel(S.li)}));
 BT(o,'bl',[249,745,174,52],'w_quit',.66,'Quit, uses one life',()=>shut(()=>{window.Eco&&Eco.loseHeart();goMap()}));
 T(o,'Restarting or quitting uses 1 life.','navy',239,825,17)};
// ---------- OUT OF MOVES ----------
window.lose=function(again){S.over=true;if(!again)window.fx&&window.fx('lose');
 const PM=window.Eco?Eco.movesPrice(S.buys||0):90,MV=window.Eco&&Eco.movesGive?Eco.movesGive(S.buys||0):5;const o=vcard('outmoves');
 T(o,'Still needed','navy',239,557,29);chips(o,[53,578,374,70],S.goals.filter(x=>x.left>0));
 const B0=[55,672,370,88];const b=BT(o,'or',B0,null,0,'Get '+MV+' more moves for '+PM+' bones',()=>{if(busy)return;if(window.Eco&&!Eco.spend(PM)){shut(()=>needBones(PM,()=>lose(1)));return}shut(()=>{S.buys=(S.buys||0)+1;moreMoves(MV)})});
 ROW(b,B0,[{src:'ic_bone',h:46,ar:484/425},{src:'w_plus5',h:42,ar:1348/329},{div:1,h:50},{txt:PM,cap:38}],10);
 BT(o,'bl',[92,773,290,57],'w_giveup',.64,'Give up, costs one life',()=>shut(()=>{window.Eco&&Eco.loseHeart();showFail()}))};
// ---------- SO CLOSE ----------
window.showFail=function(){if(typeof S!=='undefined'&&S)S.over=true;const o=vcard('soclose');
 L(o,UI+'ic_heart.webp'+PV,[122,586,86,75],[2,1.5,.35]);T(o,'-1 Life','navy',212,641,38,'l');
 BT(o,'or',[50,665,382,82],'w_tryagain',.78,'Try again',()=>shut(()=>{if(window.Eco&&Eco.hearts()<1)return gpNoLives();startLevel(S.li)}));
 BT(o,'bl',[62,762,358,58],null,0,'Back to map',()=>shut(goMap)).inner.appendChild(Object.assign(new Image(),{src:'bovo11/v2/word_backtomap.webp?v=1',alt:'',style:'position:absolute;left:50%;top:46%;height:'+q(40)+';transform:translate(-50%,-50%);display:block'}))};
// ---------- OUT OF LIVES ----------
let lvT=0;
window.gpNoLives=function(){if(typeof S!=='undefined'&&S)S.over=true;const PL=window.Eco?Eco.PRICE.lives:300;const o=vcard('outlives');
 const box=$('',o,{position:'absolute',left:0,top:0});let last='';
 const tick=()=>{if(kind!=='outlives'||!window.Eco)return;if(Eco.hearts()>0&&!window.GBB_MTEST){close();if(S)S.over=false;showIntro();return}
  const s='Next life in '+Eco.fmt(Eco.nextIn());if(s!==last){last=s;box.innerHTML='';T(box,s,'navy',240,638,32)}clearTimeout(lvT);lvT=setTimeout(tick,1000)};tick();
 const B0=[48,665,384,82];const b=BT(o,'or',B0,null,0,'Refill lives for '+PL+' bones',()=>{if(busy)return;if(!Eco.spend(PL)){shut(()=>needBones(PL,()=>gpNoLives()));return}shut(()=>{Eco.refillHearts();if(S)S.over=false;showIntro()})});
 ROW(b,B0,[{src:'ic_bone',h:44,ar:484/425},{src:'w_refill',h:35,ar:1653/333},{src:'ic_bone',h:36,ar:484/425},{txt:PL,cap:33}],7);
 BT(o,'bl',[60,762,360,58],null,0,'Back to map',()=>shut(goMap)).inner.appendChild(Object.assign(new Image(),{src:'bovo11/v2/word_backtomap.webp?v=1',alt:'',style:'position:absolute;left:50%;top:46%;height:'+q(40)+';transform:translate(-50%,-50%);display:block'}))};
// ---------- GET A BOOSTER ----------
const BN=['Paw Tap','Free Swap','Bomb','Shuffle'],BI=['bst_paw','bst_swap','bst_bomb','bst_shuffle'];
window.gpBuy=function(bk){const P=window.Eco?Eco.PRICE.boost[bk]:50;const o=vcard('booster');
 L(o,'bovo11/v2/'+BI[bk]+'.webp?v=1',[298,360,124,112],[4,3,.4]);const nm=BN[bk].split(' ');nm.forEach((w,i)=>T(o,w,'navy',360,(nm.length>1?522:540)+i*36,32));
 const B0=[48,665,385,82];const b=BT(o,'or',B0,null,0,'Buy one '+BN[bk]+' for '+P+' bones',()=>{if(busy)return;if(!Eco.spend(P)){shut(()=>needBones(P,()=>gpBuy(bk)));return}
  shut(()=>{if(typeof SAVE!=='undefined'&&SAVE.boost){SAVE.boost[bk]=(SAVE.boost[bk]||0)+1;typeof save==='function'&&save()}else Eco.addBoost(bk,1);window.drawBoosters&&drawBoosters()})});
 ROW(b,B0,[{src:'w_buy1',h:46,ar:903/403},{src:'ic_bone',h:48,ar:484/425},{txt:P,cap:38}],14);
 BT(o,'bl',[62,762,358,58],'w_notnow',.62,'Not now',()=>shut())};
// ---------- NEED MORE BONES ----------
window.needBones=function(need,back){const have=window.Eco?Eco.bones():0;const o=vcard('needbones');
 T(o,'You have '+have.toLocaleString('en-US'),'navy',250,606,29);L(o,UI+'ic_bone.webp'+PV,[103,616,60,53],[2,1.5,.35]);T(o,'Need '+Number(need).toLocaleString('en-US'),'navy',176,656,29,'l');
 BT(o,'or',[58,680,367,80],'w_gotoshop',.72,'Go to shop',()=>shut(()=>BA.nav('bovo11/shop.html')));
 BT(o,'bl',[117,772,248,56],'w_notnow',.64,'Not now',()=>shut(()=>back&&back()))};
// ---------- PAWSOME (level results) ----------
window.g2results=function(stars,bones){try{FAST=false}catch(e){}
 const w=document.getElementById('wfs');if(w){w.querySelectorAll('.skip,.word').forEach(e=>e.remove());w.onclick=null;w.className=''}
 if(window.GBB_V5X)return;
 const o=vcard('pawsome');[147,238,328].forEach((cx,i)=>{const m=L(o,UI+(i<stars?'medal_gold':'medal_grey')+'.webp'+PV,[cx-45,520,90,114],[3,2.5,.45],4);
  m.style.transform='scale(0)';m.style.transition='transform 420ms cubic-bezier(.3,1.6,.5,1)';setTimeout(()=>{m.style.transform='none';if(i<stars){try{BA.play('starland'+i)}catch(e){}try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}}},550+i*330)});
 T(o,'Level '+(S.li+1)+' Complete!','navy',238,666,32);L(o,UI+'ic_bone.webp'+PV,[113,677,60,53],[2,1.5,.35]);
 const bx=$('',o,{position:'absolute',left:0,top:0});const put=n=>{bx.innerHTML='';T(bx,'+'+n+' Bones','navy',181,716,29,'l')};put(0);
 setTimeout(()=>{try{BA.play('buy')}catch(e){}let n=0;const st=Math.max(1,Math.round(bones/14));const iv=setInterval(()=>{n=Math.min(bones,n+st);put(n);if(n>=bones)clearInterval(iv)},45)},900);
 BT(o,'or',[62,735,355,85],'w_continue',.68,'Continue',()=>shut(()=>window.BA&&BA.nav?BA.nav('map.html'):location.href='map.html'))};
// ---------- WOOF! (approved 15): painted title bursts in over the board, then the bonus runs under "Tap to skip" ----------
function woofBanner(){return new Promise(res=>{if(window.GBB_V5X)return res();let fastNow=false;try{fastNow=FAST}catch(e){}if(fastNow||matchMedia('(prefers-reduced-motion: reduce)').matches)return res();
 const a=app().getBoundingClientRect(),k=a.width/390;const ov=document.createElement('div');Object.assign(ov.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',zIndex:420,pointerEvents:'none',overflow:'hidden'});document.body.appendChild(ov);
 const P=(src,fx,fy,fw,z,ar)=>{const i=new Image();i.src=UI+src+'.webp'+PV;i.alt='';const w=a.width*fw;Object.assign(i.style,{position:'absolute',left:(a.width*fx-w/2)+'px',top:(a.height*fy-w*ar/2)+'px',width:w+'px',zIndex:z,willChange:'transform,opacity'});ov.appendChild(i);return i};
 const burst=P('fx_burst',.5,.43,.86,1,853/949);burst.style.mixBlendMode='screen';
 burst.animate([{transform:'scale(.2) rotate(-20deg)',opacity:0},{transform:'scale(1.05) rotate(0deg)',opacity:1,offset:.45},{transform:'scale(1) rotate(8deg)',opacity:.85}],{duration:900,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
 const w=P('t_woof',.5,.446,.76,3,885/2153);w.style.filter='drop-shadow(0 '+6*k+'px '+6*k+'px rgba(0,15,45,.45))';
 w.animate([{transform:'scale(0) rotate(-6deg)'},{transform:'scale(1.12) rotate(2deg)',offset:.6},{transform:'scale(.97) rotate(0)',offset:.82},{transform:'scale(1)'}],{duration:560,easing:'cubic-bezier(.3,0,.4,1)',fill:'forwards'});
 [[.2,.29,.075,0],[.84,.25,.06,120],[.87,.52,.085,200],[.15,.555,.06,260],[.63,.33,.055,340],[.38,.6,.05,420]].forEach(([fx,fy,fw,d])=>{const st=P('fx_star',fx,fy,fw,2,471/502);st.style.opacity=0;
  st.animate([{transform:'scale(0) rotate(-40deg)',opacity:1},{transform:'scale(1.2) rotate(10deg)',opacity:1,offset:.6},{transform:'scale(1) rotate(0)',opacity:1}],{duration:420,delay:180+d,easing:'cubic-bezier(.2,1.4,.5,1)',fill:'forwards'})});
 [[.27,.34,.05,80],[.74,.6,.045,260],[.58,.22,.04,380]].forEach(([fx,fy,fw,d])=>{const sp=P('fx_sparkle',fx,fy,fw,2,406/373);sp.style.opacity=0;sp.animate([{transform:'scale(0)',opacity:1},{transform:'scale(1.3)',opacity:1,offset:.5},{transform:'scale(.6)',opacity:0}],{duration:700,delay:200+d,fill:'forwards'})});
 [['rib_pink',.8,.27,.09,469/415],['rib_orange',.33,.63,.085,469/518],['rib_pink',.2,.4,.07,480/415],['rib_orange',.7,.18,.07,469/518]].forEach(([src,fx,fy,fw,ar],i)=>{const r=P(src,fx,fy,fw,2,ar);r.style.opacity=0;
  r.animate([{transform:'translateY(-'+60*k+'px) rotate(-30deg)',opacity:0},{transform:'translateY(0) rotate(0)',opacity:1,offset:.4},{transform:'translateY('+40*k+'px) rotate(25deg)',opacity:1}],{duration:1300,delay:150+i*90,easing:'ease-out',fill:'forwards'})});
 try{BA.play('rambo_bark')}catch(e){}try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}
 setTimeout(()=>{ov.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'}).onfinish=()=>ov.remove();res()},1550)})}
addEventListener('load',()=>setTimeout(()=>{window.gbbBanner=woofBanner},0));
// painted "Tap to skip" with sparkles (win_fs bonus phase)
function skipFix(){const sk=document.querySelector('#wfs .skip:not([data-v2])');if(!sk)return;sk.dataset.v2=1;sk.textContent='';
 Object.assign(sk.style,{display:'flex',justifyContent:'center',alignItems:'center',gap:'6px',textShadow:'none',bottom:'calc(env(safe-area-inset-bottom,0px) + 44px)'});
 const sp=()=>{const i=new Image();i.src=UI+'fx_sparkle.webp'+PV;i.alt='';i.style.width='22px';i.style.display='block';return i};const t=document.createElement('div');t.style.position='relative';GBBText(t,'Tap to skip','white',19,{});
 t.style.filter='drop-shadow(0 1.5px 1px rgba(0,15,45,.5))';sk.setAttribute('aria-label','Tap to skip');sk.append(...(window.GBB_V5X?[t]:[sp(),t,sp()]))
 if(window.GBB_V5X){const place=()=>{try{const tl=document.getElementById('tiles'),bs=document.querySelector('#g3 .bs');if(!tl||!bs||!sk.isConnected)return;
   // V5: never over the boosters. Centre it in the gap between the board and the booster row when it fits (Tall); otherwise
   // (SE has no free strip) show it as a small transient label just inside the board's bottom edge, after play has ended.
   sk.style.bottom='auto';sk.style.top='0px';const r0=sk.getBoundingClientRect(),k=(r0.height/(sk.offsetHeight||r0.height))||1,T=tl.getBoundingClientRect(),B=bs.getBoundingClientRect(),gap=B.top-T.bottom;
   const cy=gap>=r0.height+4?(T.bottom+B.top)/2:T.bottom-r0.height/2-6;sk.style.top=((cy-r0.height/2-r0.top)/k)+'px'}catch(e){}};place();setTimeout(place,60)}}
{let wo=null;const hook=()=>{const w=document.getElementById('wfs');if(w&&!wo){wo=new MutationObserver(skipFix);wo.observe(w,{childList:true,subtree:true});skipFix()}};new MutationObserver(hook).observe(document.body,{childList:true});hook()}
// ---------- in-play praise words: new painted lettering, big over the board like the Woof moment ----------
const PW={praise_woof:['t_woof',885/2153],praise_pawsome:['t_pawsome',224/1013],praise_good_boy:['t_goodboy',513/1961],praise_top_dog:['t_topdog',576/1960],praise_fetch:['t_fetch',709/1960]};
let lastPW=0;
function bigWord(k){const a=app();if(!a||!PW[k]||window.GBB_V5X)return;let f=false;try{f=FAST}catch(e){}if(f)return;const now=performance.now();if(now-lastPW<800)return;lastPW=now;
 try{dispatchEvent(new Event('gbbPraise'))}catch(e){}try{BA.play('popper',{gap:300,vol:.7})}catch(e){}
 const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;const t=(typeof S!=='undefined'&&S&&S.top)||300,cy=t+((typeof S!=='undefined'&&S&&S.R&&window.cs&&window.sy)?S.R*cs()*sy():360)*.4;
 const [src,ar]=PW[k];const W=k==='praise_woof'?270:k==='praise_fetch'?280:300,H=W*ar;
 const box=document.createElement('div');Object.assign(box.style,{position:'absolute',left:'195px',top:cy+'px',width:0,height:0,zIndex:45,pointerEvents:'none'});a.appendChild(box);
 const im=(s,w,h,z)=>{const i=new Image();i.src=UI+s+'.webp'+PV;i.alt='';Object.assign(i.style,{position:'absolute',left:(-w/2)+'px',top:(-h/2)+'px',width:w+'px',height:h+'px',zIndex:z});box.appendChild(i);return i};
 if(!RM){const b=im('fx_burst',W*1.05,W*1.05*853/949,1);b.style.mixBlendMode='screen';b.animate([{transform:'scale(.2)',opacity:0},{transform:'scale(1)',opacity:.85,offset:.3},{transform:'scale(1.1) rotate(10deg)',opacity:0}],{duration:900,easing:'ease-out',fill:'forwards'})}
 const w=im(src,W,H,3);w.style.filter='drop-shadow(0 5px 5px rgba(0,15,45,.45))';
 w.animate([{transform:'scale(0) rotate(-6deg)',opacity:1},{transform:'scale(1.12) rotate(2deg)',opacity:1,offset:.22},{transform:'scale(.97)',opacity:1,offset:.34},{transform:'scale(1)',opacity:1,offset:.75},{transform:'translateY(-18px) scale(1.03)',opacity:0}],{duration:RM?600:1000,easing:'ease-out',fill:'forwards'}).onfinish=()=>box.remove();
 if(!RM)[[-.42,-.5,.1],[.44,-.42,.085],[.4,.5,.095],[-.38,.46,.08]].forEach(([dx,dy,fw],j)=>{const sz=W*fw;const st=im('fx_star',sz,sz*471/502,2);st.style.left=(W*dx-sz/2)+'px';st.style.top=(H*dy*1.6-sz/2)+'px';st.style.opacity=0;
  st.animate([{transform:'scale(0) rotate(-40deg)',opacity:1},{transform:'scale(1.2) rotate(10deg)',opacity:1,offset:.4},{transform:'scale(.9)',opacity:0}],{duration:620,delay:100+j*60,easing:'ease-out',fill:'forwards'})})}
{const WMAP={'GOOD BOY!':'praise_good_boy','PAWSOME!':'praise_pawsome','BOBO-TASTIC!':'praise_top_dog','MEGA COMBO!':'praise_fetch','WOOF!':'praise_woof'},SMAP={'GOOD BOY!':'praise_good_boy','WOOF!':'praise_woof','PAWSOME!':'praise_pawsome'};
 const hook=()=>{if(window.gfx3)window.gfx3.word=bigWord;const ct=window.comboText;if(ct&&!ct.__v2){const f=function(t){const k=WMAP[String(t).toUpperCase()];if(k)return bigWord(k);return ct.apply(this,arguments)};f.__v2=1;window.comboText=f;try{comboText=f}catch(e){}}
  const sy0=window.say;if(sy0&&!sy0.__v2){const f=function(t){const k=SMAP[String(t).toUpperCase()];if(k)return bigWord(k);return sy0.apply(this,arguments)};f.__v2=1;window.say=f;try{say=f}catch(e){}}};
 hook();addEventListener('load',()=>setTimeout(hook,0))}
// ---------- notch fit: bring the whole game down (same proportions) so Rambo's ears clear the iPhone clock ----------
function fit2(){const a=app();if(!a)return;let sat=0;try{const P=parent!==window&&parent.GBB_SHELL;if(P)sat=P.sat||0}catch(e){}
 if(!sat){const pr=document.createElement('div');pr.style.cssText='position:fixed;top:0;height:env(safe-area-inset-top)';document.body.appendChild(pr);sat=pr.getBoundingClientRect().height;pr.remove()}
 document.documentElement.style.setProperty('--v2sat',sat+'px');
 if(sat<20)return;const D=2796*390/1290,W=innerWidth,Hh=innerHeight;const k0=Math.min(W/390,Hh/D),k=Math.min(k0,(Hh-sat)/(D-12));if(k>=k0-1e-4)return;
 const H=Math.max(D,Hh/k);a.style.setProperty('--k',k);a.style.height=H+'px';window.G2OFF=H-D;window.G2K=k;window.g2fit&&g2fit();window.relayout&&relayout()}
addEventListener('resize',()=>setTimeout(fit2,0));addEventListener('load',()=>setTimeout(fit2,0));setTimeout(fit2,0);setTimeout(fit2,700);
// ---------- hint bubbles (tutorial): light-blue painted tile + painted navy lettering ----------
{const st=document.createElement('style');st.textContent=`#tut .pill{border-width:20px 22px!important;border-image:url(bovo11/v2/ui/tile_lblue.webp?v=1) 130 fill/20px 22px stretch!important;padding:2px 4px}
#tut .pill .v2l{position:relative;margin:0 auto}#tut .pill .v2t{margin-top:-6px}#tut .pill .v2tap{margin-top:9px;margin-bottom:-6px;opacity:.8}`;document.head.appendChild(st);
 const line=(txt,cap,cls)=>{const e=document.createElement('div');e.className='v2l '+cls;GBBText(e,txt,'navy',cap,{});e.style.position='relative';return e};
 const wrap=(txt,cap,maxw,cls)=>{const words=txt.split(/\s+/).filter(Boolean),out=[];let cur='';const tmp=document.createElement('div');tmp.style.cssText='position:absolute;visibility:hidden';document.body.appendChild(tmp);
  for(const w of words){const t=cur?cur+' '+w:w;if(GBBText(tmp,t,'navy',cap,{}).w>maxw&&cur){out.push(cur);cur=w}else cur=t}if(cur)out.push(cur);tmp.remove();return out.map((t,i)=>{const e=line(t,cap,cls);if(i)e.style.marginTop=(cap*.42)+'px';return e})};
 let busy=false;const fix=pill=>{if(busy||!pill||pill.querySelector('.v2l'))return;const b=pill.querySelector('b'),i=pill.querySelector('i'),u=pill.querySelector('u');if(!b&&!i)return;busy=true;
  const kids=[];if(b)kids.push(...wrap(b.textContent,19,280,'v2t'));if(i){const body=wrap(i.textContent,12.5,280,'v2b');body[0].style.marginTop='9px';kids.push(...body)}if(u)kids.push(line('Tap to continue',11,'v2tap'));
  pill.innerHTML='';pill.setAttribute('aria-label',[b,i].filter(Boolean).map(x=>x.textContent).join('. '));kids.forEach(k=>pill.appendChild(k));busy=false;
  try{const r=pill.getBoundingClientRect();if(r.left<8)pill.style.left=(r.width/2+8)+'px'}catch(e){}};
 const go=()=>{const pill=document.querySelector('#tut .pill');if(!pill)return false;new MutationObserver(()=>fix(pill)).observe(pill,{childList:true});fix(pill);return true};
 if(!go()){const t=setInterval(()=>{if(go())clearInterval(t)},300);setTimeout(()=>clearInterval(t),10000)}}
// ---------- full-screen chapter background (one continuous picture behind the whole game: no strips or lines on any phone) ----------
{const bg=document.createElement('div');bg.id='v2bg';document.body.insertBefore(bg,document.body.firstChild);let last='';
 // one clean vector background per chapter (46 designs; the 4 repeats are 13+ chapters apart)
 const V3=[0,'02A','03A','04A','14B','12A','01A','14A','07A','06B','08A','04B','15B','02B','11A','14D','06C','05A','10A','01C','12C',
  '15A','03B','07B','14C','11B','09B','10C','12B','04C','03C','02C','13B','06A','08B','01B','13A','05B','07C','09A','05C',
  '13C','15C','11C','08C','10B','09C','01A','14A','15B','01C'];
 const upd=()=>{try{if(parent.GBB_APP5)return}catch(e){}let li=0;try{li=S.li||0}catch(e){}const ch=Math.min(50,Math.floor(li/10)+1);const k=V3[ch]||'02A';if(k===last)return;last=k;bg.style.backgroundImage='url(bovo11/play2/v3/'+k+'.webp?v=1)'};
 setInterval(upd,1000);
 const hook=()=>{const a=document.getElementById('g2skin');if(!a)return setTimeout(hook,60);new MutationObserver(upd).observe(a,{attributes:true,attributeFilter:['style']});upd()};hook()}
const G1=window.GM;window.GM={close(){close();G1&&G1.close()},get kind(){return kind||(G1&&G1.kind)}};
})();
