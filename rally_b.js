/* Pop preview only: approved Rally Pop redesign - 01 Rally B gameplay skin + 08 Ready pop-up shell.
   Board coordinates, rules and input are untouched: only skins/HUD/tray are drawn here. */
(function(){
const KC=390/1290;
const css=document.createElement('style');css.textContent=`
@font-face{font-family:BB;src:url(a/fonts/baloo800.woff2?v=1);font-weight:800}
#g2skin,#g2top{background:#2aa6fb url(bovo11/v2/board_bg.jpg?v=1) center bottom/cover no-repeat!important}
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
  const x=r?(r.left-ap.left)/sc:12+k*104,y=r?(r.top-ap.top)/sc:677,w=r?r.width/sc:87,hh=r?r.height/sc:78;
  const PW=79,PH=70.2;const p=$('rb rb-pl',h,{left:px(x+w/2-PW/2),top:px(y+hh/2-PH/2-1),width:px(PW),height:px(PH),background:'url(bovo11/v2/btn_'+['red','orange','purple','green'][k]+'.webp?v=1) center/100% 100% no-repeat'});
  const im=new Image();im.className='ic';im.src='bovo11/v2/bst_'+ic+'.webp?v=1';im.alt='';p.appendChild(im);const bd=$('rb-bd',p,{left:px(PW-28),top:px(PH-29.5)});return [p,bd]});
 const ph=document.querySelector('#g2ui .h:not(.bh)');{const ap=document.getElementById('app').getBoundingClientRect(),sc=ap.width/390,r=ph?ph.getBoundingClientRect():null;
  const x=r?(r.left-ap.left)/sc:12,y=r?(r.top-ap.top)/sc:780,w=r?r.width/sc:48;$('rb rb-pause',h,{left:px(x),top:px(y),width:px(w),height:px(w)})}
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
 const p=shell('ready');const out=$('shell',p,{left:px(17),top:px(214),width:px(359),height:px(506)});const sh=$('',out,{position:'absolute',inset:0,transform:'scale(.97)',transformOrigin:'50% 0'});
 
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
const G1=window.GM;window.GM={close(){close();G1&&G1.close()},get kind(){return kind||(G1&&G1.kind)}};
})();
