// Balancing Pass 10 checks: every listed change verified in the live engine state, prefilled bowls, retry, universal delivery chevron
const fs=require('fs');const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const cells=S=>S.cells.flat().filter(Boolean);let tag=150000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
const TOY={R:0,B:1,T:2,G:3,P:4},CU={F:3,C:2,W:1};const pc=t=>t.split(',').map(Number);
(async()=>{
 const spec={};let cur;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass10.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){cur=+m[1];spec[cur]={moves:+m[2],ops:[]};continue}spec[cur].ops.push(l.split(/\s+/))}
  const pX={};let cX;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass11.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){cX=+m[1];pX[cX]=new Set();continue}l.split(/\s+/).slice(1).filter(x=>/^\d+,\d+$/.test(x)).forEach(x=>pX[cX].add(x));const w=l.split(/\s+/)[0];if(w==='goal'||w==='gate')pX[cX].add(w)}
 const later=(n,a,op)=>pX[n]&&(a.some(x=>pX[n].has(x))||((op==='goal'||op==='gate')&&pX[n].has(op)));
  const bad=[];for(const [n,sp] of Object.entries(spec)){const S=load(+n);const lv=L(+n);if(lv.moves!==sp.moves&&!pX[n])bad.push(n+' moves');
  for(const [op,...a] of sp.ops){if(later(+n,a,op))continue;const cl=a[0]&&a[0].includes(',')?E.cellAt(...pc(a[0])):null;
   if(op==='act'&&!(cl&&cl.p&&cl.p.t===TOY[a[1]]))bad.push(n+' act '+a[0]);
   if(op==='toy'&&!(cl&&cl.p&&cl.p.t===TOY[a[2]]))bad.push(n+' toy '+a[0]);
   if(op==='icemv'){const f=E.cellAt(...pc(a[0])),t=E.cellAt(...pc(a[1]));if(f.ice&&f.ice.hp>0||!(t.ice&&t.ice.hp===1))bad.push(n+' icemv '+a.join('>'))}
   if(op==='ice1'&&!(cl.ice&&cl.ice.hp===1))bad.push(n+' ice1 '+a[0]);
   if(op==='mudmv'){const f=E.cellAt(...pc(a[0])),t=E.cellAt(...pc(a[1]));if(f.fl&&f.fl.hp>0||!(t.fl&&t.fl.hp===1))bad.push(n+' mudmv '+a.join('>'))}
   if(op==='mud1'&&!(cl.fl&&cl.fl.hp===1))bad.push(n+' mud1 '+a[0]);
   if(op==='cush'&&!(cl.b&&cl.b.k==='cushion'&&cl.b.hp===CU[a[2]]))bad.push(n+' cush '+a[0]+' hp '+(cl.b&&cl.b.hp));
   if(op==='crated'&&!((cl.b&&cl.b.k==='crate'&&cl.b.hp===1)||(cl.b&&cl.b.k==='lock'&&cl.b.under&&cl.b.under.k==='crate'&&cl.b.under.hp===1)))bad.push(n+' crated '+a[0]);
   if(op==='gate'&&S.regions[0].n!==+a[1])bad.push(n+' gate');
   if(op==='fence'&&lv.fences.some(f=>JSON.stringify(f.slice().sort())===JSON.stringify([pc(a[0]),pc(a[1])].sort())))bad.push(n+' fence '+a.join('-'));
   if(op==='objmv'){const o=S.objs.find(o=>o.tok===a[0]&&o.r===pc(a[2])[0]&&o.c===pc(a[2])[1]);const fr=E.cellAt(...pc(a[1]));if(!o||!(fr.p&&fr.p.t===TOY[a[3]]))bad.push(n+' objmv '+a[0])}
   if(op==='crate2toy'&&!(cl.p&&cl.p.t===TOY[a[1]]&&!cl.b))bad.push(n+' crate2toy');
   if(op==='payloadmv'){const t=E.cellAt(...pc(a[1])),f=E.cellAt(...pc(a[0]));if(!(t.p&&t.p.carrot)||!(f.p&&f.p.t===TOY[a[2]]))bad.push(n+' payloadmv')}
   if(op==='icerm'&&cl.ice&&cl.ice.hp>0)bad.push(n+' icerm '+a[0]);
   if(op==='mudrm'&&cl.fl&&cl.fl.hp>0)bad.push(n+' mudrm '+a[0]);
   if(op==='goal'&&S.goals.find(g=>g.k===a[0]).n!==+a[2])bad.push(n+' goal '+a[0]);
   if(op==='noicegoal'&&S.goals.some(g=>g.k==='ice'))bad.push(n+' ice goal');
   if(op==='blockrm'&&!(cl.p&&cl.p.t===TOY[a[1]]&&(!cl.b||(cl.b.k==='lock'&&!cl.b.under))))bad.push(n+' blockrm');
   if(op==='chkdmg'&&!(cl.b&&cl.b.k==='crate'&&cl.b.hp===1))bad.push(n+' chkdmg');
   if(op==='keygoal'&&!(S.lv.keyGoal===a[0]&&S.lv.keyImg===a[1]))bad.push(n+' keygoal');
   if(op==='noprefill'&&S.lv.fillInit)bad.push(n+' prefill');
   if(op==='deliver'){const o=E.cellAt(...pc(a[1])),old=E.cellAt(...pc(a[0]));const ex=pc(a[3]);if(!(o.p&&o.p.carrot)||!(old.p&&old.p.t===TOY[a[2]])||S.lv.exitCells[0].join()!==ex.join()||S.lv.pathCells[0].join()!==a[1]||S.lv.pathCells[S.lv.pathCells.length-1].join()!==a[3])bad.push(n+' deliver')}
   if(op==='cushto'&&!((cl.b&&cl.b.k==='cushion'&&cl.b.hp===CU[a[1]])||(cl.b&&cl.b.k==='lock'&&cl.b.under&&cl.b.under.k==='cushion'&&cl.b.under.hp===CU[a[1]])))bad.push(n+' cushto '+a[0]+' hp '+(cl.b&&cl.b.hp));
   if(op==='objact'){const o=S.objs.find(o=>o.tok===a[0]&&o.r===pc(a[2])[0]&&o.c===pc(a[2])[1]);const fr=E.cellAt(...pc(a[1]));if(!o||!(fr.p&&fr.p.t===TOY[a[3]]))bad.push(n+' objact')}
   if(op==='prefill'){const o=S.objs.find(o=>o.r===pc(a[0])[0]&&o.c===pc(a[0])[1]);if(!(o&&o.fill===+a[1]&&o.stage===1))bad.push(n+' prefill '+a[0])}}}
 ok(`Pass 10: all ${Object.keys(spec).length} levels — every listed change present in the live engine state`,!bad.length,bad.join('; '));




 const regions=S=>{const act=new Set(cells(S).map(x=>x.r+','+x.c));const seen=new Set();let k=0;for(const q of act){if(seen.has(q))continue;k++;const st=[q];seen.add(q);while(st.length){const [r,c]=st.pop().split(',').map(Number);for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const z=(r+dr)+','+(c+dc);if(act.has(z)&&!seen.has(z)){seen.add(z);st.push(z)}}}}return k};
 // L390 staged finale
 {let S=load(390);const R=S.regions[0];const pt=S.portals[0];const g=S.goals.find(g=>g.k==='piece'&&g.t===0);
  ok('L390 portal_out [2,2] / portal_in [5,4] kept; arrival inside the locked gate; gate 12 red, overall red goal 17; key/footprint unchanged',pt.outC===E.cellAt(2,2)&&pt.inC===E.cellAt(5,4)&&R.cells.includes(pt.inC)&&R.n===12&&g.n===17&&S.goals.find(x=>x.tok==='firefly_jar').n===7);
  const q=pt.outC.p;S.portTag=1;S.portN=0;await E.gravity();ok('L390 no transfer while the arrival gate is locked',S.portN===0&&q.cell===pt.outC);
  for(let k=0;k<12;k++){const x=cells(S).find(x=>x.p&&!x.b&&!x.p.sp&&!x.key&&!R.cells.includes(x));x.p.t=0;S.tag=++tag;E.goalHit('piece',0,x);x.p=null}
  await E.gravity();ok('L390 12 red balls queue the unlock (overall red goal still counting toward 17)',S.unlockQ.length===1&&g.left===5);await P.preGravity();ok('L390 gate opens',R.open);
  const q2=pt.outC.p;pt.inC.p=null;const before=cells(S).filter(x=>x.p).length;S.portTag=2;S.portN=0;await E.gravity();
  ok('L390 after unlocking, the portal transfers under the normal refill rules, no duplication, no goal credit',q2.cell===pt.inC&&S.portN===1&&cells(S).filter(x=>x.p).length===before+1&&g.left===5)}
 {const S=load(365);ok('L365 still three physically separate regions; both portal pairs kept',regions(S)===3&&S.portals.length===2)}
 {const S=load(395);const tb=S.objs.filter(o=>o.tok==='taped_box');ok('L395 taped box moved to [4,5] (no duplicate: 4 boxes, goal 4), [5,6] gold; two separate regions; portal [2,2]>[5,1] kept',tb.length===4&&tb.some(o=>o.r===4&&o.c===5)&&!tb.some(o=>o.r===5&&o.c===6)&&E.cellAt(5,6).p.t===3&&regions(S)===2&&JSON.stringify(S.lv.portals[0].slice(0,2))==='[[2,2],[5,1]]'&&S.goals.find(g=>g.tok==='taped_box').n===4)}
 {const S=load(356);const l=S.lv;ok('L356 cake-slice payload now starts at [5,4], route [5,4]-[7,4], exit [7,4]; two fixed cake slices kept',E.cellAt(5,4).p&&E.cellAt(5,4).p.carrot&&l.pathCells.map(x=>x.join()).join(' ')==='5,4 6,4 7,4'&&l.exitCells[0].join()==='7,4'&&S.objs.filter(o=>o.tok==='cake_slice').length===2)}
 {const l=L(382);ok('L382 ring origin [1,4] and exit [6,4] unchanged',l.grid[1][4]==='K'&&l.exitCells[0].join()==='6,4')}
 {const l=L(399);ok('L399 bound house-key marker [0,2] kept; gate still 17 purple with key',l.keys[0][0]===0&&l.keys[0][1]===2&&l.keyGoal==='house_key'&&l.regions[0].n===17&&l.regions[0].key)}
 {const l=L(360);ok('L360 gate 12 purple (goal 15), key dependency kept',l.regions[0].n===12&&l.regions[0].key&&l.goals.find(g=>g.k==='piece').n===15)}
 {const t={346:['ice',10],352:['ice',10],354:['ice',18],361:['ice',7],365:['mud',10],366:['ice',11],367:['ice',7],378:['mud',14],381:['ice',12],383:['mud',15],384:['ice',12],388:['ice',16],389:['mud',13],394:['mud',12],396:['ice',16]};const b=[];
  for(const [n,[k,v]] of Object.entries(t)){if(pX[n]&&pX[n].has('goal'))continue;const l=L(+n);const cnt=k==='ice'?l.ice.length:l.floor.length;if(l.goals.find(g=>g.k===k).n!==v||cnt!==v)b.push(n)}ok('Pass 10 revised ice/mud goals equal the overlays on the board',!b.length,b.join(','))}
 {const l=[235,267].map(L);ok('L235 locked at 32, L267 at 31',l[0].moves===32&&l[1].moves===31)}
 {const b2=[];for(let n=1;n<=E.LEVELS.length;n++){const l=L(n);for(const k of ['ice','mud']){const g=l.goals.find(g=>g.k===k);const cnt=k==='ice'?l.ice.length:l.floor.length;if(g&&cnt!==g.n)b2.push(n+' '+k)}const gc=l.goals.find(g=>g.k==='crate');if(gc&&l.rows.join('').split('C').length-1!==gc.n)b2.push(n+' crate');for(const g of l.goals.filter(g=>g.k==='obj')){const f=l.objs.filter(o=>o[0]===g.tok).length+(l.payload===g.tok?(l.grid.join('').split('K').length-1):0)+(l.keyGoal===g.tok?l.keys.length:0);if(f!==g.n)b2.push(n+' '+g.tok)}}
  ok('All levels: every objective attainable on the board',!b2.length,b2.join('; '))}
 {const b3=[];for(let n=1;n<=E.LEVELS.length;n++){load(n);if(E.findGroups().length||!E.findMove())b3.push(n)}ok('All levels: zero starting matches (incl. 2x2) and a legal opening move',!b3.length,b3.join(','))}
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})().catch(e=>{console.log(out.join('\n'));console.log('ERROR',e.stack)});
