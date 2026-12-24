// Good Boy Bobo — V5 LOCKED CAMPAIGN, levels 1–10 (PREVIEW ONLY). Loaded only when the game page is opened with ?v5=N.
// Isolated: nothing here is written to the player's save (gbb_* writes are dropped while V5 runs).
// Level data comes straight from ChatGPT's approved V5 Batch 01 through import_v5.py (no redraw/reorder/substitution).
// Art in a/v5/ = V5 sprites/ and scenery/compositions/, converted losslessly (pixel-verified).
(function(){
'use strict';
// ---- 1. no progress writes while the pilot runs
try{const sp=Storage.prototype.setItem,rp=Storage.prototype.removeItem,ok=k=>!/^gbb/.test(k)||k==='gbb_lifeprev';
 Storage.prototype.setItem=function(k,v){if(this===window.localStorage&&!ok(k))return;return sp.call(this,k,v)};
 Storage.prototype.removeItem=function(k){if(this===window.localStorage&&!ok(k))return;return rp.call(this,k)}}catch(e){}
const TOK=['red_ball','blue_rope','green_tennis','gold_paw','purple_bone'];
const PCOLP=['#e2352f','#2d7fe0','#9ccc2e','#f2b51b','#8a55d6'];
const A='a/v5/';
const P=window.GBPILOT={v5:true,levels:[{"ch":0,"j":0,"n":1,"tier":"E","type":"tutorial","kind":"tutorial","shape":"v5","moves":12,"rows":["xxxxxxxx","x......x","x......x","x......x","x......x","x......x","x......x","xxxxxxxx"],"grid":["--------","-202110-","-220201-","-120110-","-101012-","-201102-","-120021-","--------"],"goals":[{"k":"piece","t":0,"n":9}],"spawn":[0,1,2],"objs":[],"floor":[],"regions":[],"name":"First Fetch","tag":"Learn to match","pal":1,"scenery":null,"pilot":true,"v5":true,"hint":null,"bg":"Backyard_Turquoise"},{"ch":0,"j":1,"n":2,"tier":"E","type":"tutorial","kind":"tutorial","shape":"v5","moves":14,"rows":["xx....xx","x......x","........","........","........","........","x......x","xx....xx"],"grid":["--1311--","-003011-","10310033","31133011","33030310","11001033","-010011-","--0133--"],"goals":[{"k":"piece","t":3,"n":12},{"k":"piece","t":1,"n":9}],"spawn":[0,1,3],"objs":[],"floor":[],"regions":[],"name":"Power Play","tag":"Build a power-up","pal":0,"scenery":null,"pilot":true,"v5":true,"hint":null,"bg":"Backyard_Turquoise"},{"ch":0,"j":2,"n":3,"tier":"E","type":"regular","kind":"regular","shape":"v5","moves":15,"rows":["x.......","x.......","x......x","x......x","x.CCCC..","x.CCCC..","xx.CC..x","xx.....x"],"grid":["-0010221","-2210110","-120121-","-011022-","-1----20","-0----01","--0--00-","--21021-"],"goals":[{"k":"crate","n":10}],"spawn":[0,1,2],"objs":[],"floor":[],"regions":[],"name":"Clear the Path","tag":"Crate barrier","pal":2,"scenery":null,"pilot":true,"v5":true,"hint":null,"bg":"Backyard_Turquoise"},{"ch":0,"j":3,"n":4,"tier":"E","type":"regular","kind":"regular","shape":"v5","moves":20,"rows":["xx....xx","x......x","........","........","x......x","x......x","xx....xx","xxx..xxx"],"grid":["--0300--","-021300-","30011211","22320223","-100203-","-332130-","--1202--","---12---"],"goals":[{"k":"mud","n":16}],"spawn":[0,1,2,3],"objs":[],"floor":[[0,3,1],[0,4,1],[1,2,1],[1,3,1],[1,4,1],[1,5,1],[2,1,1],[2,2,1],[2,5,1],[2,6,1],[3,2,1],[3,5,1],[4,3,1],[4,4,1],[5,3,1],[5,4,1]],"regions":[],"name":"Muddy Paw Trail","tag":"Mud trail","pal":1,"scenery":null,"pilot":true,"v5":true,"hint":null,"bg":"Backyard_Turquoise"},{"ch":0,"j":4,"n":5,"tier":"E","type":"regular","kind":"regular","shape":"v5","moves":18,"rows":["xx....xx","xx....xx","xuv..vux","xuv..vux","uu....uu","uv....vu","xx....xx","xx....xx"],"grid":["--0112--","--1211--","---22---","---01---","--2122--","--2202--","--1210--","--0021--"],"goals":[{"k":"cushion","n":16}],"spawn":[0,1,2],"objs":[],"floor":[],"regions":[],"name":"Cushion Canyon","tag":"Cushion banks","pal":2,"scenery":null,"pilot":true,"v5":true,"hint":null,"bg":"Backyard_Turquoise"},{"ch":0,"j":5,"n":6,"tier":"E","type":"regular","kind":"regular","shape":"v5","moves":17,"rows":["...xx...","...xx...","...CC...","...CC...","x.U..u.x","x.U..u.x","xC....Cx","x......x"],"grid":["201--212","101--110","212--021","102--101","-2-01-0-","-2-02-1-","--0212--","-212202-"],"goals":[{"k":"crate","n":6},{"k":"cushion","n":4}],"spawn":[0,1,2],"objs":[],"floor":[],"regions":[],"name":"Backyard Breakthrough","tag":"Break through","pal":0,"scenery":null,"pilot":true,"v5":true,"hint":null,"bg":"Backyard_Turquoise"},{"ch":0,"j":6,"n":7,"tier":"E","type":"regular","kind":"regular","shape":"v5","moves":25,"rows":["xx....xx","xu....vx","Uu....vu","....v...","....u...","uv....uU","xv....ux","xx....xx"],"grid":["--0230--","--2033--","--0023--","0232-233","1322-330","--3310--","--3011--","--0132--"],"goals":[{"k":"mud","n":16},{"k":"cushion","n":14}],"spawn":[0,1,2,3],"objs":[],"floor":[[0,3,2],[0,4,2],[1,3,2],[1,4,2],[2,3,2],[2,4,2],[3,2,2],[3,3,2],[3,5,1],[4,2,2],[4,3,2],[4,5,1],[5,3,2],[5,4,2],[6,3,1],[6,4,1]],"regions":[],"name":"Paws and Pillows","tag":"Layered terrain","pal":2,"scenery":null,"pilot":true,"v5":true,"hint":null,"bg":"Backyard_Turquoise"},{"ch":0,"j":7,"n":8,"tier":"E","type":"story","kind":"story","shape":"v5","moves":26,"rows":["x....xxx","x....xxx",".....uu.",".....u..","....u...","x....xxx","x....xxx","xx..xxxx"],"grid":["-0131---","-2033---","03121--0","12203-22","3313-102","-3113---","-0020---","--10----"],"goals":[{"k":"piece","t":3,"n":8},{"k":"cushion","n":4},{"k":"mud","n":5}],"spawn":[0,1,2,3],"objs":[],"floor":[[2,7,1],[3,6,1],[3,7,1],[4,6,1],[4,7,1]],"regions":[{"id":"gate0","cells":[[2,5],[2,6],[2,7],[3,5],[3,6],[3,7],[4,5],[4,6],[4,7]],"t":3,"n":8}],"name":"Unlock the Toy Shed","tag":"Unlock a room","pal":1,"scenery":null,"pilot":true,"v5":true,"hint":null,"bg":"Backyard_Turquoise"},{"ch":0,"j":8,"n":9,"tier":"E","type":"story","kind":"story","shape":"v5","moves":21,"rows":["xx....xx","x......x",".......x","..u.....","........","........","x......x","xx....xx"],"grid":["--1311--","-023323-","1332031-","11-00121","021--011","023--230","-011311-","--0021--"],"goals":[{"k":"obj","tok":"buried_ball","n":1},{"k":"mud","n":8}],"spawn":[0,1,2,3],"objs":[["buried_ball",4,3,2,2,2,["hidden","partial","revealed"]]],"floor":[[1,2,1],[1,5,1],[2,2,1],[2,5,1],[3,1,1],[3,5,1],[6,2,1],[6,5,1]],"regions":[],"name":"Dig Up the Treasure","tag":"Dig up a toy","pal":2,"scenery":null,"pilot":true,"v5":true,"hint":null,"bg":"Backyard_Turquoise"},{"ch":0,"j":9,"n":10,"tier":"E","type":"finale","kind":"finale","shape":"v5","moves":25,"rows":["xx....xx","x......x","........",".uv..vu.",".U....U.","xu...uux","x......x","x.....vx"],"grid":["--1011--","-312303-","22331203","3--13--0","2-3300-2","--110---","-3--303-","-3--21--"],"goals":[{"k":"piece","t":3,"n":10},{"k":"cushion","n":10},{"k":"obj","tok":"toy_chest","n":1}],"spawn":[0,1,2,3],"objs":[["toy_chest",6,2,2,2,2,["closed","opening","open"]]],"floor":[],"regions":[{"id":"gate0","cells":[[5,1],[5,2],[5,3],[5,4],[5,5],[5,6],[6,1],[6,2],[6,3],[6,4],[6,5],[6,6],[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],"t":3,"n":10}],"name":"Backyard Treasure Finale","tag":"Treasure finale","pal":0,"scenery":null,"pilot":true,"v5":true,"hint":null,"bg":"Backyard_Turquoise"}],TOK,
 // ---- before gravity: finished 2x2 objects leave, unlocked regions open (after the wave that earned them)
 async preGravity(){const S=window.S_();if(!S)return;
  if(S.rel&&S.rel.length){const L=S.rel.splice(0);if(!window.FAST_())await new Promise(r=>setTimeout(r,420));L.forEach(o=>{P.objRemove(o);o.cells.forEach(c=>{c.b=null})})}
  if(S.unlockQ&&S.unlockQ.length){const Q=S.unlockQ.splice(0);for(const R of Q){R.open=true;R.cells.forEach(c=>{c.b=c.b&&c.b.k=='lock'?c.b.under:c.b});P.regionOpen(R)}
   if(!window.FAST_())await new Promise(r=>setTimeout(r,350))}},
 // ---- drawing
 floorDraw(cell){if(!cell.fl)return;let el=cell.fl.el;const S=window.S_();
  if(cell.fl.hp<=0){if(el){el.classList.add('wipe');setTimeout(()=>el.remove(),380);cell.fl.el=null}return}
  if(!el){el=document.createElement('img');el.className='mudf';cell.fl.el=el;document.getElementById('tiles').appendChild(el);el.style.cssText+=`left:${cell.c*CS_()}px;top:${cell.r*CS_()}px;width:${CS_()}px;height:${CS_()}px`}
  el.src=A+(cell.fl.hp>=2?'pilot_mud_floor_full':'pilot_mud_floor_partial')+'.webp'},
 objDraw(o){const el=document.createElement('div');el.className='pc pobj';const cs=CS_();el.style.width=(o.w*cs)+'px';el.style.height=(o.h*cs)+'px';
  el.innerHTML=`<img src="${A+o.tok+'_'+o.states[o.stage]}.webp">`;o.el=el;document.getElementById('pcs').appendChild(el);el.style.transform=`translate(${o.c*cs}px,${o.r*cs}px)`},
 objStage(o){if(!o.el)return;o.el.querySelector('img').src=A+o.tok+'_'+o.states[o.stage]+'.webp';if(!window.FAST_()){o.el.classList.remove('hit');void o.el.offsetWidth;o.el.classList.add('hit')}},
 objRemove(o){const el=o.el;if(!el)return;o.el=null;if(window.FAST_()){el.remove();return}el.classList.add('gone');setTimeout(()=>el.remove(),360)},
 regionDraw(R){const cs=CS_(),box=document.createElement('div');box.className='plock';const rs=R.cells.map(c=>c.r),cl=R.cells.map(c=>c.c);
  const r0=Math.min(...rs),c0=Math.min(...cl),m=Math.ceil(cs*.05);
  const cols=Math.max(...cl)-c0+1;box.style.cssText=`left:${c0*cs-m}px;top:${r0*cs-m}px;width:${cols*cs+2*m}px;height:${(Math.max(...rs)-r0+1)*cs+2*m}px`;
  const cv=document.createElement('canvas');box.appendChild(cv);drawGlass(cv,R.cells.map(c=>[c.r,c.c]),cs,m);
  const bw=1.42*cs,bh=.61*cs,pk=.49*cs,cx=m+cols*cs/2;
  box.insertAdjacentHTML('beforeend',`<div class="pl-goal" style="width:${bw}px;height:${bh}px;left:${cx}px;top:${m+.28*cs-bh/2}px"><img class="cap" src="${A}pilot_gate_count_badge.webp"><img class="ic" src="${A+TOK[R.t]}.webp" style="width:${bh*.78}px;height:${bh*.78}px"><span class="num" style="width:${bw*.42}px;height:${bh*.62}px"></span></div><img class="pl-lock" src="${A}padlock_locked.webp" style="width:${pk}px;height:${pk}px;left:${cx}px;top:${m-.15*cs-pk/2}px">`);
  R.el=box;document.getElementById('pcs').appendChild(box);P.regionCount(R)},
 regionCount(R){if(!R.el)return;const n=R.el.querySelector('.num');if(!n)return;const w=parseFloat(n.style.width),h=parseFloat(n.style.height);
  if(!(window.G3&&G3.pr&&G3.pr(n,String(R.left),'white',w,h,1)))n.textContent=R.left},
 regionOpen(R){const el=R.el;if(!el)return;R.el=null;if(window.FAST_()){el.remove();return}const lk=el.querySelector('.pl-lock');if(lk)lk.src=A+'padlock_unlocked.webp';
  setTimeout(()=>{el.classList.add('open');setTimeout(()=>el.remove(),220)},160)},
 pieceSrc(p){if(p.carrot||p.t<0&&!(p.sp=='row'||p.sp=='col'))return null;const t=p.sp?p.dc:p.t;if(t==null||t<0||t>4)return null;
  return A+TOK[t]+(p.sp=='row'?'_row_blast':p.sp=='col'?'_column_blast':'')+'.webp'},
 goalSrc(g){if(g.k=='piece')return'v5/'+TOK[g.t];if(g.k=='cushion')return'v5/pilot_cushion_full';if(g.k=='mud')return'v5/pilot_mud_floor_full';if(g.k=='crate')return'v5/crate_intact';
  if(g.k=='obj')return'v5/'+(g.tok=='buried_ball'?'buried_ball_revealed':'toy_chest_open');return null},
 PCOL:PCOLP,
 // gate counting rides on the real goal events (wraps whichever goalHit the skin installed, so it counts exactly once)
 wrapGoalHit(){const gh=window.goalHit;if(!gh||gh.__pilot)return;const w=function(k,t,cell){const S=window.S_();
  if(k=='piece'&&S&&S.regions)S.regions.forEach(R=>{if(!R.open&&R.t==t&&R.left>0){R.left--;P.regionCount(R);if(R.left==0)S.unlockQ.push(R)}});
  return gh.apply(this,arguments)};w.__pilot=1;window.goalHit=w;try{goalHit=w}catch(e){}}
};
// small accessors (the engine's own variables live in the page's script scope)
window.S_=()=>{try{return S}catch(e){return null}};window.FAST_=()=>{try{return FAST}catch(e){return true}};window.CS_=()=>{try{return CS}catch(e){return 64}};
const css=document.createElement('style');css.textContent=`
.mudf{position:absolute;object-fit:contain;pointer-events:none;transition:opacity .35s,transform .35s}
.mudf.wipe{opacity:0;transform:scale(1.15)}
.pc.pobj{display:flex;align-items:center;justify-content:center;z-index:2}.pc.pobj img{width:100%;height:100%;object-fit:contain}
.pc.pobj.hit{animation:pobjhit .32s}@keyframes pobjhit{40%{scale:1.07}}
.pc.pobj.gone{transition:opacity .35s,scale .35s;opacity:0;scale:1.18}
.plock{position:absolute;z-index:5;box-sizing:border-box;border:0;background:none;display:flex;align-items:center;justify-content:center;pointer-events:none;transition:opacity .55s}
.plock{transition:opacity .18s}.plock.open{opacity:0}.pl-lock{position:absolute;transform:translateX(-50%);z-index:3;pointer-events:none}.plock.open .pl-goal{transform:translateX(-50%) scale(1.2)}
.pl-badge{position:relative;transition:transform .5s}.pl-badge>img.hatch{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))}
.pl-goal{position:absolute;transform:translateX(-50%);transition:transform .5s;z-index:2}
.pl-goal .cap{position:absolute;left:0;top:50%;width:100%;aspect-ratio:1;transform:translateY(-50%);object-fit:contain}
.pl-goal .ic{position:absolute;left:9%;top:50%;transform:translateY(-50%);object-fit:contain}
.pl-goal .num{position:absolute;right:16%;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;font:900 16px/1 system-ui;color:#fff}
#pilotbar{position:fixed;left:6px;bottom:calc(env(safe-area-inset-bottom,0px) + 6px);z-index:660;display:flex;gap:6px}
#pilotbar button{font:800 10px system-ui;color:#fff;background:rgba(9,41,87,.88);border:0;padding:6px 8px;border-radius:999px}
#pilotsel{position:fixed;inset:0;z-index:700;background:rgba(5,20,45,.82);display:flex;align-items:center;justify-content:center}
#pilotsel .box{background:#fff;border-radius:18px;padding:14px;width:min(92vw,360px);font:600 14px system-ui;color:#092957}
#pilotsel h3{margin:2px 0 8px;font:900 17px system-ui}#pilotsel p{margin:0 0 10px;font-size:12px;opacity:.75}
#pilotsel button.lv{display:flex;width:100%;align-items:center;gap:10px;margin:4px 0;padding:9px 10px;border:0;border-radius:12px;background:#eef5ff;color:#092957;font:700 14px system-ui;text-align:left}
#pilotsel button.lv i{font-style:normal;font-size:11px;opacity:.7;margin-left:auto}#pilotsel button.x{margin-top:8px;width:100%;padding:9px;border:0;border-radius:12px;background:#092957;color:#fff;font:800 13px system-ui}`;
document.head.appendChild(css);

// ---- V5 board: approved palettes (palettes.json: 0 periwinkle, 1 blue, 2 lavender) on the field and active squares only,
// flat squares (no shadow/bevel), and the level's 1024x1024 scenery drawn ONCE at board origin/scale, clipped to inactive cells.
const VPAL=[{field:'#6475A2',a:'#7589B8',b:'#7B8FBC',edge:'#92A3CB'},{field:'#527DA4',a:'#7099BE',b:'#76A0C5',edge:'#91B8D7'},{field:'#796B9A',a:'#8B80AE',b:'#9287B5',edge:'#A89CCA'}];
function applyV5(){const S=window.S_(),b=document.getElementById('board'),t=document.getElementById('tiles');if(!S||!S.lv||!b||!t)return false;
 const p=VPAL[S.lv.pal]||VPAL[0],r=document.documentElement.style;r.setProperty('--v5f',p.field);r.setProperty('--v5a',p.a);r.setProperty('--v5b',p.b);r.setProperty('--v5e',p.edge);r.setProperty('--v5w',Math.max(1,CS_()*.035).toFixed(2)+'px');
 const cs=CS_(),W=8*cs,H=S.R*cs;
 let pn=document.getElementById('pbpanel');if(!pn){pn=document.createElement('div');pn.id='pbpanel';b.insertBefore(pn,b.firstChild)}
 const br=b.getBoundingClientRect(),k=br.width/(b.offsetWidth||1)||1,side=br.left/k,right=(innerWidth-br.right)/k;
 pn.style.cssText=`left:${-side}px;width:${W+side+right}px;top:${-side}px;height:${H+2*side}px`;
 let sc=document.getElementById('v5scn');
 if(S.lv.scenery){if(!sc){sc=document.createElement('img');sc.id='v5scn';sc.alt='';t.insertBefore(sc,t.firstChild)}
  let d='';for(let rr=0;rr<S.R;rr++)for(let cc=0;cc<8;cc++)if(!S.cells[rr][cc])d+=`M${cc*cs} ${rr*cs}h${cs}v${cs}h${-cs}Z`;
  sc.style.cssText=`position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;clip-path:path('${d}');-webkit-clip-path:path('${d}')`;
  sc.src=A+'scenery/'+S.lv.scenery+'.webp'}else if(sc)sc.remove();
 return true}
P.applyV5=applyV5;
// preview-only debug controls (V5 bar, "Test win", "Pop preview" label) move to the free top corners on compact screens so they never cover boosters
function debugCorners(){if(!isCompact())return;const bar=document.getElementById('pilotbar');if(bar&&!bar.dataset.c){bar.dataset.c=1;bar.style.cssText+=';top:calc(env(safe-area-inset-top,0px) + 4px);bottom:auto;left:4px;gap:3px';bar.querySelectorAll('button').forEach(b=>b.style.cssText+=';font-size:9px;padding:3px 6px')}
 [...document.body.children].forEach(e=>{if(e.dataset.c)return;const t=(e.textContent||'').trim();if(t==='Test win'){e.dataset.c=1;e.style.cssText+=';top:calc(env(safe-area-inset-top,0px) + 4px);bottom:auto;right:4px;font-size:9px;padding:3px 7px'}
  else if(t==='Pop preview'){e.dataset.c=1;e.style.cssText+=';top:calc(env(safe-area-inset-top,0px) + 24px);bottom:auto;left:auto;right:4px;font-size:8px;padding:2px 6px'}})}
setInterval(debugCorners,500);

// ---- Adaptive booster layers (Dec 24): neutral base (rotated about its own centre: Paw Tap/Bomb -5deg, Free Swap/Shuffle +3deg)
// + the booster's own symbol, both full 1200px canvases in the SAME crop/scale as the old baked sticker. Button box, hitbox and live count unchanged.
const BOOST=[['pawTap','paw_tap',-5,[50,40,1100,1120]],['freeSwap','free_swap',3,[56,40,1088,1120]],['bomb','bomb',-5,[49,40,1102,1120]],['shuffle','shuffle',3,[57,40,1085,1120]]];
function layer(src,r,w,h,rot){const [a,b,sw,sh]=r,d=document.createElement('div');d.className='sp v5bl';d.style.cssText=`left:0;top:0;width:${w}px;height:${h}px`;
 const m=new Image();m.alt='';m.draggable=false;m.src=src;const iw=1200*w/sw,ih=1200*h/sh,l=-a*w/sw,t=-b*h/sh;
 m.style.cssText=`position:absolute;width:${iw}px;height:${ih}px;left:${l}px;top:${t}px`+(rot?`;transform:rotate(${rot}deg);transform-origin:${600*w/sw}px ${600*h/sh}px`:'');d.appendChild(m);return d}
function installBoosters(){const L=[...document.querySelectorAll('#g3 .bs, #v5bg .bs')];if(L.length!==4)return false;
 L.forEach((d,k)=>{if(d.dataset.v5b)return;const old=[...d.children].find(e=>e.classList.contains('sp'));if(!old)return;const w=parseFloat(d.style.width),h=parseFloat(d.style.height),[id,sym,rot,r]=BOOST[k];
  const base=layer(A+'booster_base_adaptive.webp',r,w,h,rot),sy=layer(A+'booster_symbol_'+sym+'.webp',r,w,h,0);d.replaceChild(base,old);d.insertBefore(sy,base.nextSibling);
  // count badge: upright (0deg), above the symbol, below the live count; live count centred at (960,907) of the 1200 canvas
  const bd=layer(A+'booster_count_badge.webp',r,w,h,0);d.insertBefore(bd,sy.nextSibling);
  const n=d._n||d.querySelector('.nr');if(n){const nw0=parseFloat(n.style.width),nw=nw0*.78,nh=parseFloat(n.style.height),cx=(960-r[0])*w/r[2],cy=(907-r[1])*h/r[3];n.style.width=nw+'px';n.style.left=(cx-nw/2)+'px';n.style.top=(cy-nh/2)+'px';n.dataset.k='';d.appendChild(n)}
  d.dataset.v5b=1});return true}
setInterval(installBoosters,300);

// ---- Refined HUD (Dec 24 HUD finish addendum) + approved compact layout. V5 preview only; tall layout positions unchanged.
// All rects below are in the header's 852-wide design space (same space as game3's LAY), converted with KA=390/852.
const KA=390/852,RAk=r=>r.map(v=>v*KA);
const MPANEL={box:[626,330,214,208],img:[1303,1207]};
function panelRect(){const [x,y,w,h]=MPANEL.box,a=MPANEL.img[0]/MPANEL.img[1];let pw=w,ph=w/a;if(ph>h){ph=h;pw=h*a}return [x+(w-pw)/2,y+(h-ph)/2,pw,ph]}
function hudParts(){const g3=document.getElementById('g3');if(!g3)return null;const kids=[...g3.children];
 const atlas=kids.filter(e=>e.classList.contains('sp')&&e.querySelector('img[src*="Counter_Panels_Atlas"]'));
 const word=kids.find(e=>e.classList.contains('sp')&&e.querySelector('img[src*="word_MOVES"]'));
 return {g3,kids,goalsPanel:atlas.find(e=>parseFloat(e.style.left)<150),movesPanel:atlas.find(e=>parseFloat(e.style.left)>=150)||document.getElementById('v5mp'),word:word||document.getElementById('v5mw'),mv:g3.querySelector('.pmv'),gl:kids.find(e=>e.tagName==='DIV'&&!e.className&&e.querySelector&&e!==kids[0]&&e.style.inset==='0px'&&e.dataset.v5!=='rb')}}
let mvRendering=false;
function renderMoves(mv){if(!mv||!window.G3)return;const t=mv.getAttribute('aria-label');if(t==null)return;const fam=mv.classList.contains('low')?'yellow':'white',key=t+fam+mv.style.width+mv.style.height;
 if(mv.dataset.v5r===key&&mv.firstChild&&mv.firstChild.dataset&&mv.firstChild.dataset.v5==='1')return;
 G3.pr(mv,t,fam,parseFloat(mv.style.width),parseFloat(mv.style.height));if(mv.firstChild&&mv.firstChild.dataset)mv.firstChild.dataset.v5='1';mv.dataset.v5r=key}
function installHud(){const H=hudParts();if(!H||!H.movesPanel||!H.mv||!H.word)return false;if(H.g3.dataset.v5hud)return true;H.g3.dataset.v5hud=1;
 // 1) bolt-free MOVES panel, aspect-fit inside the old panel box (same anchor/visual size)
 const [px,py,pw,ph]=panelRect(),R=RAk([px,py,pw,ph]);
 H.movesPanel.id='v5mp';H.movesPanel.style.cssText=`left:${R[0]}px;top:${R[1]}px;width:${R[2]}px;height:${R[3]}px`;
 H.movesPanel.innerHTML=`<img alt="" draggable="false" src="${A}moves_panel_bolt_free.webp" style="position:absolute;left:0;top:0;width:100%;height:100%">`;
 // live count: centre x 50%, centre y 37%, max 70% x 46%
 const cw=pw*.70,chh=ph*.46,C=RAk([px+pw/2-cw/2,py+ph*.37-chh/2,cw,chh]);Object.assign(H.mv.style,{left:C[0]+'px',top:C[1]+'px',width:C[2]+'px',height:C[3]+'px'});
 new MutationObserver(()=>renderMoves(H.mv)).observe(H.mv,{childList:true});renderMoves(H.mv);
 // MOVES label: centre y 77%, max 64% x 19%, word aspect kept
 const wa=619/177;let ww=pw*.64,wh=ww/wa;if(wh>ph*.19){wh=ph*.19;ww=wh*wa}const Wr=RAk([px+pw/2-ww/2,py+ph*.77-wh/2,ww,wh]);
 H.word.id='v5mw';H.word.style.cssText=`left:${Wr[0]}px;top:${Wr[1]}px;width:${Wr[2]}px;height:${Wr[3]}px`;
 const wi=H.word.querySelector('img');if(wi)wi.style.cssText=`position:absolute;width:${647*Wr[2]/619}px;height:${206*Wr[3]/177}px;left:${-14*Wr[2]/619}px;top:${-15*Wr[3]/177}px`;
 // 2) goals: icon column 28%, count column 70%, rows 20/50/80 (3), 35/65 (2), 50 (1); count group max 44% width
 const gl=[...H.g3.children].find(e=>e.tagName==='DIV'&&!e.className&&e.querySelector('.nr, .ok, img[src^="a/"]')&&!e.querySelector('img[src*="Rambo_"]'));
 if(gl){window.__v5gl=gl;new MutationObserver(()=>layoutGoals(gl)).observe(gl,{childList:true});layoutGoals(gl)}
 return true}
let glBusy=false;
function layoutGoals(gl){if(glBusy)return;glBusy=true;try{const W=[...gl.children],n=W.length;if(!n)return;const P=[20,341,205,252],rows=n>=3?[.2,.5,.8]:n==2?[.35,.65]:[.5],big=n<=2?1.1:1;
 W.forEach((w,i)=>{const cy=P[1]+P[3]*rows[i],ic=w.querySelector('img'),c=w.querySelector('.nr'),ok=w.querySelector('.ok');
  const iw=72*big,ih=68*big,I=RAk([P[0]+P[2]*.28-iw/2,cy-ih/2,iw,ih]);if(ic)Object.assign(ic.style,{left:I[0]+'px',top:I[1]+'px',width:I[2]+'px',height:I[3]+'px'});
  const cw=P[2]*.44,ch=60*big,Cc=RAk([P[0]+P[2]*.70-cw/2,cy-ch/2,cw,ch]);
  if(c){Object.assign(c.style,{left:Cc[0]+'px',top:Cc[1]+'px',width:Cc[2]+'px',height:Cc[3]+'px'});const t=c.getAttribute('aria-label');if(t!=null&&window.G3)G3.pr(c,t,'white',Cc[2],Cc[3])}
  if(ok){ok.style.left=(Cc[0]+Cc[2]/2-12)+'px';ok.style.top=(Cc[1]+Cc[3]/2-12)+'px'}
  w.style.transformOrigin=`${Cc[0]}px ${Cc[1]+Cc[3]/2}px`})}finally{glBusy=false}}
setInterval(installHud,300);

// ---- compact portrait layout (e.g. iPhone SE 375x667). Tall phones untouched. Screen-space targets from ChatGPT:
// header 78% width centred, 4pt below safe top; header->board 8pt; board 88.8% width (min 83.2%); board->boosters >=8pt; boosters 64pt tall, bottom 6pt above safe bottom.
function safe(){let p=document.getElementById('v5safe');if(!p){p=document.createElement('div');p.id='v5safe';p.style.cssText='position:fixed;left:0;top:0;width:0;height:0;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom) 0;visibility:hidden;pointer-events:none';document.body.appendChild(p)}
 const c=getComputedStyle(p);return [parseFloat(c.paddingTop)||0,parseFloat(c.paddingBottom)||0]}
const isCompact=()=>innerHeight/innerWidth<2.0;
let cmpKey='';
function compact(){const S=window.S_(),app=document.getElementById('app'),g3=document.getElementById('g3'),board=document.getElementById('board'),arch=document.getElementById('v5arch');
 if(!S||!app||!g3||!board||!arch||!S.cells)return;const on=isCompact();
 let hg=document.getElementById('v5hg'),bg=document.getElementById('v5bg');
 if(!on){return}
 const k=app.getBoundingClientRect().width/app.offsetWidth||1,ar=app.getBoundingClientRect(),[st,sb]=safe(),W=innerWidth,Hs=innerHeight;
 // group header pieces (Rambo, panels, counts, pause, the arch) and boosters into two containers, once
 if(!hg){hg=document.createElement('div');hg.id='v5hg';hg.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:0 0;pointer-events:none';
  bg=document.createElement('div');bg.id='v5bg';bg.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:0 0;pointer-events:none';
  const bt=board.getBoundingClientRect().top,kids=[...g3.children];
  kids.forEach(e=>{if(e.classList.contains('bs'))bg.appendChild(e);else if(e.classList.contains('tag')||e===document.getElementById('pilotbar'))return;else{const r=e.getBoundingClientRect();if(r.height===0||r.top<bt)hg.appendChild(e)}});
  hg.insertBefore(arch,hg.firstChild);g3.appendChild(hg);g3.appendChild(bg);
  hg.querySelectorAll('.tap,.pz').forEach(e=>e.style.pointerEvents='auto');bg.querySelectorAll('.tap,.bs').forEach(e=>e.style.pointerEvents='auto')}
 // reset to measure untransformed rects
 hg.style.transform='none';bg.style.transform='none';
 const A0=arch.getBoundingClientRect();const bs=[...bg.children].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);
 const B0={l:Math.min(...bs.map(r=>r.left)),t:Math.min(...bs.map(r=>r.top)),r:Math.max(...bs.map(r=>r.right)),b:Math.max(...bs.map(r=>r.bottom))};
 // targets (points)
 const boostH=64,boostBot=Hs-sb-6,boostTop=boostBot-boostH;let hw=W*.78,hh=hw*1145/1374,ht=st+4,bw=W*.888;
 const fitBoard=()=>boostTop-8-(ht+hh+8);
 if(fitBoard()<bw-0.01)bw=Math.max(W*.832,Math.min(bw,fitBoard()));
 while(fitBoard()<bw-0.01&&hw>W*.5){hw-=1;hh=hw*1145/1374}
 const key=[W,Hs,st,sb,S.li,S.R].join('|');
 // header group: arch rect -> target
 const sH=hw/A0.width,tx=(W-hw)/2,ty=ht;hg.style.transform=`translate(${(tx-A0.left*sH-(ar.left)*(1-sH))/k}px,${(ty-A0.top*sH-(ar.top)*(1-sH))/k}px) scale(${sH})`;
 // boosters: uniform scale to 64pt tall, centred, bottom 6pt above safe bottom
 const sB=boostH/(B0.b-B0.t),bcx=(B0.l+B0.r)/2,ntx=W/2-(bcx-ar.left)*sB-ar.left,nty=boostTop-(B0.t-ar.top)*sB-ar.top;bg.style.transform=`translate(${ntx/k}px,${nty/k}px) scale(${sB})`;
 // board: equal square cells; the 8 columns fill bw, centred; top = header bottom + 8
 const s8=bw/8/(CS_()*k),bl=(W-bw)/2,btop=ht+hh+8;
 const L=(bl-ar.left)/k,T=(btop-ar.top)/k;board.style.left=L+'px';board.style.top=T+'px';board.style.transform=`scale(${s8})`;board.style.transformOrigin='0 0';S.left=L;S.top=T;
 if(key!==cmpKey){cmpKey=key;try{P.drawBoard&&(brdKey='',P.drawBoard())}catch(e){}}
 window.__v5cmp={W,Hs,safe:[st,sb],header:[tx,ty,hw,hh],board:[bl,btop,bw,bw*S.R/8],cell:bw/8,boost:[boostTop,boostH]}}
P.compact=compact;
setInterval(()=>{try{compact()}catch(e){}},250);
addEventListener('load',()=>{const rl=window.relayout;if(typeof rl==='function'&&!rl.__v5)window.relayout=Object.assign(function(){const r=rl.apply(this,arguments);try{if(isCompact())compact()}catch(e){}return r},{__v5:1})});

// ---- GBB_APPROVED_JEWEL_PERIWINKLE_V1 (Arch & Board Finish Patch, Dec 24): one shared board material for every V5 level.
// contours()/roundedPath() are ported verbatim from ChatGPT's board_renderer_reference.js; values from board_skin.json.
  function contours(mask) {
    const has=(r,c)=>r>=0&&c>=0&&r<mask.length&&c<mask[r].length&&mask[r][c]!== "#";
    const edges=[],from=new Map();
    const key=(x,y)=>x+","+y;
    function edge(x,y,X,Y,d) {
      const e={x,y,X,Y,d,used:false};edges.push(e);
      const k=key(x,y); if(!from.has(k))from.set(k,[]);from.get(k).push(e);
    }
    for(let r=0;r<mask.length;r++)for(let c=0;c<mask[r].length;c++)if(has(r,c)){
      if(!has(r-1,c))edge(c,r,c+1,r,0); if(!has(r,c+1))edge(c+1,r,c+1,r+1,1);
      if(!has(r+1,c))edge(c+1,r+1,c,r+1,2);if(!has(r,c-1))edge(c,r+1,c,r,3);
    }
    const loops=[];
    for(const e of edges) if(!e.used){
      const pts=[];let a=e,limit=0;
      do{
        a.used=true;pts.push([a.x,a.y]);
        if(a.X===e.x&&a.Y===e.y)break;
        const avail=(from.get(key(a.X,a.Y))||[]).filter(b=>!b.used);
        // prefer clockwise turn, straight, counterclockwise, reverse
        avail.sort((b,c)=>[1,0,3,2].indexOf((b.d-a.d+4)%4)-[1,0,3,2].indexOf((c.d-a.d+4)%4));
        a=avail[0]; if(!a||++limit>edges.length)throw Error("invalid board contour");
      }while(true);
      const simple=pts.filter((p,i)=>{const prev=pts[(i+pts.length-1)%pts.length],next=pts[(i+1)%pts.length];return (p[0]-prev[0])*(next[1]-p[1])!==(p[1]-prev[1])*(next[0]-p[0]);});
      if(simple.length>=4)loops.push(simple);
    }
    return loops;
  }
  function roundedPath(mask,x,y,s,convex=.16,concave=.09){
    const p=new Path2D();
    for(const loop of contours(mask)){
      for(let i=0;i<loop.length;i++){
        const a=loop[(i+loop.length-1)%loop.length],b=loop[i],c=loop[(i+1)%loop.length];
        const ux=Math.sign(b[0]-a[0]),uy=Math.sign(b[1]-a[1]),vx=Math.sign(c[0]-b[0]),vy=Math.sign(c[1]-b[1]);
        const r=Math.min(ux*vy-uy*vx>0?convex:concave,Math.hypot(b[0]-a[0],b[1]-a[1])/2,Math.hypot(c[0]-b[0],c[1]-b[1])/2);
        const enter=[x+s*(b[0]-ux*r),y+s*(b[1]-uy*r)],exit=[x+s*(b[0]+vx*r),y+s*(b[1]+vy*r)];
        if(i===0)p.moveTo(...enter);else p.lineTo(...enter);
        p.quadraticCurveTo(x+s*b[0],y+s*b[1],...exit);
      }p.closePath();
    }return p;
  }

const SKIN={tileA:['#6884DC','#627BD4'],tileB:['#7691E0','#6F88D7'],field:'#647FD9',seam:'rgba(58,83,159,0.2)',seamW:.009,rimW:.078,
 rim:[[0,'#B3C5F7'],[.095,'#86A3E8'],[.52,'#7895DE'],[.9,'#6282CB'],[1,'#4163B0']],hair:'rgba(46,76,166,0.30)',hairW:.014,
 shadow:['rgba(22,54,107,0.28)',.035,.065]};
const BOUNDS={"arch_backyard":[15,13,1343,1103,1374,1145],"birthday_cupcake_ready":[60,29,392,453,512,512],"blue_rope":[37,36,438,438,512,512],"blue_rope_column_blast":[37,30,437,453,512,512],"blue_rope_row_blast":[37,30,437,453,512,512],"buried_ball_hidden":[69,69,884,884,1024,1024],"buried_ball_partial":[59,69,904,884,1024,1024],"buried_ball_revealed":[91,91,840,842,1024,1024],"cookie_jar_empty":[109,59,805,903,1024,1024],"cookie_jar_full":[107,60,808,903,1024,1024],"cookie_jar_half_full":[109,60,806,903,1024,1024],"crate_damaged":[26,28,458,456,512,512],"crate_intact":[28,28,454,456,512,512],"delivery_path_right":[41,47,175,170,256,256],"dispenser_ready":[40,10,176,240,256,256],"dog_tag_ready":[34,53,188,159,256,256],"exit_marker_ready":[40,64,177,169,256,256],"fence_horizontal_intact":[26,90,206,76,256,256],"fence_vertical_intact":[90,26,76,206,256,256],"food_bowl_empty":[28,57,454,398,512,512],"food_bowl_full":[28,57,454,398,512,512],"food_bowl_half_full":[28,57,454,398,512,512],"gold_paw":[29,46,453,419,512,512],"gold_paw_column_blast":[29,36,453,438,512,512],"gold_paw_row_blast":[29,36,453,440,512,512],"green_ring_ready":[31,27,450,458,512,512],"green_tennis":[10,8,140,143,160,160],"green_tennis_column_blast":[37,29,438,453,512,512],"green_tennis_row_blast":[37,29,438,453,512,512],"grooming_brush_ready":[22,26,468,462,512,512],"house_key_ready":[81,30,350,452,512,512],"hydrant_ready":[49,29,413,454,512,512],"ice_overlay_cracked":[29,47,805,794,887,887],"ice_overlay_intact":[45,47,805,794,887,887],"key_hatch_locked":[29,31,199,196,256,256],"key_hatch_open":[29,31,199,197,256,256],"launcher_ready":[38,20,186,216,256,256],"leash_tangled":[25,26,462,461,512,512],"milk_jug_ready":[55,29,401,454,512,512],"mud_patch_covered":[69,63,886,897,1024,1024],"mud_patch_partly_clean":[58,71,906,883,1024,1024],"padlock_locked":[51,49,154,189,256,256],"padlock_unlocked":[54,29,149,207,256,256],"pilot_cushion_compressed":[28,35,457,443,512,512],"pilot_cushion_full":[29,34,453,444,512,512],"pilot_cushion_worn":[30,38,455,437,512,512],"pilot_gate_count_badge":[9,153,491,206,512,512],"pilot_goal_gate_hatch_open":[41,35,430,436,512,512],"pilot_locked_area_frame":[21,25,468,462,512,512],"pilot_mud_floor_full":[18,26,473,465,512,512],"pilot_mud_floor_partial":[14,26,478,462,512,512],"purple_bone":[33,37,445,437,512,512],"purple_bone_column_blast":[34,32,443,448,512,512],"purple_bone_row_blast":[34,30,444,451,512,512],"rain_boot_ready":[37,29,438,453,512,512],"rain_puddle_full":[20,135,472,242,512,512],"rain_puddle_partial":[85,220,341,157,512,512],"rain_umbrella_ready":[22,36,469,439,512,512],"raincoat_ready":[21,26,469,460,512,512],"red_ball":[36,30,440,453,512,512],"red_ball_column_blast":[36,32,440,447,512,512],"red_ball_row_blast":[36,33,439,447,512,512],"sandwich_ready":[28,31,455,449,512,512],"sealed_envelope_sealed":[29,60,454,391,512,512],"toy_chest_closed":[78,125,865,839,1024,1024],"toy_chest_open":[81,58,862,906,1024,1024],"toy_chest_opening":[88,99,846,865,1024,1024],"treat_blocker":[8,8,143,143,160,160],"vet_bandage_ready":[42,29,426,453,512,512],"vet_kit_ready":[43,29,426,453,512,512]};
let brdKey='';
function drawBoard(){const S=window.S_(),b=document.getElementById('board');if(!S||!S.cells||!b)return false;const s=CS_();if(!s)return false;
 const mask=S.cells.map(row=>row.map(c=>c?'.':'#'));const key=s+'|'+mask.map(r=>r.join('')).join('/');if(key===brdKey&&document.getElementById('v5brd'))return true;brdKey=key;
 let cv=document.getElementById('v5brd');if(!cv){cv=document.createElement('canvas');cv.id='v5brd';b.insertBefore(cv,b.firstChild)}
 const m=Math.ceil(s*.25),W=8*s+2*m,H=S.R*s+2*m,dpr=Math.min(3,window.devicePixelRatio||1);
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.cssText=`position:absolute;left:${-m}px;top:${-m}px;width:${W}px;height:${H}px;pointer-events:none;z-index:-1`;
 const ctx=cv.getContext('2d');if(!ctx)return false;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const x=m,y=m,p=roundedPath(mask,x,y,s,.16,.09);
 ctx.save();ctx.fillStyle=SKIN.field;ctx.shadowColor=SKIN.shadow[0];ctx.shadowBlur=SKIN.shadow[2]*s;ctx.shadowOffsetY=SKIN.shadow[1]*s;ctx.fill(p,'evenodd');ctx.restore();
 ctx.save();ctx.clip(p,'evenodd');ctx.fillStyle=SKIN.field;ctx.fillRect(x,y,s*8,s*S.R);
 for(let r=0;r<S.R;r++)for(let c=0;c<8;c++)if(mask[r][c]!=='#'){const X=x+c*s,Y=y+r*s,st=(r+c)%2?SKIN.tileA:SKIN.tileB,g=ctx.createLinearGradient(X,Y,X,Y+s);
  g.addColorStop(0,st[0]);g.addColorStop(1,st[1]);ctx.fillStyle=g;ctx.fillRect(X,Y,s,s);ctx.strokeStyle=SKIN.seam;ctx.lineWidth=SKIN.seamW*s;ctx.strokeRect(X,Y,s,s)}
 const rim=ctx.createLinearGradient(0,y,0,y+s*S.R);SKIN.rim.forEach(v=>rim.addColorStop(v[0],v[1]));
 ctx.strokeStyle=rim;ctx.lineWidth=2*SKIN.rimW*s;ctx.lineJoin='round';ctx.stroke(p);ctx.strokeStyle=SKIN.hair;ctx.lineWidth=2*SKIN.hairW*s;ctx.stroke(p);ctx.restore();
 document.documentElement.style.setProperty('--v5sy',(.042*s).toFixed(2)+'px');document.documentElement.style.setProperty('--v5sb',(.065*s).toFixed(2)+'px');
 return true}
P.drawBoard=drawBoard;
// toys/objects: fit the PAINTED part (alpha>=96) to 86% of the cell (93% of the footprint for 2x2), aspect kept, centred on its painted centre
function fitImg(im){const m=/\/v5\/([a-z_0-9]+)\.webp/.exec(im.getAttribute('src')||'');const pc=im.parentElement;if(!m||!pc||!pc.classList.contains('pc'))return;const bd=BOUNDS[m[1]];if(!bd)return;
 const s=CS_(),multi=pc.classList.contains('pobj'),bw=multi?parseFloat(pc.style.width)||2*s:s,bh=multi?parseFloat(pc.style.height)||2*s:s,frac=multi?.93:.86;
 const [l,t,w,h,NW,NH]=bd,k=frac*Math.min(bw,bh)/Math.max(w,h),key=m[1]+'|'+bw+'|'+bh;if(im.dataset.fit===key)return;im.dataset.fit=key;
 im.style.cssText=`position:absolute;width:${NW*k}px!important;height:${NH*k}px!important;left:${bw/2-(l+w/2)*k}px;top:${bh/2-(t+h/2)*k}px;max-width:none;max-height:none`}
P.fitImg=fitImg;
function fitAll(){document.querySelectorAll('#pcs .pc>img').forEach(fitImg)}
addEventListener('load',()=>{const pcs=document.getElementById('pcs');if(!pcs)return;fitAll();
 new MutationObserver(ms=>{for(const m of ms){if(m.type==='attributes'&&m.target.tagName==='IMG')fitImg(m.target);else m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.tagName==='IMG')fitImg(n);else n.querySelectorAll&&n.querySelectorAll('img').forEach(fitImg)})}})
  .observe(pcs,{subtree:true,childList:true,attributes:true,attributeFilter:['src']})});
