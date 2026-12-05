/* Good Boy Bobo — first-play lessons. Each one shows once per player (saved in SAVE.tut).
   Do-it lessons (paw shows the move, player does it):  how to swipe · each special toy the first time it's made · mega combo
   Tap-to-continue lessons (board waits):                  goals & moves · boosters · dirt · crates · leashes · carrots
   Skipped in FAST/recording mode. */
(function(){
if(typeof FAST!=='undefined'&&FAST)return;
const css=document.createElement('style');css.textContent=`
#tut{position:fixed;inset:0;z-index:57;pointer-events:none;opacity:0;transition:opacity .3s}
#tut.on{opacity:1}#tut.on.info{pointer-events:auto}
#tut .spot{position:fixed;border-radius:18px;box-shadow:0 0 0 9999px rgba(10,30,34,.6),0 0 0 3px rgba(255,236,170,.95),0 0 22px 6px rgba(255,220,120,.55)}
#tut .pill{position:fixed;transform:translateX(-50%);font-family:KNun,BoboNunito,system-ui;color:#1b4b50;text-align:center;line-height:1.12;width:max-content;max-width:330px;
 border-style:solid;border-width:16px 17px;border-image:url(uikit/cream_big.webp?v=1) 80 84 fill/16px 17px stretch;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35));animation:tutpop .35s cubic-bezier(.3,1.5,.5,1)}
#tut .pill b{display:block;font-weight:400;font-size:21px;margin:-8px 6px 0}
#tut .pill i{display:block;font-style:normal;font-size:14px;color:#6d5c48;margin:5px 6px 0}
#tut .pill>:last-child{margin-bottom:-8px}
#tut .pill i.go{color:#2f8f88;font-size:15px;margin-top:6px}
#tut .pill u{display:block;text-decoration:none;font-size:12px;color:#2f8f88;margin:9px 6px 0;letter-spacing:.4px}
#tut .paw{position:fixed;width:58px;height:58px;margin:-6px 0 0 -14px;filter:drop-shadow(0 4px 5px rgba(0,0,0,.45))}
#tut .paw svg{width:100%;height:100%}
#tut.info .paw{display:none}
@keyframes tutpop{from{transform:translateX(-50%) scale(.7);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}`;
document.head.appendChild(css);
const PAW=`<svg viewBox="0 0 100 100"><defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd25e"/><stop offset="1" stop-color="#f08a12"/></linearGradient></defs>
<g fill="url(#tg)" stroke="#7a3a10" stroke-width="4.5"><ellipse cx="50" cy="66" rx="25" ry="21"/><ellipse cx="20" cy="42" rx="10" ry="13" transform="rotate(-20 20 42)"/><ellipse cx="38" cy="22" rx="10" ry="13" transform="rotate(-6 38 22)"/><ellipse cx="62" cy="22" rx="10" ry="13" transform="rotate(6 62 22)"/><ellipse cx="80" cy="42" rx="10" ry="13" transform="rotate(20 80 42)"/></g>
<g fill="#fff" opacity=".55"><ellipse cx="42" cy="58" rx="9" ry="5"/><ellipse cx="35" cy="16" rx="3.5" ry="5"/><ellipse cx="59" cy="16" rx="3.5" ry="5"/></g></svg>`;
const L=document.createElement('div');L.id='tut';L.innerHTML=`<div class="spot"></div><div class="pill"></div><div class="paw">${PAW}</div>`;document.body.appendChild(L);
const spot=L.querySelector('.spot'),pill=L.querySelector('.pill'),paw=L.querySelector('.paw');
const T=()=>{SAVE.tut=SAVE.tut||{};return SAVE.tut};
const done=k=>{T()[k]=1;save()};
const popup=()=>{const o=document.getElementById('ov'),g=document.getElementById('gp');return !!((o&&o.classList.contains('on'))||(g&&g.classList.contains('on'))||(window.GM&&GM.kind))};
const crect=c=>c&&c.p&&c.p.el?c.p.el.getBoundingClientRect():c&&c.bp&&c.bp.el?c.bp.el.getBoundingClientRect():null;
const still=()=>typeof S!=='undefined'&&S&&S.cells&&!S.busy&&!S.over&&!popup()&&S.booster<0;

let cur=null,anim=null,shownAt=0;   // cur = {key, kind:'do'|'info', S, moves, hidden}
function frameRects(rs){rs=rs.filter(Boolean);if(!rs.length)return false;
 const pad=6,l=Math.min(...rs.map(r=>r.left))-pad,t=Math.min(...rs.map(r=>r.top))-pad,r=Math.max(...rs.map(r=>r.right))+pad,bt=Math.max(...rs.map(r=>r.bottom))+pad;
 Object.assign(spot.style,{left:l+'px',top:t+'px',width:(r-l)+'px',height:(bt-t)+'px'});
 const ph=pill.offsetHeight||90,above=t-ph-14;
 pill.style.left=Math.min(innerWidth-172,Math.max(172,(l+r)/2))+'px';
 pill.style.top=(above>44?above:Math.min(innerHeight-ph-10,bt+14))+'px';return true}
function stopAnim(){if(anim){anim.cancel();anim=null}}
function open(key,kind,html,rects){pill.innerHTML=html+(kind==='info'?'<u>TAP TO CONTINUE</u>':'');
 L.classList.toggle('info',kind==='info');if(!frameRects(rects))return false;
 pill.style.animation='none';void pill.offsetWidth;pill.style.animation='';
 L.classList.add('on');shownAt=Date.now();stopAnim();cur={key,kind,S,moves:S.moves};return true}
function hideVis(){L.classList.remove('on');stopAnim()}
function close(){hideVis();L.classList.remove('info');cur=null}
L.addEventListener('click',e=>{if(cur&&cur.kind==='info'&&Date.now()-shownAt>600){e.stopPropagation();done(cur.key);close()}});
function pawSwipe(a,b){const ra=crect(a),rb=crect(b);if(!ra||!rb)return;const ax=ra.left+ra.width/2,ay=ra.top+ra.height/2,dx=rb.left+rb.width/2-ax,dy=rb.top+rb.height/2-ay;
 paw.style.left=ax+'px';paw.style.top=ay+'px';
 anim=paw.animate([{transform:'translate(0,0) scale(1.15)',opacity:0},{transform:'translate(0,0) scale(1)',opacity:1,offset:.15},{transform:'translate(0,0) scale(.9)',offset:.3},
  {transform:`translate(${dx}px,${dy}px) scale(.9)`,offset:.7},{transform:`translate(${dx}px,${dy}px) scale(1)`,opacity:1,offset:.85},{transform:`translate(${dx}px,${dy}px) scale(1)`,opacity:0}],{duration:1600,iterations:Infinity,easing:'ease-in-out'})}
function pawTap(c){const r=crect(c);if(!r)return;paw.style.left=(r.left+r.width/2)+'px';paw.style.top=(r.top+r.height/2)+'px';
 anim=paw.animate([{transform:'scale(1)'},{transform:'scale(.78)',offset:.25},{transform:'scale(1)',offset:.5},{transform:'scale(1)'}],{duration:1100,iterations:Infinity})}

// ---------- the lessons ----------
function matchCells(a,b){const out=new Set([a,b]);[a.p,b.p]=[b.p,a.p];
 for(const x of [a,b]){const t=colorOf(x.p);if(t<0)continue;
  for(const [dr,dc] of [[0,1],[1,0]]){const run=[x];
   for(const s of [-1,1]){let k=1;for(;;){const y=cellAt(x.r+dr*s*k,x.c+dc*s*k);if(!y||y.b||!y.p||colorOf(y.p)!==t)break;run.push(y);k++}}
   if(run.length>=3)run.forEach(c=>out.add(c))}}
 [a.p,b.p]=[b.p,a.p];return[...out]}
// an easy plain 3-match near the middle of the board, so the message sits over the board and not the goals
function easyMove(){let best=null,bs=1e9;const mov=c=>c&&!c.b&&c.p&&!c.p.tied&&!c.p.sp&&!c.p.carrot;
 for(let r=0;r<S.R;r++)for(let c=0;c<COLS;c++){const a=cellAt(r,c);if(!mov(a))continue;
  for(const [dr,dc] of [[0,1],[1,0]]){const b=cellAt(r+dr,c+dc);if(!mov(b))continue;
   [a.p,b.p]=[b.p,a.p];const ok=localMatch(a)||localMatch(b);[a.p,b.p]=[b.p,a.p];if(!ok)continue;
   const d=Math.abs(r+dr/2-S.R*0.55)+Math.abs(c+dc/2-(COLS-1)/2)*0.8+(matchCells(a,b).length===4?0:20);if(d<bs){bs=d;best=[a,b]}}}
 return best}
const SP={
 row:['Striped Toy!','Clears the whole row. Match 4 in a line to make one.'],
 col:['Striped Toy!','Clears the whole column. Match 4 in a line to make one.'],
 bomb:['Bomb!','Blasts all the toys around it. Match in an L or T shape to make one.'],
 flyer:['Paper Plane!','Pops the toys around it, then flies to a toy you need. Match a square of 4 to make one.'],
 rainbow:['Rainbow Ball!','Swap it with any toy to clear every toy of that kind. Match 5 in a line to make one.']};
const OB={dirt:['Dig up the dirt!','Make matches right next to the dirt to clear it.'],
 crate:['Break the crates!','Make matches right next to a crate to break it. Some take 2 hits.'],
 tied:['Free the leashed toys!','Match a toy on a leash to set it free.'],
 carrot:['Bring the carrots down!','Clear the toys under a carrot so it drops to the bottom.']};
function tryLessons(){const t=T();
 // 1) Level 1: how to swipe
 if(!t.m&&S.li===0){const m=easyMove();if(m&&open('m','do','<b>Swipe to match 3 toys!</b><i>Slide the toy the paw shows you</i>',matchCells(...m).map(crect)))pawSwipe(...m);return}
 // 2) Level 1, right after the first match: goals and moves
 if(!t.g&&S.li===0){const h=document.getElementById('hud4');if(h){const r=h.getBoundingClientRect();
   open('g','info','<b>Collect these toys to win!</b><i>Each swipe uses 1 move. Reach the goal before you run out.</i>',[{left:r.left+4,top:r.top+r.height*.3,right:r.left+r.width*.7,bottom:r.bottom-6}]);return}}
 // 3) obstacles, the first time a level has them
 for(const k of ['dirt','crate','tied','carrot']){if(t['o_'+k])continue;
  const c=allCells().find(c=>k==='tied'?c.p&&c.p.tied:k==='carrot'?c.p&&c.p.carrot:c.b&&c.b.k===k);
  if(c){open('o_'+k,'info',`<b>${OB[k][0]}</b><i>${OB[k][1]}</i>`,[crect(c)]);return}}
 // 4) boosters, from Level 3 on
 if(!t.b&&S.li>=2){const bs=[...document.querySelectorAll('#g2ui .bh')].map(e=>e.getBoundingClientRect());
  if(bs.length&&open('b','info','<b>Stuck? Use a booster!</b><i>Tap one, then follow the tip. You can win more as you play.</i>',bs))return}
 // 5) each special toy, the first time one is on the board
 for(const c of allCells()){const p=c.p;if(!p||!p.sp||p.carrot||p.tied||!SP[p.sp])continue;const k=p.sp=='col'?'row':p.sp;if(t['s_'+k])continue;
  const [a,b]=SP[p.sp];if(open('s_'+k,'do',`<b>${a}</b><i>${b}</i><i class="go">${p.sp=='rainbow'?'Swap it with a toy, or tap it!':'Tap it to set it off!'}</i>`,[crect(c)])){cur.cell=c;cur.p=p;pawTap(c)}return}
 // 6) two special toys side by side: mega combo
 if(!t.c){for(const a of allCells()){if(!a.p||!a.p.sp||a.p.tied)continue;for(const [dr,dc] of [[0,1],[1,0]]){const b=cellAt(a.r+dr,a.c+dc);
   if(b&&b.p&&b.p.sp&&!b.p.tied){if(open('c','do','<b>Mega combo!</b><i>Swipe two special toys together for a giant blast.</i>',[crect(a),crect(b)]))pawSwipe(a,b);return}}}}
}
setInterval(()=>{if(typeof S==='undefined'||!S||!S.cells||typeof SAVE==='undefined')return;
 if(window.frameElement&&window.frameElement.classList.contains('off')){if(cur&&!cur.hidden){hideVis();cur.hidden=true}return}   // only the screen the player is looking at
 if(cur){
  if(cur.kind==='do'){
   // a do-it lesson is learned once the player makes a move (or the special toy is gone)
   const moved=cur.S!==S||S.moves<cur.moves||S.over,gone=cur.p&&cur.cell.p!==cur.p;
   if(moved||gone||(cur.key[0]==='s'&&Date.now()-shownAt>15000)){done(cur.key);close();return}
   if(!still()){hideVis();cur.hidden=true;return}          // board moving or a popup: hide, keep waiting
   if(cur.hidden)close();                                  // board still again, no move made: show it fresh
   else return}
  else{if(cur.S!==S||S.over){close()}return}}
 if(still())tryLessons()},250);
addEventListener('resize',()=>{if(cur&&cur.kind==='do')close()});
})();
