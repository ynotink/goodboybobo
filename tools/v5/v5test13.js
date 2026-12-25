// Balancing Pass 8 checks: every listed change verified in the live engine state, prefilled bowls, retry, universal delivery chevron
const P13=(()=>{const m={};let c;for(const raw of require('fs').readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass13.txt','utf8').split('\n')){const l=raw.trim();if(!l)continue;const h=l.match(/^L(\d+)\s+(\d+)$/);if(h){c=h[1];m[c]=new Set(['moves']);continue}const w=l.split(/\s+/);if(w[0]==='goal')m[c].add('goal');w.slice(1).filter(x=>/^\d+,\d+$/.test(x)).forEach(x=>m[c].add(x))}return m})();
const late13=e=>{const w=e.split(' ');const s=P13[w[0]];return !!s&&(s.has(w[1])||s.has(w[2])||(w[1]==='goal'&&s.has('goal')))};

const fs=require('fs');const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const cells=S=>S.cells.flat().filter(Boolean);let tag=150000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
const TOY={R:0,B:1,T:2,G:3,P:4},CU={F:3,C:2,W:1};const pc=t=>t.split(',').map(Number);
(async()=>{
 const spec={};let cur;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass8.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){cur=+m[1];spec[cur]={moves:+m[2],ops:[]};continue}spec[cur].ops.push(l.split(/\s+/))}
  const p9={};let c9;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass9.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){c9=+m[1];p9[c9]=new Set();continue}l.split(/\s+/).slice(1).filter(x=>/^\d+,\d+$/.test(x)).forEach(x=>p9[c9].add(x));const w=l.split(/\s+/)[0];if(w==='goal'||w==='gate')p9[c9].add(w)}
 const later=(n,a,op)=>p9[n]&&(a.some(x=>p9[n].has(x))||((op==='goal'||op==='gate')&&p9[n].has(op)));
 const bad=[];for(const [n,sp] of Object.entries(spec)){const S=load(+n);const lv=L(+n);if(lv.moves!==sp.moves&&!p9[n])bad.push(n+' moves');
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
   if(op==='blockrm'&&!(cl.p&&cl.p.t===TOY[a[1]]&&!cl.b))bad.push(n+' blockrm');
   if(op==='chkdmg'&&!(cl.b&&cl.b.k==='crate'&&cl.b.hp===1))bad.push(n+' chkdmg');
   if(op==='keygoal'&&!(S.lv.keyGoal===a[0]&&S.lv.keyImg===a[1]))bad.push(n+' keygoal');
   if(op==='noprefill'&&S.lv.fillInit)bad.push(n+' prefill');
   if(op==='deliver'){const o=E.cellAt(...pc(a[1])),old=E.cellAt(...pc(a[0]));const ex=pc(a[3]);if(!(o.p&&o.p.carrot)||!(old.p&&old.p.t===TOY[a[2]])||S.lv.exitCells[0].join()!==ex.join()||S.lv.pathCells[0].join()!==a[1]||S.lv.pathCells[S.lv.pathCells.length-1].join()!==a[3])bad.push(n+' deliver')}
   if(op==='prefill'){const o=S.objs.find(o=>o.r===pc(a[0])[0]&&o.c===pc(a[0])[1]);if(!(o&&o.fill===+a[1]&&o.stage===1))bad.push(n+' prefill '+a[0])}}}
 ok(`Pass 8: all ${Object.keys(spec).length} levels — every listed change present in the live engine state (cells changed again by Pass 9 are checked by the Pass 9 suite)`,!bad.filter(e=>!late13(e)).length,bad.filter(e=>!late13(e)).join('; '));


 // L282: three separate regions, two independent portal pairs, no duplication
 {const S=load(282);const act=new Set(cells(S).map(x=>x.r+','+x.c));const seen=new Set();let comps=0;for(const k of act){if(seen.has(k))continue;comps++;const st=[k];seen.add(k);while(st.length){const [r,c]=st.pop().split(',').map(Number);for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const q=(r+dr)+','+(c+dc);if(act.has(q)&&!seen.has(q)){seen.add(q);st.push(q)}}}}
  ok('L282 the board is still three physically separate regions',comps===3,comps+' regions');
  ok('L282 both portal pairs kept with their IDs (1: [7,4]>[0,1], 2: [2,1]>[0,7])',JSON.stringify(S.lv.portals)==='[[[7,4],[0,1],"1"],[[2,1],[0,7],"2"]]'&&S.portals.length===2);
  for(const [k,pt] of S.portals.entries()){const S2=load(282);const p2=S2.portals[k];const q=p2.outC.p;p2.inC.p=null;const before=cells(S2).filter(x=>x.p).length;S2.portTag=50+k;S2.portN=0;await E.gravity();
   ok(`L282 portal pair ${p2.id} transfers into its own arrival cell (max one transfer per pair per wave), no duplication`,q.cell===p2.inC&&S2.portN>=1&&S2.portN<=2&&cells(S2).filter(x=>x.p).length===before+1&&new Set(cells(S2).filter(x=>x.p).map(x=>x.p)).size===before+1)}}
 // L291 prefilled bowls
 {let S=load(291);const bw=S.objs.filter(o=>o.tok==='food_bowl');const g=S.goals.find(g=>g.tok==='food_bowl');
  ok('L291 all eight bowls start 3/6, total remaining fuel 24, no starting credit',bw.length===8&&bw.every(o=>o.fill===3&&o.stage===1)&&bw.reduce((a,o)=>a+o.total-o.fill,0)===24&&g.left===8);
  const o=bw[0];for(let k=0;k<3;k++)P.fuel(o.cells[0]);ok('L291 a bowl completes after 3 more and counts once',o.done&&g.left===7);
  S=load(291);ok('L291 Retry restores all eight bowls to 3/6',S.objs.filter(o=>o.tok==='food_bowl').every(o=>o.fill===3)&&S.goals.find(g=>g.tok==='food_bowl').left===8)}
 // revised totals
 {const t={238:['ice',8],247:['ice',13],254:['ice',14],272:['ice',20],279:['ice',20],284:['mud',22],286:['mud',11]};const b=[];
  for(const [n,[k,v]] of Object.entries(t)){const l=L(+n);const cnt=k==='ice'?l.ice.length:l.floor.length;if(l.goals.find(g=>g.k===k).n!==v||cnt!==v)b.push(n)}ok('Pass 8 revised ice/mud goals equal the overlays on the board',!b.length,b.join(','))}
 {const b2=[];for(let n=1;n<=300;n++){const l=L(n);for(const k of ['ice','mud']){const g=l.goals.find(g=>g.k===k);const cnt=k==='ice'?l.ice.length:l.floor.length;if(g&&cnt!==g.n)b2.push(n+' '+k)}const gc=l.goals.find(g=>g.k==='crate');if(gc&&l.rows.join('').split('C').length-1!==gc.n)b2.push(n+' crate');for(const g of l.goals.filter(g=>g.k==='obj')){const f=l.objs.filter(o=>o[0]===g.tok).length+(l.payload===g.tok?(l.grid.join('').split('K').length-1):0)+(l.keyGoal===g.tok?l.keys.length:0);if(f!==g.n)b2.push(n+' '+g.tok)}
   if(l.payload){const k=[];l.grid.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch==='K')k.push([r,c])}));for(const [r,c] of k){if(!l.exitCells.some(e=>e[1]===c))b2.push(n+' payload lane')}}}
  ok('L1-300: every objective attainable on the board; every delivery origin shares a column with its exit',!b2.length,b2.join('; '))}
 {const b3=[];for(let n=1;n<=300;n++){load(n);if(E.findGroups().length||!E.findMove())b3.push(n)}ok('L1-300: zero starting matches (incl. 2x2) and a legal opening move',!b3.length,b3.join(','))}
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})().catch(e=>{console.log(out.join('\n'));console.log('ERROR',e.stack)});
