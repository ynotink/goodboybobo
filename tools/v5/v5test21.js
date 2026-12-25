// Balancing Pass 12 checks: every listed change verified in the live engine state, L356 delivery geometry, gates, contracts kept
const P13=(()=>{const m={};let c;for(const raw of require('fs').readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass13.txt','utf8').split('\n')){const l=raw.trim();if(!l)continue;const h=l.match(/^L(\d+)\s+(\d+)$/);if(h){c=h[1];m[c]=new Set(['moves']);continue}const w=l.split(/\s+/);if(w[0]==='goal')m[c].add('goal');w.slice(1).filter(x=>/^\d+,\d+$/.test(x)).forEach(x=>m[c].add(x))}return m})();
const late13=e=>{const w=e.split(' ');const s=P13[w[0]];return !!s&&(s.has(w[1])||s.has(w[2])||(w[1]==='goal'&&s.has('goal')))};

const fs=require('fs');const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const cells=S=>S.cells.flat().filter(Boolean);let tag=150000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
const TOY={R:0,B:1,T:2,G:3,P:4},CU={F:3,C:2,W:1};const pc=t=>t.split(',').map(Number);
(async()=>{
 const spec={};let cur;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass12.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){cur=+m[1];spec[cur]={moves:+m[2],ops:[]};continue}spec[cur].ops.push(l.split(/\s+/))}
  const bad=[];for(const [n,sp] of Object.entries(spec)){const S=load(+n);const lv=L(+n);if(lv.moves!==sp.moves)bad.push(n+' moves');
  for(const [op,...a] of sp.ops){const cl=a[0]&&a[0].includes(',')?E.cellAt(...pc(a[0])):null;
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
   if(op==='deact'&&E.cellAt(...pc(a[0])))bad.push(n+' deact '+a[0]);
   if(op==='portalin'&&String(S.lv.portals.find(q=>String(q[2])===a[0])[1])!==a[2])bad.push(n+' portalin');
   if(op==='prefill'){const o=S.objs.find(o=>o.r===pc(a[0])[0]&&o.c===pc(a[0])[1]);if(!(o&&o.fill===+a[1]&&o.stage===1))bad.push(n+' prefill '+a[0])}}}
 ok(`Pass 12: all ${Object.keys(spec).length} levels — every listed change present in the live engine state`,!bad.filter(e=>!late13(e)).length,bad.filter(e=>!late13(e)).join('; '));
 const pre=(()=>{const s=fs.readFileSync('/tmp/campaign_v5_pre12.js','utf8');const i=s.indexOf('levels:')+7;let d=0,j=i;for(;j<s.length;j++){if(s[j]==='[')d++;else if(s[j]===']'){d--;if(!d)break}}return JSON.parse(s.slice(i,j+1))})();
 const cnt=o=>{const m={};o.forEach(x=>m[x[0]]=(m[x[0]]||0)+1);return JSON.stringify(Object.keys(m).sort().map(k=>k+m[k]))};
 // contracts kept on every adjusted level
 {const b=[];for(const n of Object.keys(spec).map(Number)){const a=pre[n-1],z=L(n);
   if(cnt(a.objs)!==cnt(z.objs))b.push(n+' objects');
   if(JSON.stringify(a.regions.map(R=>[R.cells,R.t,R.key]))!==JSON.stringify(z.regions.map(R=>[R.cells,R.t,R.key])))b.push(n+' gate cells/key');
   if(n!==496&&JSON.stringify(a.portals||[])!==JSON.stringify(z.portals||[])||JSON.stringify(a.spread||[])!==JSON.stringify(z.spread||[]))b.push(n+' portal/spread');
   if((a.payload||'')!==(z.payload||'')||(n!==463&&n!==465&&JSON.stringify([a.exitCells,a.pathCells])!==JSON.stringify([z.exitCells,z.pathCells])))b.push(n+' delivery');
   if(JSON.stringify(a.keys||[])!==JSON.stringify(z.keys||[])||a.keyGoal!==z.keyGoal)b.push(n+' key');
   if(JSON.stringify(a.dispensers||[])!==JSON.stringify(z.dispensers||[])||JSON.stringify(a.launchers||[])!==JSON.stringify(z.launchers||[]))b.push(n+' dispenser/launcher');
   for(const g of a.goals){const h=z.goals.find(x=>x.k===g.k&&x.tok===g.tok&&x.t===g.t);if(!h)b.push(n+' goal missing '+g.k)}
   if(JSON.stringify((a.objs||[]).filter(o=>o[7]==='fill'))!==JSON.stringify((z.objs||[]).filter(o=>o[7]==='fill')))b.push(n+' fill contract')}
  ok('All 30 adjusted levels: object counts, gate footprints/colours/keys, portals, spread, deliveries, keys, dispensers, fill contracts and goal kinds unchanged',!b.length,b.join('; '))}
 const regions=S=>{const act=new Set(cells(S).map(x=>x.r+','+x.c));const seen=new Set();let k=0;for(const q of act){if(seen.has(q))continue;k++;const st=[q];seen.add(q);while(st.length){const [r,c]=st.pop().split(',').map(Number);for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const z=(r+dr)+','+(c+dc);if(act.has(z)&&!seen.has(z)){seen.add(z);st.push(z)}}}}return k};
 const laneFree=(S)=>S.lv.pathCells.every(([r,c])=>{const x=E.cellAt(r,c);return x&&!x.b&&!S.objs.some(o=>o.cells.includes(x))});
 const deliverOnce=async(S,tok)=>{const g=S.goals.find(x=>x.tok===tok);const l0=g.left;const lane=S.lv.pathCells.slice(1).map(([r,c])=>E.cellAt(r,c));for(const x of lane)x.p=null;await E.gravity();const gone=!cells(S).some(x=>x.p&&x.p.carrot);await E.gravity();return gone&&g.left===l0-1};
 {let S=load(463);ok('L463 ring origin [3,2], route [3,2]-[7,2], exit [7,2]; [0,2] purple; no starting credit; cone [1,2] and sponge [2,2] kept above the origin',E.cellAt(3,2).p&&E.cellAt(3,2).p.carrot&&S.lv.pathCells.map(x=>x.join()).join(' ')==='3,2 4,2 5,2 6,2 7,2'&&S.lv.exitCells[0].join()==='7,2'&&E.cellAt(0,2).p.t===4&&S.goals.find(g=>g.tok==='green_ring').left===1&&S.objs.some(o=>o.tok==='traffic_cone'&&o.r===1&&o.c===2)&&S.objs.some(o=>o.tok==='wash_sponge'&&o.r===2&&o.c===2)&&S.objs.filter(o=>o.tok==='wash_sponge').length===4&&S.objs.filter(o=>o.tok==='traffic_cone').length===4);
  ok('L463 revised delivery lane contains no fixed objects or blockers',laneFree(S));ok('L463 ring leaves at [7,2] and is credited exactly once',await deliverOnce(S,'green_ring'))}
 {let S=load(465);const suv=S.objs.filter(o=>o.tok==='toy_suv');const row7=[0,1,2,3,4,5,6,7].map(c=>E.cellAt(7,c));const win=[[0,1,2],[1,2,3]].filter(w=>w.every(c=>row7[c]&&row7[c].p&&!row7[c].b));
  ok('L465 SUVs now [4,0] [6,4] [6,5] (+[1,7] [3,7]); [6,1] gold, [7,0] purple, [7,2] red; [0,1] blue',suv.length===5&&[[4,0],[6,4],[6,5],[1,7],[3,7]].every(([r,c])=>suv.some(o=>o.r===r&&o.c===c))&&E.cellAt(6,1).p.t===3&&E.cellAt(7,0).p.t===4&&E.cellAt(7,2).p.t===0&&E.cellAt(0,1).p.t===1);
  ok('L465 ring origin [5,1], route [5,1]-[7,1], exit [7,1]; no starting credit; lane free of objects',E.cellAt(5,1).p&&E.cellAt(5,1).p.carrot&&S.lv.pathCells.map(x=>x.join()).join(' ')==='5,1 6,1 7,1'&&S.goals.find(g=>g.tok==='green_ring').left===1&&laneFree(S));
  ok('L465 two horizontal 3-match windows through the exit ([7,0-2], [7,1-3]); row 7 cols 0-6 active',win.length===2&&row7.slice(0,7).every(x=>x&&x.p&&!x.b),win.length+' windows');ok('L465 ring leaves at [7,1] and is credited exactly once',await deliverOnce(S,'green_ring'))}
 {let S=load(451);ok('L451 tickets moved [7,1]>[5,4], [7,2]>[6,5]; nine tickets; [7,1] gold, [7,2] red; portal [3,4]>[4,0] kept; regions separate',S.objs.filter(o=>o.tok==='movie_ticket').length===9&&S.objs.some(o=>o.tok==='movie_ticket'&&o.r===5&&o.c===4)&&S.objs.some(o=>o.tok==='movie_ticket'&&o.r===6&&o.c===5)&&E.cellAt(7,1).p.t===3&&E.cellAt(7,2).p.t===0&&JSON.stringify(S.lv.portals[0].slice(0,2))==='[[3,4],[4,0]]'&&regions(S)===regions((()=>{const a=pre[450];return {cells:[a.rows.flatMap((row,r)=>[...row].map((ch,c)=>ch==='x'?null:{r,c})).filter(Boolean)]}})()),'regions '+regions(S))}
 {let S=load(454);ok('L454 portal pair kept; regions separate as before',JSON.stringify(S.lv.portals)===JSON.stringify(pre[453].portals)&&regions(S)===regions({cells:[pre[453].rows.flatMap((row,r)=>[...row].map((ch,c)=>ch==='x'?null:{r,c})).filter(Boolean)]}),'regions '+regions(S))}
 {let S=load(496);const [p1,p2]=S.portals;ok('L496 three separate regions; pair 1 [5,1]>[0,7] kept; pair 2 [2,7]>[4,5]; [5,3] inactive; [5,5] blue with no marker; six treat blockers',regions(S)===3&&p1.outC===E.cellAt(5,1)&&p1.inC===E.cellAt(0,7)&&p2.outC===E.cellAt(2,7)&&p2.inC===E.cellAt(4,5)&&!E.cellAt(5,3)&&E.cellAt(5,5).p.t===1&&!S.lv.portals.some(q=>String(q[1])==='5,5')&&S.lv.rows.join('').split('S').length-1===6,'regions '+regions(S));
  const pk=[[4,5],[4,6],[4,7],[5,4],[5,5],[5,6],[5,7],[6,4],[7,4]].map(([r,c])=>r+','+c);const has=(r,c)=>pk.includes(r+','+c);let h=0,q=0;for(const z of pk){const [r,c]=z.split(',').map(Number);if(has(r,c+1)&&has(r,c+2))h++;if(has(r+1,c)&&has(r+2,c))h++;if(has(r,c+1)&&has(r+1,c)&&has(r+1,c+1))q++}
  ok('L496 enlarged pocket: horizontal/vertical 3-windows and 2x2 squares available (was 1 window, 0 squares)',h===4&&q===2,h+' line windows, '+q+' squares');
  for(const R of [p1,p2]){R.inC.p=null}const before=cells(S).filter(x=>x.p).length;S.portTag=31;S.portN=0;await E.gravity();
  ok('L496 both pairs transfer independently in one refill wave, no duplication',S.portN===2&&cells(S).filter(x=>x.p).length===before+2,'transfers '+S.portN)}
 {let S=load(489);ok('L489 gate is gold paw (runtime colour 3, matches source): requirement 15, overall gold 20, house-key binding [0,2] and key requirement kept',S.regions[0].t===3&&S.regions[0].n===15&&S.regions[0].needKey&&S.goals.find(g=>g.k==='piece').t===3&&S.goals.find(g=>g.k==='piece').n===20&&S.lv.keys[0][0]===0&&S.lv.keys[0][1]===2&&S.lv.keyGoal==='house_key')}
 {let S=load(497);ok('L497 gold gate 14, overall gold 17',S.regions[0].t===3&&S.regions[0].n===14&&S.goals.find(g=>g.k==='piece').n===17)}
 {let S=load(500);ok('L500 green gate 10, footprint unchanged; Mr. Cardinal, ten balloons, gift kept',S.regions[0].t===2&&S.regions[0].n===10&&JSON.stringify(S.lv.regions[0].cells)===JSON.stringify(pre[499].regions[0].cells)&&S.goals.find(g=>g.tok==='party_balloons').n===10)}
 {const b=[];for(const n of Object.keys(spec).map(Number)){load(n);if(E.findGroups().length||!E.findMove())b.push(n)}ok('All 30 adjusted levels: zero starting matches (incl. 2x2) and a legal opening move',!b.length,b.join(','))}
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})();
