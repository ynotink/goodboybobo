/* Good Boy Bobo — CARD-STYLE moment screens (private Pop preview only, Antonio's test, Dec 10 2026).
   Same screens, same buttons and same actions as moments.js, but each one is a card from the Shop / Toy Box /
   Settings kit (uikit/clean.css) that pops up over the dimmed board, with the new Home-style picture in a window,
   goals and prices in badges, and a gold reward badge on wins. Loaded only when the Pop preview is on. */
(function(){
if(window.__cardMoments)return;window.__cardMoments=1;
const V='?v=1',P='a/mom2/';
const css=document.createElement('style');css.textContent=`
#gcard{position:fixed;inset:0;z-index:310;display:none;font-family:KNun,system-ui;color:#224946;-webkit-user-select:none;user-select:none;touch-action:none}
#gcard.on{display:block}
#gcard .dim{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(20,15,40,.42),rgba(10,8,25,.74));opacity:0;transition:opacity .22s}
#gcard.on .dim{opacity:1}
#gcard .wrap{position:absolute;left:50%;top:50%;width:calc(var(--u)*362);transform:translate(-50%,-50%) scale(.6);opacity:0}
#gcard.on .wrap{animation:gcIn .42s cubic-bezier(.25,1.5,.5,1) forwards}
@keyframes gcIn{0%{transform:translate(-50%,-50%) scale(.6);opacity:0}60%{transform:translate(-50%,-50%) scale(1.04);opacity:1}100%{transform:translate(-50%,-50%) scale(1);opacity:1}}
#gcard.out .wrap{animation:gcOut .16s ease-in forwards}#gcard.out .dim{opacity:0}
@keyframes gcOut{to{transform:translate(-50%,-50%) scale(.85);opacity:0}}
#gcard .cl-title{position:relative;z-index:3;margin:0 auto calc(var(--u)*-26)!important;opacity:0;transform:translateY(calc(var(--u)*-30)) scale(.8)}
#gcard.on .cl-title{animation:gcT .4s .12s cubic-bezier(.3,1.6,.5,1) forwards}
@keyframes gcT{to{opacity:1;transform:none}}
#gcard .cl-title.long{--sc:.8}#gcard.on .cl-title.long{animation-name:gcTl}@keyframes gcTl{to{opacity:1;transform:scale(.8)}}
#gcard .cl-card{padding:calc(var(--u)*36) calc(var(--u)*14) calc(var(--u)*16)!important;margin:0!important}
#gcard .sub{display:table;margin:calc(var(--u)*-4) auto calc(var(--u)*10);font-size:calc(var(--u)*17);color:#7b4726;background:#fff1d2;border-radius:99px;padding:calc(var(--u)*4) calc(var(--u)*14);box-shadow:0 calc(var(--u)*2) 0 #b57a4163}
#gcard .pic{position:relative;height:calc(var(--u)*236);border-radius:calc(var(--u)*16);overflow:hidden;background:#7fb35a;box-shadow:0 0 0 calc(var(--u)*3) #fff,0 calc(var(--u)*4) 0 calc(var(--u)*3) #d8b88c,0 calc(var(--u)*8) calc(var(--u)*14) #44200840}
#gcard .pic img{width:100%;height:100%;object-fit:cover;display:block}
#gcard .row{display:flex;gap:calc(var(--u)*8);justify-content:center;flex-wrap:wrap;margin:calc(var(--u)*14) 0 calc(var(--u)*4)}
#gcard .chip{white-space:nowrap;display:flex;align-items:center;gap:calc(var(--u)*4);background:#fffdf6;border-radius:calc(var(--u)*14);padding:calc(var(--u)*5) calc(var(--u)*10) calc(var(--u)*5) calc(var(--u)*6);
 box-shadow:inset 0 0 0 calc(var(--u)*1.5) #ffffffc8,0 calc(var(--u)*3) 0 #d6b48a,0 calc(var(--u)*5) calc(var(--u)*8) #5a30062a;font-size:calc(var(--u)*21);opacity:0;transform:scale(.5)}
#gcard.on .chip{animation:gcC .35s cubic-bezier(.3,1.7,.5,1) forwards;animation-delay:calc(.28s + var(--i,0)*.07s)}
@keyframes gcC{to{opacity:1;transform:none}}
#gcard .chip img{width:calc(var(--u)*34);height:calc(var(--u)*34);object-fit:contain}
#gcard .chip.mint{background:linear-gradient(#effcea,#ceedd0);box-shadow:inset 0 0 0 calc(var(--u)*1.5) #ffffffc8,0 calc(var(--u)*3) 0 #7fae84}
#gcard .chip.gold{background:linear-gradient(#fff3d1,#fdd596);box-shadow:inset 0 0 0 calc(var(--u)*1.5) #ffffffc8,0 calc(var(--u)*3) 0 #c9924a,0 calc(var(--u)*6) calc(var(--u)*12) #8a540a40;font-size:calc(var(--u)*32);padding:calc(var(--u)*6) calc(var(--u)*20) calc(var(--u)*6) calc(var(--u)*10)}
#gcard .chip.gold img{width:calc(var(--u)*50);height:calc(var(--u)*50)}
#gcard .chip.gold.shine{animation:gcC .45s cubic-bezier(.3,1.8,.5,1) forwards,gcG 1.6s 1s ease-in-out infinite}
@keyframes gcG{50%{box-shadow:inset 0 0 0 calc(var(--u)*1.5) #fff,0 calc(var(--u)*3) 0 #c9924a,0 0 calc(var(--u)*22) #ffd66b}}
#gcard .chip .x{font-size:.7em;opacity:.75;margin-right:-.1em}
#gcard .lbl{text-align:center;font-size:calc(var(--u)*15);color:#7b5a3a;margin-top:calc(var(--u)*12)}
#gcard .btns{display:flex;flex-direction:column;gap:calc(var(--u)*11);margin-top:calc(var(--u)*14)}
#gcard .cl-btn{font-size:calc(var(--u)*27)!important;min-height:calc(var(--u)*56)!important;border-radius:calc(var(--u)*16)!important;letter-spacing:.01em}
#gcard .cl-btn.small{font-size:calc(var(--u)*19)!important;min-height:calc(var(--u)*46)!important}
#gcard .cl-btn img{height:calc(var(--u)*26)!important}
#gcard .cl-btn.pulse{animation:gcP 1.3s ease-in-out infinite}
@keyframes gcP{50%{transform:scale(1.04)}}
#gcard .two{display:flex;gap:calc(var(--u)*10)}#gcard .two .cl-btn{flex:1}
#gcard .sep{opacity:.55;margin:0 calc(var(--u)*2)}
#gcard .medals{display:flex;justify-content:center;gap:calc(var(--u)*2);margin:calc(var(--u)*-6) 0 calc(var(--u)*8)}
#gcard .medals img{height:calc(var(--u)*62);opacity:0;transform:scale(1.8)}
#gcard.on .medals img{animation:gcM .32s cubic-bezier(.3,1.4,.5,1) forwards;animation-delay:calc(.5s + var(--i)*.33s)}
@keyframes gcM{to{opacity:1;transform:none}}
#gcard .cl-inset{margin-top:calc(var(--u)*12)}
#gcard .note{text-align:center;font-size:calc(var(--u)*12);color:#9a7a58;margin-top:calc(var(--u)*8)}
#gcard .cl-row .ic{width:calc(var(--u)*30);height:calc(var(--u)*30);object-fit:contain}
`;document.head.appendChild(css);
const root=document.createElement('div');root.id='gcard';root.className='kui';document.body.appendChild(root);
const setU=()=>{const w=Math.min(innerWidth,innerHeight*.5);root.style.setProperty('--u',(w/393)+'px')};setU();addEventListener('resize',setU);
// pictures: load all 8 small crops once so a card never waits
const PIC={};['ready','pause','lose','fail','win','lives','boost','bones'].forEach(k=>{const i=new Image();if(!(()=>{try{return /[?&]v5=/.test(location.search)||sessionStorage.getItem('gbb_v5')==='1'}catch(e){return false}})()){i.src=P+k+'.jpg'+V;i.decode&&i.decode().catch(()=>{})}else{Object.defineProperty(PIC,k,{configurable:true,get(){if(!i.src)i.src=P+k+'.jpg'+V;return i}});return}PIC[k]=i});
let ck=null,busy=false,timers=[];
const snd=n=>{try{BA.play(n,{gap:40})}catch(e){}};
const later=(ms,f)=>timers.push(setTimeout(f,ms));
function cclose(){timers.forEach(clearTimeout);timers=[];root.classList.remove('on','out');root.innerHTML='';ck=null;busy=false}
function shut(fn){if(busy)return;busy=true;snd('tap');root.classList.add('out');setTimeout(()=>{cclose();fn&&fn()},150)}
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const B='<img src="uikit/gold_bone.webp?v=1" alt="">';
function goalChips(list){return '<div class="row">'+list.map((g,i)=>'<div class="chip" style="--i:'+i+'"><img alt="" src="a/'+goalImg(g)+'.webp"><span class="x">×</span>'+(g.left??g.n)+'</div>').join('')+'</div>'}
// build a card: k = which picture, t = title, html = middle, sound = opening sound
function card(k,t,html,sub,sound){cclose();ck=k;document.documentElement.classList.remove('gmwait');
 root.innerHTML='<div class="dim"></div><div class="wrap"><div class="cl-title'+(t.length>11?' long':'')+'">'+esc(t)+'</div><div class="cl-card t-cream">'+(sub?'<div class="sub">'+esc(sub)+'</div>':'')+
  '<div class="pic"></div>'+html+'</div></div>';
 const pic=root.querySelector('.pic');pic.appendChild(PIC[k].cloneNode());
 root.querySelectorAll('.cl-btn').forEach(b=>{b.addEventListener('pointerdown',()=>b.classList.add('dn'));['pointerup','pointerleave','pointercancel'].forEach(e=>b.addEventListener(e,()=>b.classList.remove('dn')))});
 void root.offsetWidth;root.classList.add('on');if(sound)snd(sound);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
 later(1000,()=>{const p=root.querySelector('.cl-btn');p&&p.classList.add('pulse')});return root}
const on=(sel,fn)=>{const e=root.querySelector(sel);e&&e.addEventListener('click',ev=>{ev.stopPropagation();fn(e)})};

// keep the rest of the game in step: GM.kind / GM.close / gpClose know about the cards too
const G0=window.GM||{close(){},kind:null};
window.GM={close(){cclose();G0.close()},get kind(){return ck||G0.kind}};
const gpc=window.gpClose;window.gpClose=n=>{cclose();gpc&&gpc(n)};

// ---------- READY ----------
window.showIntro=function(){if(window.Eco&&Eco.hearts()<1&&!window.GBB_REVIEW_FREE)return gpNoLives();
 if(typeof S==='undefined'||!S||S.over)return;
 card('ready','READY',goalChips(S.goals.map(x=>({...x,left:x.n})))+'<div class="row"><div class="chip mint" style="--i:3">'+S.moves+' Moves</div></div>'+
  '<div class="btns"><div class="cl-btn" role="button" aria-label="Play">PLAY</div><div class="cl-btn cream small" role="button" aria-label="Back to map">Back to Map</div></div>','Level '+(S.li+1),'rambo_triple');
 const b=root.querySelectorAll('.cl-btn');
 b[0].addEventListener('click',()=>shut(()=>{window.say&&say('You got this!');window.hintArm&&hintArm()}));
 b[1].addEventListener('click',()=>shut(()=>{S.over=true;BA.nav('map.html')}))};
// ---------- PAUSED ----------
const STG=()=>{try{return Object.assign({music:70,sounds:80},JSON.parse(localStorage.getItem('gbb_settings')||'{}'))}catch(e){return{music:70,sounds:80}}};
window.g2pause=function(){if(typeof S==='undefined'||!S||S.over)return;const st=STG();
 card('pause','PAUSED','<div class="cl-inset"><div class="cl-row" data-k="music"><img class="ic" src="uikit/ic_music.webp?v=1" alt=""><span class="lb">Music</span><div class="cl-tog'+(st.music>0?' on':'')+'"></div></div>'+
  '<div class="cl-row" data-k="sounds"><img class="ic" src="uikit/ic_speaker.webp?v=1" alt=""><span class="lb">Sound</span><div class="cl-tog'+(st.sounds>0?' on':'')+'"></div></div></div>'+
  '<div class="btns"><div class="cl-btn" role="button" aria-label="Resume">RESUME</div><div class="two"><div class="cl-btn mint small" role="button" aria-label="Restart, uses one life">Restart</div><div class="cl-btn cream small" role="button" aria-label="Quit, uses one life">Quit</div></div></div><div class="note">Restarting or quitting now uses 1 life</div>',null,'tap');
 root.querySelectorAll('.cl-row').forEach(r=>r.addEventListener('click',e=>{e.stopPropagation();const key=r.dataset.k,t=r.querySelector('.cl-tog');const v=!t.classList.contains('on');
  if(!v){st['_'+key]=st[key];st[key]=0}else st[key]=st['_'+key]||(key=='music'?70:80);try{localStorage.setItem('gbb_settings',JSON.stringify(st))}catch(_){}window.BA&&BA.apply&&BA.apply();t.classList.toggle('on',v);snd('tap')}));
 const b=root.querySelectorAll('.cl-btn');
 b[0].addEventListener('click',()=>shut());
 b[1].addEventListener('click',()=>shut(()=>{window.Eco&&Eco.loseHeart();if(window.Eco&&Eco.hearts()<1)return gpNoLives();startLevel(S.li)}));
 b[2].addEventListener('click',()=>shut(()=>{window.Eco&&Eco.loseHeart();S.over=true;BA.nav('map.html')}))};
// ---------- OUT OF MOVES ----------
window.lose=function(again){S.over=true;if(!again)window.fx&&window.fx('lose');
 const PM=window.Eco?Eco.movesPrice(S.buys||0):90,MV=window.Eco&&Eco.movesGive?Eco.movesGive(S.buys||0):5;
 card('lose','OUT OF MOVES','<div class="lbl">Still needed</div>'+goalChips(S.goals.filter(x=>x.left>0))+
  '<div class="btns"><div class="cl-btn" role="button" aria-label="Get '+MV+' more moves for '+PM+' bones">+'+MV+' MOVES<span class="sep">|</span>'+B+PM+'</div><div class="cl-btn cream small" role="button" aria-label="Give up, costs one life">Give Up</div></div>',null,'tap');
 const b=root.querySelectorAll('.cl-btn');
 b[0].addEventListener('click',()=>{if(busy)return;if(window.Eco&&!Eco.spend(PM)){shut(()=>needBones(PM,()=>lose(1)));return}shut(()=>{S.buys=(S.buys||0)+1;moreMoves(MV)})});
 b[1].addEventListener('click',()=>shut(()=>{window.Eco&&Eco.loseHeart();showFail()}))};
// ---------- SO CLOSE ----------
window.showFail=function(){if(typeof S!=='undefined'&&S)S.over=true;
 card('fail','SO CLOSE','<div class="row"><div class="chip"><img src="uikit/ic_heart.webp?v=1" alt="">−1 life</div></div>'+
  '<div class="btns"><div class="cl-btn" role="button" aria-label="Try again">TRY AGAIN</div><div class="cl-btn cream small" role="button" aria-label="Back to map">Back to Map</div></div>',null,'tap');
 const b=root.querySelectorAll('.cl-btn');
 b[0].addEventListener('click',()=>shut(()=>{if(window.Eco&&Eco.hearts()<1)return gpNoLives();startLevel(S.li)}));
 b[1].addEventListener('click',()=>shut(()=>BA.nav('map.html')))};
// ---------- OUT OF LIVES ----------
window.gpNoLives=function(){if(typeof S!=='undefined'&&S)S.over=true;const PL=window.Eco?Eco.PRICE.lives:300;
 card('lives','OUT OF LIVES','<div class="row"><div class="chip mint"><img src="uikit/ic_heart.webp?v=1" alt=""><span class="tm">Next life in --:--</span></div></div>'+
  '<div class="btns"><div class="cl-btn" role="button" aria-label="Refill lives for '+PL+' bones">REFILL LIVES<span class="sep">|</span>'+B+PL+'</div><div class="cl-btn cream small" role="button" aria-label="Back to map">Back to Map</div></div>',null,'tap');
 const tm=root.querySelector('.tm');
 const tick=()=>{if(ck!=='lives'||!window.Eco)return;if(Eco.hearts()>0&&!window.GBB_MTEST){cclose();if(S)S.over=false;showIntro();return}tm.textContent='Next life in '+Eco.fmt(Eco.nextIn());later(1000,tick)};tick();
 const b=root.querySelectorAll('.cl-btn');
 b[0].addEventListener('click',()=>{if(busy)return;if(!Eco.spend(PL)){shut(()=>needBones(PL,()=>gpNoLives()));return}shut(()=>{Eco.refillHearts();if(S)S.over=false;showIntro()})});
 b[1].addEventListener('click',()=>shut(()=>BA.nav('map.html')))};
// ---------- GET A BOOSTER ----------
const BN=['Paw Tap','Free Swap','Bomb','Shuffle'],BI=['bst_paw','bst_swap','bst_bomb','bst_shuffle'];
window.gpBuy=function(bk){const P=window.Eco?Eco.PRICE.boost[bk]:50;
 card('boost','GET A BOOSTER','<div class="row"><div class="chip"><img src="uikit/'+BI[bk]+'.webp?v=1" alt="">'+BN[bk]+'</div></div><div class="lbl">You\'re out of this booster</div>'+
  '<div class="btns"><div class="cl-btn" role="button" aria-label="Buy one '+BN[bk]+' for '+P+' bones">BUY 1<span class="sep">|</span>'+B+P+'</div><div class="cl-btn cream small" role="button" aria-label="Not now">Not Now</div></div>',null,'tap');
 const b=root.querySelectorAll('.cl-btn');
 b[0].addEventListener('click',()=>{if(busy)return;if(!Eco.spend(P)){shut(()=>needBones(P,()=>gpBuy(bk)));return}
  shut(()=>{if(typeof SAVE!=='undefined'&&SAVE.boost){SAVE.boost[bk]=(SAVE.boost[bk]||0)+1;typeof save==='function'&&save()}else Eco.addBoost(bk,1);window.drawBoosters&&drawBoosters()})});
 b[1].addEventListener('click',()=>shut())};
// ---------- NOT ENOUGH BONES ----------
window.needBones=function(need,back){const have=window.Eco?Eco.bones():0;
 card('bones','NEED MORE BONES','<div class="row"><div class="chip" style="font-size:calc(var(--u)*17)">You have '+B+have.toLocaleString()+'</div><div class="chip" style="--i:1;font-size:calc(var(--u)*17)">Need '+B+Number(need).toLocaleString()+'</div></div>'+
  '<div class="btns"><div class="cl-btn" role="button" aria-label="Go to shop">GO TO SHOP</div><div class="cl-btn cream small" role="button" aria-label="Not now">Not Now</div></div>',null,'tap');
 const b=root.querySelectorAll('.cl-btn');
 b[0].addEventListener('click',()=>shut(()=>BA.nav('bovo11/shop.html')));
 b[1].addEventListener('click',()=>shut(()=>back&&back()))};
// ---------- WIN RESULTS ----------
window.g2results=function(stars,bones){try{FAST=false}catch(e){}
 const w=document.getElementById('wfs');if(w){w.querySelectorAll('.skip,.word').forEach(e=>e.remove());w.onclick=null;w.className=''}
 const m=['left','center','right'].map((r,i)=>'<img style="--i:'+i+'" alt="" src="win3/rib_'+r+(i<stars?'':'_off')+'.webp?v=4">').join('');
 card('win','WOOF','<div class="row"><div class="chip gold shine" style="--i:6">'+B+'<span class="bn">+0</span></div></div>'+
  '<div class="btns"><div class="cl-btn" role="button" aria-label="Continue">CONTINUE</div></div>','Level '+(S.li+1)+' Complete!','mega');
 root.querySelector('.cl-card').insertBefore(Object.assign(document.createElement('div'),{className:'medals',innerHTML:m}),root.querySelector('.pic'));
 for(let i=0;i<stars;i++)later(550+i*330,()=>{snd('starland'+i);try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}});
 const bn=root.querySelector('.bn');later(900,()=>{snd('buy');let n=0;const st=Math.max(1,Math.round(bones/14));const iv=setInterval(()=>{n=Math.min(bones,n+st);bn.textContent='+'+n;if(n>=bones)clearInterval(iv)},45);timers.push(iv)});
 on('.cl-btn',()=>shut(()=>window.BA&&BA.nav?BA.nav('map.html'):location.href='map.html'))};
})();