setInterval(()=>{if(drawBoard())fitAll()},400);
// gate glass: translucent ice-blue wrap following the gate cells (corner .29/.11), strokes clipped inside; badge + padlock over it
function drawGlass(cv,cells,s,m){const r0=Math.min(...cells.map(a=>a[0])),c0=Math.min(...cells.map(a=>a[1]));
 const rows=Math.max(...cells.map(a=>a[0]))-r0+1,cols=Math.max(...cells.map(a=>a[1]))-c0+1,bits=Array.from({length:rows},()=>Array(cols).fill('#'));
 cells.forEach(([r,c])=>bits[r-r0][c-c0]='.');const W=cols*s+2*m,H=rows*s+2*m,dpr=Math.min(3,window.devicePixelRatio||1);
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.cssText=`position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none`;
 const ctx=cv.getContext('2d');if(!ctx)return;ctx.setTransform(dpr,0,0,dpr,0,0);const p=roundedPath(bits,m,m,s,.29,.11);
 ctx.save();ctx.clip(p,'evenodd');ctx.fillStyle='rgba(162,223,255,.12)';ctx.fill(p,'evenodd');
 ctx.strokeStyle='rgba(36,102,162,.38)';ctx.lineWidth=.21*s;ctx.stroke(p);ctx.strokeStyle='#86C7EA';ctx.lineWidth=.15*s;ctx.stroke(p);ctx.strokeStyle='#E6F6FF';ctx.lineWidth=.05*s;ctx.stroke(p);ctx.restore()}
