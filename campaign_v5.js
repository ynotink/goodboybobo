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
  const r0=Math.min(...rs),r1=Math.max(...rs),c0=Math.min(...cl),c1=Math.max(...cl);
  const bw=Math.max(3,Math.round(cs*.1));
  box.style.cssText=`left:${c0*cs-bw*.35}px;top:${r0*cs-bw*.35}px;width:${(c1-c0+1)*cs+bw*.7}px;height:${(r1-r0+1)*cs+bw*.7}px;border-width:${bw}px`;
  const cw=Math.min(cs*1.45,(c1-c0+1)*cs*.62),ch=cw*208/512;
  const pk=cs*.48;box.innerHTML=`<img class="pl-lock" src="${A}padlock_locked.webp" style="width:${pk}px;height:${pk}px;top:${-pk*.62}px"><div class="pl-goal" style="width:${cw}px;height:${ch}px;top:${bw*.4}px"><img class="cap" src="${A}pilot_gate_count_badge.webp"><img class="ic" src="${A+TOK[R.t]}.webp" style="width:${ch*.78}px;height:${ch*.78}px"><span class="num" style="width:${cw*.42}px;height:${ch*.62}px"></span></div>`;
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
.plock{position:absolute;z-index:5;box-sizing:border-box;border-style:solid;border-image:url(a/v5/pilot_locked_area_frame.webp) 100/1/0 stretch;background:none;display:flex;align-items:center;justify-content:center;pointer-events:none;transition:opacity .55s}
.plock{transition:opacity .18s}.plock.open{opacity:0}.pl-lock{position:absolute;left:50%;transform:translateX(-50%);z-index:2;pointer-events:none}.plock.open .pl-goal{transform:translateX(-50%) scale(1.2)}
.pl-badge{position:relative;transition:transform .5s}.pl-badge>img.hatch{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))}
.pl-goal{position:absolute;left:50%;transform:translateX(-50%);transition:transform .5s}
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
setInterval(()=>{const t=document.querySelector('#tiles .tile');if(t&&!t.dataset.rm){document.querySelectorAll('#tiles .tile').forEach(x=>x.dataset.rm=1);roundMask()}},250);
addEventListener('resize',()=>setTimeout(applyV5,60));
const css2=document.createElement('style');css2.textContent=`
#g3fr{display:none!important}
#pbpanel{display:none!important}#v5scn{display:none!important}
#board{isolation:isolate}
html body #app #board #tiles .tile{background:var(--v5a)!important;background-image:none!important;box-shadow:inset 0 0 0 .5px var(--v5e)!important}
html body #app #board #tiles .tile.a{background:var(--v5b)!important}
html body #app #board #tiles .tile::before,html body #app #board #tiles .tile::after{display:none!important}
html body #app #board #tiles{filter:drop-shadow(var(--v5w) 0 0 var(--v5e)) drop-shadow(calc(-1*var(--v5w)) 0 0 var(--v5e)) drop-shadow(0 var(--v5w) 0 var(--v5e)) drop-shadow(0 calc(-1*var(--v5w)) 0 var(--v5e))!important}
html body #app #board #pcs .pc>img,html body #app #board #pcs .pc>img:first-child{filter:none!important;width:100%!important;height:100%!important}`;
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
