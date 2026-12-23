// Good Boy Bobo — Backyard Pilot V2 (PREVIEW ONLY). Loaded only when the game page is opened with ?pilot=N.
// Isolated: nothing here is written to the player's save (gbb_* writes are dropped while the pilot runs).
// Art in a/pilot/ is ChatGPT's recovered reference art (not yet production-approved). Mud floor = runtime tint (per brief);
// the open-hatch state isn't painted yet, so the lock just fades.
(function(){
'use strict';
// ---- 1. no progress writes while the pilot runs
try{const sp=Storage.prototype.setItem,rp=Storage.prototype.removeItem,ok=k=>!/^gbb/.test(k)||k==='gbb_lifeprev';
 Storage.prototype.setItem=function(k,v){if(this===window.localStorage&&!ok(k))return;return sp.call(this,k,v)};
 Storage.prototype.removeItem=function(k){if(this===window.localStorage&&!ok(k))return;return rp.call(this,k)}}catch(e){}
const TOK=['red_ball','blue_rope','green_tennis','gold_paw','purple_bone'];
const PCOLP=['#e2352f','#2d7fe0','#9ccc2e','#f2b51b','#8a55d6'];
const A='a/pilot/';
const P=window.GBPILOT={levels:[{"ch":0,"j":0,"n":1,"tier":"E","type":"tutorial","shape":"full","moves":12,"rows":["xxxxxxxx","x......x","x......x","x......x","x......x","x......x","x......x","xxxxxxxx"],"grid":["--------","-202110-","-220201-","-120110-","-101012-","-201102-","-120021-","--------"],"goals":[{"k":"piece","t":0,"n":9}],"spawn":[0,1,2],"objs":[],"floor":[],"regions":[],"name":"First Fetch","pilot":true,"hint":{"from":[1,1],"to":[1,2],"max_run":3}},{"ch":0,"j":1,"n":2,"tier":"E","type":"tutorial","shape":"full","moves":14,"rows":["xx....xx","x......x","........","........","........","........","x......x","xx....xx"],"grid":["--1311--","-003011-","10310033","31133011","33030310","11001033","-010011-","--0133--"],"goals":[{"k":"piece","t":3,"n":12},{"k":"piece","t":1,"n":9}],"spawn":[0,1,3],"objs":[],"floor":[],"regions":[],"name":"Power Play","pilot":true,"hint":{"from":[3,4],"to":[3,5],"max_run":4}},{"ch":0,"j":2,"n":3,"tier":"E","type":"regular","shape":"full","moves":18,"rows":["x.......","x.......","x......x","x......x","x.CCCC..","x.CCCC..","xx.CC..x","xx.....x"],"grid":["-0010221","-2210110","-120121-","-011022-","-1----20","-0----01","--0--00-","--21021-"],"goals":[{"k":"crate","n":10}],"spawn":[0,1,2],"objs":[],"floor":[],"regions":[],"name":"Clear the Path","pilot":true,"hint":null},{"ch":0,"j":3,"n":4,"tier":"E","type":"regular","shape":"full","moves":20,"rows":["xx....xx","x......x","........","........","x......x","x......x","xx....xx","xxx..xxx"],"grid":["--0300--","-021300-","30011211","22320223","-100203-","-332130-","--1202--","---12---"],"goals":[{"k":"mud","n":16}],"spawn":[0,1,2,3],"objs":[],"floor":[[0,3,1],[0,4,1],[1,2,1],[1,3,1],[1,4,1],[1,5,1],[2,1,1],[2,2,1],[2,5,1],[2,6,1],[3,2,1],[3,5,1],[4,3,1],[4,4,1],[5,3,1],[5,4,1]],"regions":[],"name":"Muddy Paw Trail","pilot":true,"hint":null},{"ch":0,"j":4,"n":5,"tier":"E","type":"regular","shape":"full","moves":22,"rows":["xx....xx","xx....xx","xuv..vux","xuv..vux","uu....uu","uv....vu","xx....xx","xx....xx"],"grid":["--0112--","--1211--","---22---","---01---","--2122--","--2202--","--1210--","--0021--"],"goals":[{"k":"cushion","n":16}],"spawn":[0,1,2],"objs":[],"floor":[],"regions":[],"name":"Cushion Canyon","pilot":true,"hint":null},{"ch":0,"j":5,"n":6,"tier":"M","type":"regular","shape":"full","moves":22,"rows":["...xx...","...xx...","...CC...","...CC...","x.U..u.x","x.U..u.x","xC....Cx","x......x"],"grid":["201--212","101--110","212--021","102--101","-2-01-0-","-2-02-1-","--0212--","-212202-"],"goals":[{"k":"crate","n":6},{"k":"cushion","n":4}],"spawn":[0,1,2],"objs":[],"floor":[],"regions":[],"name":"Backyard Breakthrough","pilot":true,"hint":null},{"ch":0,"j":6,"n":7,"tier":"M","type":"regular","shape":"full","moves":25,"rows":["xx....xx","xu....vx","Uu....vu","....v...","....u...","uv....uU","xv....ux","xx....xx"],"grid":["--0230--","--2033--","--0023--","0232-233","1322-330","--3310--","--3011--","--0132--"],"goals":[{"k":"mud","n":16},{"k":"cushion","n":14}],"spawn":[0,1,2,3],"objs":[],"floor":[[0,3,2],[0,4,2],[1,3,2],[1,4,2],[2,3,2],[2,4,2],[3,2,2],[3,3,2],[4,2,2],[4,3,2],[5,3,2],[5,4,2],[3,5,1],[4,5,1],[6,3,1],[6,4,1]],"regions":[],"name":"Paws and Pillows","pilot":true,"hint":null},{"ch":0,"j":7,"n":8,"tier":"M","type":"story","shape":"full","moves":26,"rows":["x....xxx","x....xxx",".....uu.",".....u..","....u...","x....xxx","x....xxx","xx..xxxx"],"grid":["-0131---","-2033---","03121--0","12203-22","3313-102","-3113---","-0020---","--10----"],"goals":[{"k":"piece","t":3,"n":8},{"k":"cushion","n":4},{"k":"mud","n":5}],"spawn":[0,1,2,3],"objs":[],"floor":[[2,7,1],[3,6,1],[3,7,1],[4,6,1],[4,7,1]],"regions":[{"id":"shed","cells":[[2,5],[2,6],[2,7],[3,5],[3,6],[3,7],[4,5],[4,6],[4,7]],"t":3,"n":8}],"name":"Unlock the Toy Shed","pilot":true,"hint":null},{"ch":0,"j":8,"n":9,"tier":"M","type":"story","shape":"full","moves":26,"rows":["xx....xx","x......x",".......x","..u.....","...OO...","...OO...","x......x","xx....xx"],"grid":["--1311--","-023323-","1332031-","11-00121","021--011","023--230","-011311-","--0021--"],"goals":[{"k":"obj","tok":"buried_ball","n":1},{"k":"mud","n":8}],"spawn":[0,1,2,3],"objs":[["buried_ball",4,3,2,2,2,["hidden","partial","revealed"]]],"floor":[[1,2,1],[1,5,1],[2,2,1],[2,5,1],[3,1,1],[3,5,1],[6,2,1],[6,5,1]],"regions":[],"name":"Dig Up the Treasure","pilot":true,"hint":null},{"ch":0,"j":9,"n":10,"tier":"H","type":"finale","shape":"full","moves":30,"rows":["xx....xx","x......x","........",".uv..vu.",".U....U.","xu...uux","x.OO...x","x.OO..vx"],"grid":["--1011--","-312303-","22331203","3--13--0","2-3300-2","--110---","-3--303-","-3--21--"],"goals":[{"k":"piece","t":3,"n":10},{"k":"cushion","n":10},{"k":"obj","tok":"toy_chest","n":1}],"spawn":[0,1,2,3],"objs":[["toy_chest",6,2,2,2,2,["closed","opening","open"]]],"floor":[],"regions":[{"id":"treasure_shed","cells":[[5,1],[5,2],[5,3],[5,4],[5,5],[5,6],[6,1],[6,2],[6,3],[6,4],[6,5],[6,6],[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],"t":3,"n":10}],"name":"Backyard Treasure Finale","pilot":true,"hint":null}],TOK,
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
  box.style.cssText=`left:${c0*cs}px;top:${r0*cs}px;width:${(c1-c0+1)*cs}px;height:${(r1-r0+1)*cs}px`;
  const bd=Math.min(cs*1.5,(c1-c0+1)*cs*.6);
  const bw=Math.max(5,Math.round(cs*.2));box.style.borderWidth=bw+'px';box.style.margin=(-bw*.15)+'px';
  const cw=bd*1.35,ch=cw*208/512;
  box.innerHTML=`<div class="pl-badge" style="width:${bd}px;height:${bd}px"><img class="hatch" src="${A}pilot_goal_gate_hatch_locked.webp">`+
   `<div class="pl-goal" style="width:${cw}px;height:${ch}px"><img class="cap" src="${A}pilot_gate_count_badge.webp"><img class="ic" src="${A+TOK[R.t]}.webp" style="width:${ch*.78}px;height:${ch*.78}px"><span class="num" style="width:${cw*.42}px;height:${ch*.62}px"></span></div></div>`;
  R.el=box;document.getElementById('pcs').appendChild(box);P.regionCount(R)},
 regionCount(R){if(!R.el)return;const n=R.el.querySelector('.num');if(!n)return;const w=parseFloat(n.style.width),h=parseFloat(n.style.height);
  if(!(window.G3&&G3.pr&&G3.pr(n,String(R.left),'white',w,h,1)))n.textContent=R.left},
 regionOpen(R){const el=R.el;if(!el)return;R.el=null;const h=el.querySelector('.hatch');if(h)h.src=A+'pilot_goal_gate_hatch_open.webp';
  if(window.FAST_()){el.remove();return}setTimeout(()=>{el.classList.add('open');setTimeout(()=>el.remove(),600)},380)},
 pieceSrc(p){if(p.carrot||p.t<0&&!(p.sp=='row'||p.sp=='col'))return null;const t=p.sp?p.dc:p.t;if(t==null||t<0||t>4)return null;
  return A+TOK[t]+(p.sp=='row'?'_row_blast':p.sp=='col'?'_column_blast':'')+'.webp'},
 goalSrc(g){if(g.k=='piece')return'pilot/'+TOK[g.t];if(g.k=='cushion')return'pilot/pilot_cushion_full';if(g.k=='mud')return'pilot/pilot_mud_floor_full';
  if(g.k=='obj')return'pilot/'+(g.tok=='buried_ball'?'buried_ball_partial':'toy_chest_open');return null},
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
.plock{position:absolute;z-index:5;box-sizing:border-box;border-style:solid;border-image:url(a/pilot/pilot_locked_area_frame.webp) 100 fill/1/0 stretch;background:none;display:flex;align-items:center;justify-content:center;pointer-events:none;transition:opacity .55s}
.plock::before{content:'';position:absolute;inset:0;background:rgba(12,28,58,.42);border-radius:8px;z-index:-1}
.plock.open{opacity:0}.plock.open .pl-badge{transform:scale(1.25) rotate(-8deg)}
.pl-badge{position:relative;transition:transform .5s}.pl-badge>img.hatch{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))}
.pl-goal{position:absolute;left:50%;bottom:-18%;transform:translateX(-50%)}
.pl-goal .cap{position:absolute;left:0;top:50%;width:100%;aspect-ratio:1;transform:translateY(-50%);object-fit:contain}
.pl-goal .ic{position:absolute;left:9%;top:50%;transform:translateY(-50%);object-fit:contain}
.pl-goal .num{position:absolute;right:16%;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;font:900 16px/1 system-ui;color:#fff}
#pilotbar{position:fixed;left:6px;bottom:calc(env(safe-area-inset-bottom,0px) + 6px);z-index:660;display:flex;gap:6px}
#paltoast{position:fixed;left:50%;top:42%;transform:translateX(-50%);z-index:700;background:rgba(9,41,87,.92);color:#fff;font:800 15px system-ui;padding:10px 16px;border-radius:999px;opacity:0;transition:opacity .25s;pointer-events:none}#paltoast.on{opacity:1}
#pilotbar button{font:800 10px system-ui;color:#fff;background:rgba(9,41,87,.88);border:0;padding:6px 8px;border-radius:999px}
#pilotsel{position:fixed;inset:0;z-index:700;background:rgba(5,20,45,.82);display:flex;align-items:center;justify-content:center}
#pilotsel .box{background:#fff;border-radius:18px;padding:14px;width:min(92vw,360px);font:600 14px system-ui;color:#092957}
#pilotsel h3{margin:2px 0 8px;font:900 17px system-ui}#pilotsel p{margin:0 0 10px;font-size:12px;opacity:.75}
#pilotsel button.lv{display:flex;width:100%;align-items:center;gap:10px;margin:4px 0;padding:9px 10px;border:0;border-radius:12px;background:#eef5ff;color:#092957;font:700 14px system-ui;text-align:left}
#pilotsel button.lv i{font-style:normal;font-size:11px;opacity:.7;margin-left:auto}#pilotsel button.x{margin-top:8px;width:100%;padding:9px;border:0;border-radius:12px;background:#092957;color:#fff;font:800 13px system-ui}`;
document.head.appendChild(css);

// ---- board colours (ChatGPT's weather palettes): board field, smooth border and active squares only; scenery/toys untouched.
// A = approved for each weather. B-E are for review only (test button cycles them); nothing is saved.
const PAL={"Day":[{"name":"Sky blue","base_top":"#A4D2E3","base_bottom":"#72A8BE","edge_dark":"#326A85","edge_light":"#B9E8F4","edge_mid":"#6AADC8","tile_top":"#E2F5FA","tile_bottom":"#B6DCE9","tile_edge":"#95C0D2","option":"A","status":"approved foundation"},{"name":"Citrus mint","option":"B","status":"proposed","base_top":"#54CFAB","base_bottom":"#168B75","edge_dark":"#156057","edge_light":"#B0E9D8","edge_mid":"#3CB596","tile_top":"#DCF9ED","tile_bottom":"#A4E3CF","tile_edge":"#82CEB9"},{"name":"Mango gold","option":"C","status":"proposed","base_top":"#F5C15C","base_bottom":"#D18D25","edge_dark":"#816128","edge_light":"#FAE2B4","edge_mid":"#E7AD47","tile_top":"#FFF4D3","tile_bottom":"#EBD5A3","tile_edge":"#E5C485"},{"name":"Coral sunset","option":"D","status":"proposed","base_top":"#F48B76","base_bottom":"#C65E56","edge_dark":"#7B4645","edge_light":"#FACAC0","edge_mid":"#E37A6A","tile_top":"#FFE6E2","tile_bottom":"#F4BDB0","tile_edge":"#E9A69A"},{"name":"Lilac rooftops","option":"E","status":"proposed","base_top":"#AA9DCB","base_bottom":"#7669AC","edge_dark":"#4C4C77","edge_light":"#D8D2E7","edge_mid":"#9689BF","tile_top":"#F0EAF9","tile_bottom":"#D0C5EB","tile_edge":"#BAAFDC"}],"Rain":[{"name":"Storm teal","base_top":"#5E838A","base_bottom":"#35585E","edge_dark":"#233E46","edge_light":"#A6C5C8","edge_mid":"#527E84","tile_top":"#DBE8E6","tile_bottom":"#9BBAB9","tile_edge":"#7E9FA1","option":"A","status":"approved foundation"},{"name":"Dusty blue","option":"B","status":"proposed","base_top":"#527EA9","base_bottom":"#294C72","edge_dark":"#203C55","edge_light":"#AFC4D7","edge_mid":"#426B94","tile_top":"#D5E8F8","tile_bottom":"#A1BEDB","tile_edge":"#84A3C2"},{"name":"Rainwashed sage","option":"C","status":"proposed","base_top":"#5B9B80","base_bottom":"#286750","edge_dark":"#1F4B41","edge_light":"#B4D1C5","edge_mid":"#48876E","tile_top":"#DEEEE3","tile_bottom":"#A4CBB7","tile_edge":"#86B39E"},{"name":"Rainy rose","option":"D","status":"proposed","base_top":"#B47B8E","base_bottom":"#783F55","edge_dark":"#4E3444","edge_light":"#DCC2CB","edge_mid":"#9D6478","tile_top":"#F7E6EB","tile_bottom":"#D6B0BC","tile_edge":"#BF95A3"},{"name":"Storm lavender","option":"E","status":"proposed","base_top":"#8584AD","base_bottom":"#505779","edge_dark":"#364259","edge_light":"#C7C6D9","edge_mid":"#717399","tile_top":"#EEEAF7","tile_bottom":"#BCBCD5","tile_edge":"#A2A4BF"}],"Night":[{"name":"Midnight indigo","base_top":"#4D537C","base_bottom":"#282E53","edge_dark":"#232542","edge_light":"#A0AFD7","edge_mid":"#626A9A","tile_top":"#D5DAF2","tile_bottom":"#9DA7CC","tile_edge":"#7684AD","option":"A","status":"approved foundation"},{"name":"Firefly teal","option":"B","status":"proposed","base_top":"#348F96","base_bottom":"#19575C","edge_dark":"#164248","edge_light":"#A2CBCF","edge_mid":"#2A7A80","tile_top":"#CFE6E6","tile_bottom":"#91BBC0","tile_edge":"#74A3A8"},{"name":"Moonlit blue","option":"C","status":"proposed","base_top":"#326CC2","base_bottom":"#1C3C75","edge_dark":"#183257","edge_light":"#A1BBE3","edge_mid":"#2A5AA5","tile_top":"#D5E5FF","tile_bottom":"#9FBCE7","tile_edge":"#809DCC"},{"name":"Forest emerald","option":"D","status":"proposed","base_top":"#3A835E","base_bottom":"#204D39","edge_dark":"#1B3C34","edge_light":"#A4C6B5","edge_mid":"#306E50","tile_top":"#CFE9D8","tile_bottom":"#97BDA8","tile_edge":"#7AA28D"},{"name":"Midnight berry","option":"E","status":"proposed","base_top":"#9C4C6A","base_bottom":"#5A2F45","edge_dark":"#3C2B3B","edge_light":"#D1ADBA","edge_mid":"#83415C","tile_top":"#F2DCE5","tile_bottom":"#C394A8","tile_edge":"#AA7C90"}],"Autumn":[{"name":"Copper & sand","base_top":"#C09070","base_bottom":"#93634C","edge_dark":"#73452F","edge_light":"#F4D1A7","edge_mid":"#BF8965","tile_top":"#FAEBDD","tile_bottom":"#E2C1A7","tile_edge":"#BD987B","option":"A","status":"approved foundation"},{"name":"Harvest gold","option":"B","status":"proposed","base_top":"#E0A53B","base_bottom":"#AF7620","edge_dark":"#6D5425","edge_light":"#F1D6A5","edge_mid":"#CD9331","tile_top":"#FFF3D5","tile_bottom":"#F0CE8F","tile_edge":"#E0B974"},{"name":"Cranberry leaves","option":"C","status":"proposed","base_top":"#C56A69","base_bottom":"#913F4B","edge_dark":"#5C343E","edge_light":"#E4BABA","edge_mid":"#B15A5E","tile_top":"#FCE4DE","tile_bottom":"#E6AFA9","tile_edge":"#D29492"},{"name":"Harvest moss","option":"D","status":"proposed","base_top":"#9BA65B","base_bottom":"#656D37","edge_dark":"#434F33","edge_light":"#D1D6B4","edge_mid":"#86904D","tile_top":"#F0F2D8","tile_bottom":"#CED8AA","tile_edge":"#B5BE8E"},{"name":"Woodland turquoise","option":"E","status":"proposed","base_top":"#52A7A7","base_bottom":"#337572","edge_dark":"#265355","edge_light":"#AFD7D7","edge_mid":"#469493","tile_top":"#D7F1EA","tile_bottom":"#ACD3C7","tile_edge":"#8FBCB3"}],"Winter":[{"name":"Frosted silver","base_top":"#C2CBDD","base_bottom":"#899BB5","edge_dark":"#5E738D","edge_light":"#F0F8FC","edge_mid":"#A6B7CD","tile_top":"#F7FBFF","tile_bottom":"#DEE7F3","tile_edge":"#ACBDCF","option":"A","status":"approved foundation"},{"name":"Glacier blue","option":"B","status":"proposed","base_top":"#73B0E3","base_bottom":"#548DC5","edge_dark":"#396185","edge_light":"#BFDBF2","edge_mid":"#67A3D8","tile_top":"#EDFAFF","tile_bottom":"#C2E0F3","tile_edge":"#A8CCE8"},{"name":"Frozen lagoon","option":"C","status":"proposed","base_top":"#78CBD0","base_bottom":"#4B9AAB","edge_dark":"#336976","edge_light":"#C1E7E9","edge_mid":"#67B8C2","tile_top":"#E4FDFB","tile_bottom":"#C1E8EC","tile_edge":"#A5D5DC"},{"name":"Snowfall lilac","option":"D","status":"proposed","base_top":"#B7A8DC","base_bottom":"#8C81BA","edge_dark":"#595A7F","edge_light":"#DED7EF","edge_mid":"#A799CF","tile_top":"#F5F0FF","tile_bottom":"#DDD2F4","tile_edge":"#CABFE6"},{"name":"Frosted rose","option":"E","status":"proposed","base_top":"#DBA9B6","base_bottom":"#B68296","edge_dark":"#725B6A","edge_light":"#EED7DD","edge_mid":"#CD9AAA","tile_top":"#FFF0F4","tile_bottom":"#EED2DF","tile_edge":"#E1BFCD"}]};let palOpt=0,curTheme=null;
function themeNow(){const k=document.getElementById('g2skin'),h=(k?getComputedStyle(k).backgroundImage:'')+[...document.querySelectorAll('#g3 img')].map(i=>i.src).join(' ');for(const t of ['Day','Rain','Night','Autumn','Winter']){if(h.indexOf('gb2/'+t+'/')>=0)return t}return 'Day'}
const ORD=[0,2,1,4,3];function lvPal(){const n=(window.T&&T.S&&T.S.li!=null)?T.S.li:((+new URLSearchParams(location.search).get('lv')||1)-1);return ORD[((n%5)+5)%5]}
function applyPal(){const t=themeNow(),L=PAL[t]||PAL.Day,o=L[(lvPal()+palOpt)%L.length],r=document.documentElement.style;curTheme=t;
 [['--pb-top','base_top'],['--pb-bot','base_bottom'],['--pe-dark','edge_dark'],['--pe-mid','edge_mid'],['--pe-light','edge_light'],['--pt-top','tile_top'],['--pt-bot','tile_bottom'],['--pt-edge','tile_edge']].forEach(([v,k])=>r.setProperty(v,o[k]));
 let pn=document.getElementById('pbpanel');const b=document.getElementById('board');if(b&&!pn){pn=document.createElement('div');pn.id='pbpanel';b.insertBefore(pn,b.firstChild)}
 if(pn){const pad=Math.round(CS_()*.2);pn.style.inset=(-pad)+'px';pn.style.borderRadius=Math.round(CS_()*.32)+'px'}
 return o}
P.palette=()=>{const L=PAL[curTheme||themeNow()]||PAL.Day;return L[(lvPal()+palOpt)%L.length]};
P.nextPalette=()=>{palOpt=(palOpt+1)%5;const o=applyPal();return o};
let curLv=-1;setInterval(()=>{const l=lvPal();if(themeNow()!==curTheme||l!==curLv){curLv=l;palOpt=0;applyPal()}},400);
addEventListener('load',()=>setTimeout(applyPal,300));
const css2=document.createElement('style');css2.textContent=`
#g3fr{display:none!important}
#pbpanel{position:absolute;background:linear-gradient(180deg,var(--pb-top),var(--pb-bot));box-shadow:0 0 0 1.8px var(--pe-mid),0 0 0 3.6px var(--pe-light),0 0 0 5.4px var(--pe-dark);pointer-events:none;z-index:-1}
#board{isolation:isolate}
html body #app #board #tiles .tile,html body #app #board #tiles .tile.a{background:transparent!important;background-image:none!important;box-shadow:none!important}
html body #app #board #tiles .tile::before{content:'';position:absolute;inset:1.3px;border-radius:10%;background:linear-gradient(180deg,var(--pt-top),var(--pt-bot));box-shadow:inset 0 0 0 .8px var(--pt-edge)}
html body #app #board #tiles{filter:none!important}
html body #app #board #pcs .pc>img,html body #app #board #pcs .pc>img:first-child{filter:none!important}`;
document.head.appendChild(css2);
// ---- level picker (test only)
function go(n){const q=new URLSearchParams(location.search);q.set('pilot','1');q.set('lv',String(n));location.replace(location.pathname+'?'+q.toString())}
P.picker=function(){if(document.getElementById('pilotsel'))return;const d=document.createElement('div');d.id='pilotsel';
 d.innerHTML='<div class="box"><h3>Backyard Pilot V2</h3><p>Test build — nothing here touches your saved game.</p>'+
  P.levels.map(l=>`<button class="lv" data-n="${l.n}"><b>${l.n}</b> ${l.name}<i>${l.type}</i></button>`).join('')+'<button class="x">Close</button></div>';
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.n)go(+b.dataset.n);else d.remove()});document.body.appendChild(d)};
addEventListener('load',()=>setTimeout(()=>{const bar=document.createElement('div');bar.id='pilotbar';
 bar.innerHTML='<button data-a="pick">Pilot levels</button><button data-a="retry">Retry</button><button data-a="exit">Exit pilot</button>';
 bar.addEventListener('click',e=>{const a=e.target.dataset.a;if(a=='pick')P.picker();else if(a=='pal'){const o=P.nextPalette();const t=document.getElementById('paltoast')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'paltoast'}));t.textContent=o.option+' · '+o.name+'';t.className='on';clearTimeout(t._t);t._t=setTimeout(()=>t.className='',1600)}else if(a=='retry'){const q=new URLSearchParams(location.search);go(+(q.get('lv')||1))}
  else if(a=='exit'){const q=new URLSearchParams(location.search);q.delete('pilot');q.set('lv','1');location.replace(location.pathname+'?'+q.toString())}});document.body.appendChild(bar)},900));