P.drawGlass=drawGlass;

// ---- Production Kickoff (Dec 24) preview: clean chapter background behind the live HUD/board, holes show the background,
// board edge follows the playable mask. The doghouse arch is still baked into the existing Porch layer (no separate arch art yet),
// so that layer stays on top and the new background shows from the ledge down. Scenery-in-holes is switched off per 00_START_HERE.
// Background per chapter comes from ChatGPT's background_mapping.json (lv.bg). F06 composite: background -> arch -> Rambo -> HUD -> board -> boosters.
// The old solid Porch/garden header layer is removed; ChatGPT's transparent arch (arch_backyard, one for all chapters) sits in its exact rect.
let bgKey='';
function applyBg(){const S=window.S_();if(!S||!S.lv||!S.lv.bg)return;const st=[...document.querySelectorAll('style')].find(x=>x!==bgcss&&/#g2skin\{background:/.test(x.textContent));if(!st)return;
 const m=st.textContent.match(/url\(([^)]*Porch_[^)]*)\)\s*([-\d.]+)px\s*([-\d.]+)px\/([\d.]+)px\s*([\d.]+)px/);if(!m)return;
 const app=document.getElementById('app'),W=(app&&app.offsetWidth)||390,H=W*2796/1290,key=S.lv.bg+'|'+m.slice(2).join(',')+'|'+W;if(key===bgKey)return;bgKey=key;
 const v=`url(${A.replace('v5/','bg15/')}${S.lv.bg}.webp) 0 0/${W}px ${H}px no-repeat`;
 bgcss.textContent=`html body div#app #g2skin{background:${v}!important}html body div#app #g2top{background:none!important}`;
 const sk=document.getElementById('g2skin');let ar=document.getElementById('v5arch');if(!ar){ar=document.createElement('img');ar.id='v5arch';ar.alt='';sk.appendChild(ar)}
 ar.src=A+'arch_backyard.webp';ar.style.cssText=`position:absolute;left:${m[2]}px;top:${m[3]}px;width:${m[4]}px;height:${m[5]}px;pointer-events:none`}
