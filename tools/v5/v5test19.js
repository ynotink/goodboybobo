// Balancing Pass 11 checks: every listed change verified in the live engine state, L356 delivery geometry, gates, contracts kept
const P13=(()=>{const m={};let c;for(const raw of require('fs').readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass13.txt','utf8').split('\n')){const l=raw.trim();if(!l)continue;const h=l.match(/^L(\d+)\s+(\d+)$/);if(h){c=h[1];m[c]=new Set(['moves']);continue}const w=l.split(/\s+/);if(w[0]==='goal')m[c].add('goal');w.slice(1).filter(x=>/^\d+,\d+$/.test(x)).forEach(x=>m[c].add(x))}return m})();
const late13=e=>{const w=e.split(' ');const s=P13[w[0]];return !!s&&(s.has(w[1])||s.has(w[2])||(w[1]==='goal'&&s.has('goal')))};

const fs=require('fs');const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const cells=S=>S.cells.flat().filter(Boolean);let tag=150000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
const TOY={R:0,B:1,T:2,G:3,P:4},CU={F:3,C:2,W:1};const pc=t=>t.split(',').map(Number);
(async()=>{
 const spec={};let cur;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass11.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){cur=+m[1];spec[cur]={moves:+m[2],ops:[]};continue}spec[cur].ops.push(l.split(/\s+/))}
  const pX={};let cX;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass12.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){cX=+m[1];pX[cX]=new Set();continue}l.split(/\s+/).slice(1).filter(x=>/^\d+,\d+$/.test(x)).forEach(x=>pX[cX].add(x));const w=l.split(/\s+/)[0];if(w==='goal'||w==='gate')pX[cX].add(w)}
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
   if(op==='cush2toy'&&!(cl.p&&cl.p.t===TOY[a[2]]&&!cl.b))bad.push(n+' cush2toy '+a[0]);
   if(op==='gatet'&&S.regions.find(R=>R.t===TOY[a[0]]).n!==+a[2])bad.push(n+' gatet '+a[0]);
   if(op==='prefill'){const o=S.objs.find(o=>o.r===pc(a[0])[0]&&o.c===pc(a[0])[1]);if(!(o&&o.fill===+a[1]&&o.stage===1))bad.push(n+' prefill '+a[0])}}}
 ok(`Pass 11: all ${Object.keys(spec).length} levels — every listed change present in the live engine state`,!bad.filter(e=>!late13(e)).length,bad.filter(e=>!late13(e)).join('; '));
 const pre=(()=>{const s=fs.readFileSync('/tmp/campaign_v5_pre11.js','utf8');const i=s.indexOf('levels:')+7;let d=0,j=i;for(;j<s.length;j++){if(s[j]==='[')d++;else if(s[j]===']'){d--;if(!d)break}}return JSON.parse(s.slice(i,j+1))})();
 const cnt=o=>{const m={};o.forEach(x=>m[x[0]]=(m[x[0]]||0)+1);return JSON.stringify(Object.keys(m).sort().map(k=>k+m[k]))};
 // contracts kept on every adjusted level
 {const b=[];for(const n of Object.keys(spec).map(Number)){const a=pre[n-1],z=L(n);
   if(cnt(a.objs)!==cnt(z.objs))b.push(n+' objects');
   if(JSON.stringify(a.regions.map(R=>[R.cells,R.t,R.key]))!==JSON.stringify(z.regions.map(R=>[R.cells,R.t,R.key])))b.push(n+' gate cells/key');
   if(JSON.stringify(a.portals||[])!==JSON.stringify(z.portals||[])||JSON.stringify(a.spread||[])!==JSON.stringify(z.spread||[]))b.push(n+' portal/spread');
   if((a.payload||'')!==(z.payload||'')||(n!==356&&JSON.stringify([a.exitCells,a.pathCells])!==JSON.stringify([z.exitCells,z.pathCells])))b.push(n+' delivery');
   if(JSON.stringify(a.keys||[])!==JSON.stringify(z.keys||[])||a.keyGoal!==z.keyGoal)b.push(n+' key');
   if(JSON.stringify(a.dispensers||[])!==JSON.stringify(z.dispensers||[])||JSON.stringify(a.launchers||[])!==JSON.stringify(z.launchers||[]))b.push(n+' dispenser/launcher');
   for(const g of a.goals){const h=z.goals.find(x=>x.k===g.k&&x.tok===g.tok&&x.t===g.t);if(!h)b.push(n+' goal missing '+g.k)}
   if(JSON.stringify((a.objs||[]).filter(o=>o[7]==='fill'))!==JSON.stringify((z.objs||[]).filter(o=>o[7]==='fill')))b.push(n+' fill contract')}
  ok('All 37 adjusted levels: object counts, gate footprints/colours/keys, portals, spread, deliveries, keys, dispensers, fill contracts and goal kinds unchanged',!b.length,b.join('; '))}
 // L356 delivery geometry
 {let S=load(356);const g=S.objs.filter(o=>o.tok==='gummy');const row7=[0,1,2,3,4,5,6,7].map(c=>E.cellAt(7,c));
  ok('L356 gummy moved [5,5]>[4,5] (3 gummies, 2 fixed cake slices + 1 delivery, cookie jar kept); [5,5] green, [6,6] gold, [7,7] blue',g.length===3&&g.some(o=>o.r===4&&o.c===5)&&!g.some(o=>o.r===5&&o.c===5)&&S.objs.filter(o=>o.tok==='cake_slice').length===2&&S.objs.some(o=>o.tok==='cookie_jar')&&E.cellAt(5,5).p.t===2&&E.cellAt(6,6).p.t===3&&E.cellAt(7,7).p.t===1&&!E.cellAt(6,6).b&&!E.cellAt(7,7).b);
  ok('L356 origin [5,4], route [5,4]-[7,4], exit [7,4] unchanged',E.cellAt(5,4).p&&E.cellAt(5,4).p.carrot&&S.lv.pathCells.map(x=>x.join()).join(' ')==='5,4 6,4 7,4'&&S.lv.exitCells[0].join()==='7,4');
  const win=[[2,3,4],[3,4,5],[4,5,6]].filter(w=>w.every(c=>row7[c]&&row7[c].p&&!row7[c].b));
  ok('L356 full bottom row active (8 cells, no blockers); 3 different horizontal 3-match windows now pass through the exit [7,4]',row7.every(x=>x&&x.p&&!x.b)&&win.length===3,win.length+' windows');
  ok('L356 non-objective mud [6,0],[1,7] removed, toys kept',!(E.cellAt(6,0).fl&&E.cellAt(6,0).fl.hp>0)&&!(E.cellAt(1,7).fl&&E.cellAt(1,7).fl.hp>0)&&E.cellAt(6,0).p&&E.cellAt(1,7).p);
  const gs=S.goals.find(x=>x.tok==='cake_slice');const l0=gs.left;
  for(const r of [6,7]){const x=E.cellAt(r,4);x.p=null}await E.gravity();const gone=!cells(S).some(x=>x.p&&x.p.carrot);
  await E.gravity();ok('L356 delivered cake slice leaves at [7,4] and is credited exactly once',gone&&gs.left===l0-1,'left '+l0+'>'+gs.left)}
 // gates
 const unl=async(S,t,k)=>{for(let i=0;i<k;i++){const x=cells(S).find(x=>x.p&&!x.b&&!x.p.sp&&!x.key&&!x.p.carrot&&!S.regions.some(R=>R.cells.includes(x)));x.p.t=t;S.tag=++tag;E.goalHit('piece',t,x);x.p=null}await E.gravity()};
 {let S=load(404);ok('L404 gate 9 red, overall red goal 12; gate opens after 9',S.regions[0].n===9&&S.goals.find(g=>g.k==='piece').n===12);await unl(S,0,8);const a=S.unlockQ.length;await unl(S,0,1);ok('L404 not before 9 red; queued at 9',a===0&&S.unlockQ.length===1)}
 {let S=load(410);ok('L410 gate 10 purple + dog-tag key kept, overall purple 13',S.regions[0].n===10&&S.regions[0].needKey&&L(410).regions[0].key&&S.goals.find(g=>g.k==='piece').n===13&&S.lv.keyGoal===pre[409].keyGoal)}
 {let S=load(420);const [A,B]=S.regions;ok('L420 green gate 11, blue gate 11, overall green 14',A.t===2&&A.n===11&&B.t===1&&B.n===11&&S.goals.find(g=>g.k==='piece').n===14);await unl(S,2,11);ok('L420 gates independent: 11 green queues only the green gate',S.unlockQ.length===1&&S.unlockQ[0]===A,'queued '+S.unlockQ.length)}
 {let S=load(440);const [A,B]=S.regions;ok('L440 red gate 11, gold gate 10, overall red 14',A.t===0&&A.n===11&&B.t===3&&B.n===10&&S.goals.find(g=>g.k==='piece'&&g.t===0).n===14);await unl(S,3,10);ok('L440 gates independent: 10 gold queues only the gold gate',S.unlockQ.length===1&&S.unlockQ[0]===B,'queued '+S.unlockQ.length)}
 {const l=L(448);ok('L448 delivery origin [0,4], exit [7,4] unchanged',l.grid[0][4]==='K'&&l.exitCells[0].join()==='7,4')}
 {const b=[];for(const n of Object.keys(spec).map(Number)){load(n);if(E.findGroups().length||!E.findMove())b.push(n)}ok('All 37 adjusted levels: zero starting matches (incl. 2x2) and a legal opening move',!b.length,b.join(','))}
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})();