// ---- art: pilot pieces, cushions and goal icons layered over whichever skin is loaded
addEventListener('DOMContentLoaded',()=>{
 // the live game's one-time lessons are tied to old level numbers: skip them in the pilot (except on Level 1)
 try{const q=new URLSearchParams(location.search);if((+q.get('lv')||1)>1)SAVE.tut=new Proxy({},{get:()=>true,set:()=>true,has:()=>true})}catch(e){}
 const dp=window.drawPiece;
 window.drawPiece=drawPiece=function(p){
  if(p.blk&&p.blk.k=='cushion'){p.el.className='pc blk';const st=p.blk.hp>=3?'full':p.blk.hp==2?'compressed':'worn';p.el.innerHTML=`<img src="${A}pilot_cushion_${st}.webp">`;return}
  if(p.blk)return dp(p);
  const r=dp(p);const s=P.pieceSrc(p);if(s){const im=p.el.querySelector('img');if(im){im.src=s;im.style.rotate=''}}return r};
 P.wrapGoalHit();
 // first move on the teaching levels: the hint points at the designed opening swap
 try{const fm=window.findMove;window.findMove=findMove=function(){const S=window.S_();const h=S&&S.lv&&S.lv.hint;
  if(h&&S.moves==S.lv.moves){const a=S.cells[h.from[0]]&&S.cells[h.from[0]][h.from[1]],b=S.cells[h.to[0]]&&S.cells[h.to[0]][h.to[1]];if(a&&b&&a.p&&b.p&&!a.b&&!b.b)return[a,b]}return fm()}}catch(e){}
 const gi=window.goalImg;window.goalImg=goalImg=function(g){return P.goalSrc(g)||gi(g)};
});
})();