const bgcss=document.createElement('style');document.head.appendChild(bgcss);
setInterval(applyBg,300);
function roundMask(){const S=window.S_();if(!S)return;const cs=CS_(),rad=(cs*.08).toFixed(1)+'px',has=(r,c)=>r>=0&&c>=0&&r<S.R&&c<8&&!!S.cells[r][c];
 document.querySelectorAll('#tiles .tile').forEach(t=>{const c=Math.round(parseFloat(t.style.left)/cs),r=Math.round(parseFloat(t.style.top)/cs);
  const k=(a,b)=>(!has(r+a,c)&&!has(r,c+b))?rad:'0';t.style.setProperty('border-radius',`${k(-1,-1)} ${k(-1,1)} ${k(1,1)} ${k(1,-1)}`,'important')})}
P.roundMask=roundMask;

addEventListener('load',()=>{let n=0;const k=setInterval(()=>{if(applyV5()||++n>40)clearInterval(k)},150)});

addEventListener('resize',()=>setTimeout(applyV5,60));
const css2=document.createElement('style');css2.textContent=`
#g3fr{display:none!important}
#pbpanel{display:none!important}#v5scn{display:none!important}
#board{isolation:isolate}
html body #app #board #tiles .tile,html body #app #board #tiles .tile.a{background:transparent!important;background-image:none!important;box-shadow:none!important}
html body #app #board #tiles .tile::before,html body #app #board #tiles .tile::after{display:none!important}
html body #app #board #tiles{filter:none!important}
html body #app #board #pcs .pc>img,html body #app #board #pcs .pc>img:first-child{filter:drop-shadow(0 var(--v5sy,2px) var(--v5sb,3px) rgba(27,37,84,.32))!important}`;
document.head.appendChild(css2);
// ---- level picker (test only)
function go(n){const q=new URLSearchParams(location.search);q.delete('pilot');q.set('v5','1');q.set('lv',String(n));location.replace(location.pathname+'?'+q.toString())}
P.picker=function(){if(document.getElementById('pilotsel'))return;const d=document.createElement('div');d.id='pilotsel';
 d.innerHTML='<div class="box"><h3>V5 Campaign · Levels 1–10</h3><p>Preview only — nothing here touches your saved game.</p>'+
  P.levels.map(l=>`<button class="lv" data-n="${l.n}"><b>${l.n}</b> ${l.name}<i>${l.type}</i></button>`).join('')+'<button class="x">Close</button></div>';
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.n)go(+b.dataset.n);else d.remove()});document.body.appendChild(d)};
addEventListener('load',()=>setTimeout(()=>{const bar=document.createElement('div');bar.id='pilotbar';
 bar.innerHTML='<button data-a="pick">V5 levels</button><button data-a="retry">Retry</button><button data-a="exit">Exit V5</button>';
 bar.addEventListener('click',e=>{const a=e.target.dataset.a;if(a=='pick')P.picker();else if(a=='retry'){const q=new URLSearchParams(location.search);go(+(q.get('lv')||1))}
  else if(a=='exit'){const q=new URLSearchParams(location.search);q.delete('v5');q.set('lv','1');location.replace(location.pathname+'?'+q.toString())}});document.body.appendChild(bar)},900));
