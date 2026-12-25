// Balancing Pass 3: clarified portal and spread rules + pass-3 level data (real engine code, headless)
const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const cells=S=>S.cells.flat().filter(Boolean);let tag=90000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
const goalsSnap=S=>JSON.stringify(S.goals.map(g=>g.left));
(async()=>{
 let S=load(61);{const inC=E.cellAt(5,4),ab=E.cellAt(4,4),o=E.cellAt(2,2);const A=ab.p,Q=o.p;Q.sp='row';inC.p=null;S.portTag=1;const g0=goalsSnap(S);await E.gravity();
  ok('L61 interior portal_in: portal has priority over the toy directly above',Q.cell===inC&&A.cell===ab,(Q.cell.r+','+Q.cell.c)+' / above '+(A.cell.r+','+A.cell.c));
  ok('L61 teleported toy keeps colour and special',Q.sp==='row');ok('L61 transfer gives no goal credit or damage',goalsSnap(S)===g0);
  ok('L61 departing portal_out refilled normally',!!o.p&&o.p!==Q)}
 S=load(61);{const inC=E.cellAt(5,4),ab=E.cellAt(4,4),o=E.cellAt(2,2);const A=ab.p;o.p.tied=true;inC.p=null;S.portTag=2;await E.gravity();
  ok('L61 no eligible portal toy: ordinary gravity from above fills portal_in',A.cell===inC&&!!ab.p&&ab.p!==A)}
 S=load(61);{S.portN=0;S.portTag=3;await E.gravity();ok('L61 occupied portal_in is never overwritten',S.portN===0)}
 S=load(72);{const inC=E.cellAt(5,4),o=E.cellAt(2,2),hi=E.cellAt(2,4);const H=hi.p,Q=o.p;inC.p=null;S.portTag=4;await E.gravity();
  ok('L72 portal_in [5,4] (top of lower section) receives from [2,2]',Q.cell===inC);ok('L72 cells above the holes are not its gravity source',H.cell===hi);
  ok('L72 portal_out [2,2] refilled from its own section',!!o.p&&o.p!==Q)}
 S=load(72);{const inC=E.cellAt(5,4),o=E.cellAt(2,2),hi=E.cellAt(2,4);const H=hi.p;o.p.tied=true;inC.p=null;S.portTag=5;await E.gravity();
  ok('L72 no eligible portal toy: [5,4] refilled as a section top, upper toys stay',H.cell===hi&&!!inC.p&&inC.p!==H)}
 S=load(72);{const a=E.cellAt(6,2),b=E.cellAt(6,3);const ta=a.p.t,tb=b.p.t;a.p.t=tb;b.p.t=ta;const g=E.findGroups();a.p.t=ta;b.p.t=tb;
  ok('L72 activated [6,1]=red, [6,2]=green; opening swap [6,2]<->[6,3] makes the red match',E.cellAt(6,1).p.t===0&&ta===2&&g.length>0)}
 // spread safeguards (L81 marker [0,1])
 S=load(81);{const gm=E.cellAt(0,2);gm.fl.hp=0;P.paidMove();await P.afterTurn();const nu=cells(S).filter(x=>x.fl&&x.fl.nuis);
  ok('L81 spread never lands on an original goal-mud cell, even cleaned',nu.length===1&&!(nu[0].r===0&&nu[0].c===2)&&!S.lv.floor.some(f=>f[0]===nu[0].r&&f[1]===nu[0].c),nu.map(x=>x.r+','+x.c).join());
  const first=nu[0];hit(S,first);P.paidMove();S.mudCleared=false;await P.afterTurn();const nu2=cells(S).filter(x=>x.fl&&x.fl.nuis&&x.fl.hp>0);
  ok('L81 a used nuisance cell is never spread onto again',nu2.length===1&&nu2[0]!==first,nu2.map(x=>x.r+','+x.c).join())}
 S=load(81);{const two=cells(S).find(x=>x.fl&&x.fl.hp===2&&!x.fl.nuis);P.paidMove();hit(S,two);await P.afterTurn();
  ok('L81 removing one mud layer (not the whole cell) blocks spread that move',two.fl.hp===1&&cells(S).filter(x=>x.fl&&x.fl.nuis).length===0)}
 S=load(81);{for(let k=0;k<10;k++){P.paidMove();await P.afterTurn()}ok('L81 at most 3 successful placements per marker',S.spreadN===3)}
 // pass-3 level data
 const L=n=>E.LEVELS[idx(n)];
 ok('L79/L82/L89 gate requirements 10/10/10, goals 14/14/13',L(79).regions[0].n===10&&L(82).regions[0].n===10&&L(89).regions[0].n===10&&L(79).goals[0].n===14&&L(82).goals[0].n===14&&L(89).goals[0].n===13);
 S=load(89);ok('L89 crates [0,4] and [1,3] start damaged (1 hit), key still required',E.cellAt(0,4).b.hp===1&&E.cellAt(1,3).b.hp===1&&S.regions[0].needKey);
 ok('Pass 3 ice relocations keep every ice objective (L67 11, L83 11, L96 11)',[67,83,96].every(n=>L(n).ice.length===11&&L(n).goals.find(g=>g.k==='ice').n===11));
 S=load(92);ok('L92 cells [5,5]-[5,7] active and seeded gold/gold/blue',E.cellAt(5,5).p.t===3&&E.cellAt(5,6).p.t===3&&E.cellAt(5,7).p.t===1);
 const mv={52:22,61:22,63:28,67:26,69:24,71:25,72:26,74:29,77:29,78:23,79:29,81:24,82:27,83:31,85:28,89:30,91:22,92:32,93:31,95:26,96:32,97:30,99:29,100:30};
 ok('Pass 3+4 move limits set',Object.entries(mv).every(([n,m])=>L(+n).moves===m),Object.entries(mv).filter(([n,m])=>L(+n).moves!==m).join(' '));
 const bad=[];for(let n=1;n<=100;n++){load(n);if(E.findGroups().length||!E.findMove())bad.push(n)}
 ok('L1-100: no starting matches (incl. 2x2) and a legal opening move',!bad.length,bad.join(','));
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})().catch(e=>{console.log(out.join('\n'));console.log('ERROR',e.stack)});
