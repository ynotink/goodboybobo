// Levels 351-400 checks (real engine code, headless)
const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const cells=S=>S.cells.flat().filter(Boolean);let tag=120000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
const G=(S,k,tok)=>S.goals.find(g=>g.k==k&&(!tok||g.tok==tok));
(async()=>{
 ok('levels 351-400 loaded in order',[...Array(50)].every((_,i)=>L(351+i)&&L(101+i).n===101+i));
 const find=tok=>{for(let n=351;n<=400;n++)if(L(n).objs.some(o=>o[0]===tok))return n};
 const CON=require('/home/claude/ans/z/campaign/mechanic_contracts.json');const toks=[...new Set(E.LEVELS.slice(350,400).flatMap(l=>l.objs.map(o=>o[0])))].filter(t=>CON[t]&&CON[t].mode==='adjacent_fixed');
 for(const [tok,hits] of toks.map(t=>[t,CON[t].hits])){
  const n=find(tok);if(!n){ok(tok+' present in 351-400',false);continue}const S=load(n);const ob=S.objs.find(x=>x.tok===tok);const g=G(S,'obj',tok);const g0=g?g.left:null;
  for(let k=0;k<hits;k++){if(k===hits-1&&hits>1)ok(`L${n} ${tok}: still there before hit ${hits}`,!ob.done);hit(S,ob.cells[0])}
  ok(`L${n} ${tok}: ${hits} hit(s)${ob.h>1?' (2x2 counts once)':''}`,ob.done&&(!g||g.left===g0-1));hit(S,ob.cells[0]);ok(`L${n} ${tok}: no double count`,!g||g.left===g0-1)}
 {const n=find('cookie_jar');const S=load(n);const b=S.objs.find(o=>o.tok==='cookie_jar');ok(`L${n} cookie jars fill 8 / half 4 with a fill toy`,b.total===8&&b.half===4&&S.fillToy!=null);
  const sum=()=>S.objs.filter(o=>o.tok==='cookie_jar').reduce((a,o)=>a+o.fill,0);const f0=sum();for(let k=0;k<6;k++){const x=cells(S).find(x=>x.p&&!x.b&&!x.p.sp&&!x.p.carrot&&!x.p.tied);x.p.t=S.fillToy;hit(S,x)}
  ok(`L${n} six fill toys add exactly 6 fill to the nearest unfinished baskets`,sum()===f0+6,f0+' -> '+sum())}
 for(const n of [355,365,389,390,395]){const S=load(n);ok(`L${n} every portal pair (${S.portals.length}) resolves to two active cells`,S.portals.length>=1&&S.portals.length===S.lv.portals.length&&S.portals.every(q=>q.outC&&q.inC));
  const pt=S.portals[0];if(pt.inC.b&&pt.inC.b.k==='lock'){const q=pt.outC.p;S.portTag=7;S.portN=0;await E.gravity();ok(`L${n} portal arrival [${pt.inC.r},${pt.inC.c}] is inside a locked gate: no transfer while locked (reported)`,S.portN===0&&q.cell===pt.outC)}else if(pt.inC.p&&!pt.outC.b){const q=pt.outC.p;pt.inC.p=null;S.portTag=7;await E.gravity();ok(`L${n} portal transfers into a vacant arrival cell`,q&&q.cell===pt.inC)}}
 for(const n of [357,363,378]){const S=load(n);P.paidMove();await P.afterTurn();ok(`L${n} spread places one nuisance mud`,cells(S).filter(x=>x.fl&&x.fl.nuis).length===1)}
 for(const n of [356,382]){const S=load(n);ok(`L${n} delivery payload, path and exit present`,S.lv.payload&&S.lv.exitCells.length>0&&S.cells.flat().some(x=>x&&x.p&&x.p.carrot))}
 const bad=[];for(let n=351;n<=400;n++){load(n);if(E.findGroups().length||!E.findMove())bad.push(n)}
 ok('L351-400: no starting matches (incl. 2x2) and a legal opening move',!bad.length,bad.join(','));
 const ov=[];for(let n=351;n<=400;n++){const l=L(n);const gi=l.goals.find(g=>g.k==='ice'),gm=l.goals.find(g=>g.k==='mud');if(gi&&l.ice.length!==gi.n)ov.push(n+' ice');if(gm&&l.floor.length!==gm.n)ov.push(n+' mud');if(l.goals.length<1||l.goals.length>3)ov.push(n+' goals')}
 ok('L351-400: goal counts match their overlays, 1-3 goals each',!ov.length,ov.join(','));
 {const bad=[];for(let n=1;n<=400;n++){const l=L(n);const g=l.goals.find(g=>g.k==='crate');const cnt=l.rows.join('').split('C').length-1;if(g&&cnt!==g.n)bad.push(n+': '+cnt+'/'+g.n)}
  ok('L1-400: every crate goal equals the crates on the board (crates listed as objects become crate blockers)',!bad.length,bad.join('; '))}
 {const b=[];for(let n=1;n<=400;n++){const l=L(n);for(const g of l.goals.filter(g=>g.k==='obj')){const f=l.objs.filter(o=>o[0]===g.tok).length+(l.payload===g.tok?(l.grid.join('').split('K').length-1):0)+(l.keyGoal===g.tok?l.keys.length:0);if(f!==g.n)b.push(n+' '+g.tok+' '+f+'/'+g.n)}for(const g of l.goals.filter(g=>g.k==='cushion')){const f=l.rows.join('').replace(/[^Uuv]/g,'').length;if(f!==g.n)b.push(n+' cushion '+f+'/'+g.n)}}
  ok('L1-400: every object and cushion goal is attainable on the board (bound key markers count as their key objective)',!b.length,b.join('; '))}
 {const S=load(377);const kc=S.cells.flat().find(x=>x&&x.key);const g=S.goals.find(g=>g.tok==='house_key');S.tag=999001;E.damage(kc);ok('L377 bound key marker (house_key_ready) gives exactly one house-key credit',S.lv.keyImg==='house_key_ready'&&!!g&&g.left===g.n-1)}
 {const S=load(399);const kc=S.cells.flat().find(x=>x&&x.key);const g=S.goals.find(g=>g.tok==='house_key');S.tag=999002;E.damage(kc);ok('L399 bound key marker gives exactly one house-key credit',S.lv.keyImg==='house_key_ready'&&!!g&&g.left===g.n-1)}
 {const ci=JSON.parse(require('fs').readFileSync('/home/claude/ans/z/campaign/chapter_index.json','utf8'));ok('Levels 351 and 400 map to chapters 36 Sweet Tooth and 40 Moving Day',P.chapter(L(351).ch).n===ci[35].name&&ci[35].name==='Sweet Tooth'&&P.chapter(L(400).ch).n==='Moving Day')}
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})().catch(e=>{console.log(out.join('\n'));console.log('ERROR',e.stack)});