// ---- art: pilot pieces, cushions and goal icons layered over whichever skin is loaded
addEventListener('DOMContentLoaded',()=>{
 // the live game's one-time lessons are tied to old level numbers: skip them in the pilot (except on Level 1)
 try{const q=new URLSearchParams(location.search);if((+q.get('lv')||1)>1)SAVE.tut=new Proxy({},{get:()=>true,set:()=>true,has:()=>true})}catch(e){}
 const dp=window.drawPiece;
 window.drawPiece=drawPiece=function(p){
  if(p.blk&&p.blk.k=='cushion'){p.el.className='pc blk';const st=p.blk.hp>=3?'full':p.blk.hp==2?'compressed':'worn';p.el.innerHTML=`<img src="${A}pilot_cushion_${st}.webp">`;return}
  if(p.blk&&p.blk.k=='crate'){p.el.className='pc blk';p.el.innerHTML=`<img src="${A}crate_${p.blk.hp>=2?'intact':(p.blk.max>=2?'damaged':'intact')}.webp">`;return}
  if(p.blk)return dp(p);
  const r=dp(p);const s=P.pieceSrc(p);if(s){const im=p.el.querySelector('img');if(im){im.src=s;im.style.rotate=''}}return r};
 P.wrapGoalHit();
 // first move on the teaching levels: the hint points at the designed opening swap
 try{const fm=window.findMove;window.findMove=findMove=function(){const S=window.S_();const h=S&&S.lv&&S.lv.hint;
  if(h&&S.moves==S.lv.moves){const a=S.cells[h.from[0]]&&S.cells[h.from[0]][h.from[1]],b=S.cells[h.to[0]]&&S.cells[h.to[0]][h.to[1]];if(a&&b&&a.p&&b.p&&!a.b&&!b.b)return[a,b]}return fm()}}catch(e){}
 const gi=window.goalImg;window.goalImg=goalImg=function(g){return P.goalSrc(g)||gi(g)};
});
})();
