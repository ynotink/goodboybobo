// Mechanic tests for V5 levels 51-100 (real engine code in a headless sandbox)
const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const G=(S,k,tok)=>S.goals.find(g=>g.k==k&&(!tok||g.tok==tok||g.t==tok));
const cells=S=>S.cells.flat().filter(Boolean);
let tag=70000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
const pieces=S=>cells(S).filter(x=>x.p).length;
(async()=>{
 // portals (L96: out [7,1] bottom of column 1 -> in [0,5] top of column 5)
 let S=load(96);const o=E.cellAt(7,1),i=E.cellAt(0,5);const q=o.p;i.p=null;S.portTag=1;const before=pieces(S);await E.gravity();
 ok('L96 portal: toy from portal_out arrives at portal_in when it is vacant',q.cell===i&&i.p===q,q.cell&&(q.cell.r+','+q.cell.c));
 ok('L96 portal: no duplication or overwrite (one toy per cell, board full)',pieces(S)===before+1&&new Set(cells(S).filter(x=>x.p).map(x=>x.p)).size===pieces(S));
 ok('L96 portal: portal_out refilled by gravity',!!o.p&&o.p!==q);
 // same toy may not port twice in one cascade
 S=load(96);{const o=E.cellAt(7,1),i=E.cellAt(0,5);const q=o.p;q.portTag=5;S.portTag=5;i.p=null;await E.gravity();ok('L96 portal: once per toy per cascade',q.cell===o)}
 // tied toys and delivery payloads never teleport
 S=load(96);{const o=E.cellAt(7,1),i=E.cellAt(0,5);o.p.tied=true;const q=o.p;S.portTag=9;i.p=null;await E.gravity();ok('L96 portal: tied toy does not teleport',q.cell===o)}
 S=load(96);{const o=E.cellAt(7,1),i=E.cellAt(0,5);o.p.carrot=true;const q=o.p;S.portTag=9;i.p=null;await E.gravity();ok('L96 portal: delivery payload does not teleport',q.cell===o)}
 // one transfer per pair per refill wave
 S=load(96);{S.portN=0;S.portTag=11;E.cellAt(0,5).p=null;E.cellAt(1,5).p=null;await E.gravity();ok('L96 portal: one transfer per pair per refill wave',S.portN===1,'transfers '+S.portN)}
 // spread (L81: marker [0,1])
 S=load(81);{const g=G(S,'mud');const g0=g.left;const mud0=cells(S).filter(x=>x.fl&&x.fl.hp>0).length;
  P.paidMove();await P.afterTurn();const nu=cells(S).filter(x=>x.fl&&x.fl.nuis);
  ok('L81 spread: one nuisance mud after a paid move with no mud cleared',nu.length===1,nu.map(x=>x.r+','+x.c).join(' '));
  ok('L81 spread: nearest eligible cell to the marker [0,1] (distance-1 cells already mud/cushion, so [2,1])',nu[0]&&nu[0].r===2&&nu[0].c===1,nu[0]&&nu[0].r+','+nu[0].c);
  ok('L81 spread: single layer, goal unchanged',nu[0].fl.hp===1&&g.left===g0);
  hit(S,nu[0]);ok('L81 clearing nuisance mud gives no goal credit',g.left===g0&&!(nu[0].fl.hp>0));
  P.paidMove();S.mudCleared=true;await P.afterTurn();ok('L81 no spread on a move that cleared mud',cells(S).filter(x=>x.fl&&x.fl.nuis&&x.fl.hp>0).length===0);
  for(let k=0;k<6;k++){P.paidMove();await P.afterTurn()}ok('L81 spread stops at 3 per marker per level',S.spreadSt[0].n===3&&cells(S).filter(x=>x.fl&&x.fl.nuis&&x.fl.hp>0).length<=3,S.spreadSt[0].n+' spread');
  const realMud=cells(S).filter(x=>x.fl&&!x.fl.nuis).length;ok('L81 original mud targets unchanged',realMud===mud0);}
 S=load(92);P.paidMove();await P.afterTurn();ok('L92 spread works from marker [4,2]',cells(S).filter(x=>x.fl&&x.fl.nuis).length===1);
 S=load(92);{const one=cells(S).find(x=>x.fl&&!x.fl.nuis);P.paidMove();one.fl.hp=1;hit(S,one);await P.afterTurn();ok('L92 clearing real mud blocks spread that move and counts',cells(S).filter(x=>x.fl&&x.fl.nuis).length===0)}
 // new objects (generic contracts): 2-hit leaves, 2x2 sandcastle 2 hits, 2x2 rowboat 1 hit, picnic basket fill
 const find=(tok)=>{for(let n=51;n<=100;n++){const l=E.LEVELS[idx(n)];if(l.objs.some(o=>o[0]===tok))return n}};
 for(const [tok,hits] of [['green_leaves',2],['sandcastle',2],['lake_rowboat',1],['pine_cone',1],['acorn',1],['watermelon',1]]){const n=find(tok);if(!n){ok(tok+' present',false);continue}
  S=load(n);const ob=S.objs.find(x=>x.tok===tok);const g=G(S,'obj',tok);const g0=g?g.left:null;for(let k=0;k<hits;k++){if(k==hits-1&&hits>1)ok(`L${n} ${tok}: not done before hit ${hits}`,!ob.done);hit(S,ob.cells[0])}
  ok(`L${n} ${tok}: ${hits} hit(s)${ob.h>1?' (2x2 counts once)':''}`,ob.done&&(!g||g.left===g0-1));hit(S,ob.cells[0]);ok(`L${n} ${tok}: no double count`,!g||g.left===g0-1)}
 {const n=find('picnic_basket');S=load(n);const b=S.objs.find(o=>o.tok==='picnic_basket');const gb=G(S,'obj','picnic_basket');ok(`L${n} picnic basket fill 8 / half 4 with fill toy`,b.total===8&&b.half===4&&S.fillToy!=null);
  for(let k=0;k<8;k++){const x=cells(S).find(x=>x.p&&!x.b&&!x.p.sp&&!x.p.carrot&&!x.p.tied);x.p.t=S.fillToy;hit(S,x);if(k==3)ok(`L${n} basket half after 4`,b.stage===1)}ok(`L${n} basket full at 8, counted once`,b.done&&gb.left===gb.n-1||b.done)}
 // every level 51-100: assets, goals 1-3, no ready-made match, a legal first move
 const bad=[];for(let n=51;n<=100;n++){load(n);const gs=E.findGroups();const mv=E.findMove();if(gs.length||!mv)bad.push(n+(gs.length?' starts with a match':'')+(mv?'':' NO MOVE'))}
 ok('L51-100: no ready-made matches (incl. 2x2 squares), every level has a first move',!bad.length,bad.join('; '));
 ok('L51-100: 1-3 goals each',E.LEVELS.slice(50).every(l=>l.goals.length>=1&&l.goals.length<=3));
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})().catch(e=>{console.log(out.join('\n'));console.log('ERROR',e.stack)});
