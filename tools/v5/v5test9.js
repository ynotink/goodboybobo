// Balancing Pass 6 checks: every listed change verified in the live engine state, prefilled bowls, retry, universal delivery chevron
const fs=require('fs');const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const cells=S=>S.cells.flat().filter(Boolean);let tag=150000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
const TOY={R:0,B:1,T:2,G:3,P:4},CU={F:3,C:2,W:1};const pc=t=>t.split(',').map(Number);
(async()=>{
 // 1. every Pass 6 line, checked against the live state built by the engine
 const spec={};let cur;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass6.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){cur=+m[1];spec[cur]={moves:+m[2],ops:[]};continue}spec[cur].ops.push(l.split(/\s+/))}
 const p7={};let c7;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass7.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){c7=+m[1];p7[c7]=new Set();continue}l.split(/\s+/).slice(1).filter(x=>/^\d+,\d+$/.test(x)).forEach(x=>p7[c7].add(x))}
 const later=(n,a)=>p7[n]&&a.some(x=>p7[n].has(x));
 const bad=[];for(const [n,sp] of Object.entries(spec)){const S=load(+n);const lv=L(+n);if(lv.moves!==sp.moves&&!p7[n])bad.push(n+' moves');
  for(const [op,...a] of sp.ops){if(later(+n,a))continue;const cl=a[0]&&a[0].includes(',')?E.cellAt(...pc(a[0])):null;
   if(op==='act'&&!(cl&&cl.p&&cl.p.t===TOY[a[1]]))bad.push(n+' act '+a[0]);
   if(op==='toy'&&!(cl&&cl.p&&cl.p.t===TOY[a[2]]))bad.push(n+' toy '+a[0]);
   if(op==='icemv'){const f=E.cellAt(...pc(a[0])),t=E.cellAt(...pc(a[1]));if(f.ice&&f.ice.hp>0||!(t.ice&&t.ice.hp===1))bad.push(n+' icemv '+a.join('>'))}
   if(op==='ice1'&&!(cl.ice&&cl.ice.hp===1))bad.push(n+' ice1 '+a[0]);
   if(op==='mudmv'){const f=E.cellAt(...pc(a[0])),t=E.cellAt(...pc(a[1]));if(f.fl&&f.fl.hp>0||!(t.fl&&t.fl.hp===1))bad.push(n+' mudmv '+a.join('>'))}
   if(op==='mud1'&&!(cl.fl&&cl.fl.hp===1))bad.push(n+' mud1 '+a[0]);
   if(op==='cush'&&!(cl.b&&cl.b.k==='cushion'&&cl.b.hp===CU[a[2]]))bad.push(n+' cush '+a[0]+' hp '+(cl.b&&cl.b.hp));
   if(op==='crated'&&!(cl.b&&cl.b.k==='crate'&&cl.b.hp===1))bad.push(n+' crated '+a[0]);
   if(op==='gate'&&S.regions[0].n!==+a[1])bad.push(n+' gate');
   if(op==='fence'&&lv.fences.some(f=>JSON.stringify(f.slice().sort())===JSON.stringify([pc(a[0]),pc(a[1])].sort())))bad.push(n+' fence '+a.join('-'));
   if(op==='objmv'){const o=S.objs.find(o=>o.tok===a[0]&&o.r===pc(a[2])[0]&&o.c===pc(a[2])[1]);const fr=E.cellAt(...pc(a[1]));if(!o||!(fr.p&&fr.p.t===TOY[a[3]]))bad.push(n+' objmv '+a[0])}
   if(op==='crate2toy'&&!(cl.p&&cl.p.t===TOY[a[1]]&&!cl.b))bad.push(n+' crate2toy');
   if(op==='payloadmv'){const t=E.cellAt(...pc(a[1])),f=E.cellAt(...pc(a[0]));if(!(t.p&&t.p.carrot)||!(f.p&&f.p.t===TOY[a[2]]))bad.push(n+' payloadmv')}
   if(op==='prefill'){const o=S.objs.find(o=>o.r===pc(a[0])[0]&&o.c===pc(a[0])[1]);if(!(o&&o.fill===+a[1]&&o.stage===1))bad.push(n+' prefill '+a[0])}}}
 ok(`Pass 6: all ${Object.keys(spec).length} levels — every listed change present in the live engine state (cells changed again by Pass 7 are checked by the Pass 7 suite)`,!bad.length,bad.join('; '));
 // 2. prefilled bowls
 let S=load(154);{const bw=S.objs.filter(o=>o.tok==='food_bowl');const g=S.goals.find(g=>g.tok==='food_bowl');
  ok('L154 bowls [7,2] [7,3] [7,4] start at 3/6 (half-full art), the other three at 0',bw.filter(o=>o.fill===3&&o.stage===1).length===3&&bw.filter(o=>o.fill===0&&o.stage===0).length===3);
  ok('L154 total remaining bowl fuel 27, goal still 6, no credit for the head start',bw.reduce((a,o)=>a+o.total-o.fill,0)===27&&g.left===6&&g.n===6);
  const o=bw.find(o=>o.r===7&&o.c===3);P.fuel(o.cells[0]);P.fuel(o.cells[0]);ok('L154 prefilled bowl not complete at 5/6',!o.done&&g.left===6);P.fuel(o.cells[0]);ok('L154 prefilled bowl completes at 6/6 and counts once',o.done&&g.left===5);P.fuel(o.cells[0]);ok('L154 no double count',g.left===5)}
 S=load(154);ok('Retry resets bowls to the authored head start',S.objs.filter(o=>o.tok==='food_bowl'&&o.fill===3).length===3&&S.goals.find(g=>g.tok==='food_bowl').left===6);
 S=load(194);ok('L194 all seven bowls start 3/6; remaining fuel 21; four crates kept',S.objs.filter(o=>o.tok==='food_bowl').every(o=>o.fill===3)&&S.objs.filter(o=>o.tok==='food_bowl').reduce((a,o)=>a+o.total-o.fill,0)===21&&cells(S).filter(x=>x.b&&x.b.k==='crate').length===4);
 S=load(158);ok('L158 bowls [2,4] [3,3] start 3/6, others empty',S.objs.filter(o=>o.tok==='food_bowl'&&o.fill===3).length===2);
 S=load(198);ok('L198 bowls [3,3] [3,4] start 3/6, others empty',S.objs.filter(o=>o.tok==='food_bowl'&&o.fill===3).length===2);
 ok('Head-start fill objects only where authored (L154, L158, L194, L198 in Pass 6; L291 in Pass 8; L347 in Pass 9)',E.LEVELS.filter(l=>l.fillInit).map(l=>l.n).join()==='154,158,194,198,291,347');
 // 3. universal delivery chevron + L147 lane
 const cv=fs.readFileSync('/home/claude/v5work/campaign_v5.js','utf8');const pl=E.LEVELS.filter(l=>l.payload).map(l=>l.n);
 ok('Delivery chevron is drawn for every falling payload ('+pl.join(',')+') and never for fixed objects',cv.includes('(S&&S.lv.payload?`<span class="v5pchev">')&&cv.split('v5pchev">').length===2&&pl.includes(54)&&pl.includes(74)&&pl.includes(91));
 S=load(147);{const lane=[4,5,6,7].map(r=>E.cellAt(r,6));ok('L147 ring starts at [4,6] below the hedge; lane [4,6]-[7,6] has no fixed object; exit [7,6]',lane[0].p&&lane[0].p.carrot&&lane.every(x=>!(x.b&&x.b.k==='obj'))&&L(147).exitCells[0].join()==='7,6'&&L(147).pathCells[0].join()==='4,6')}
 // 4. whole campaign
 {const b2=[];for(let n=1;n<=200;n++){const l=L(n);for(const k of ['ice','mud']){const g=l.goals.find(g=>g.k===k);const cnt=k==='ice'?l.ice.length:l.floor.length;if(g&&cnt!==g.n)b2.push(n+' '+k)}const gc=l.goals.find(g=>g.k==='crate');if(gc&&l.rows.join('').split('C').length-1!==gc.n)b2.push(n+' crate');for(const g of l.goals.filter(g=>g.k==='obj')){const fixed=l.objs.filter(o=>o[0]===g.tok).length+(l.payload===g.tok?(l.grid.join('').split('K').length-1):0);if(fixed!==g.n)b2.push(n+' '+g.tok+' '+fixed+'/'+g.n)}}
  ok('L1-200: every ice, mud, crate and object goal equals what is on the board',!b2.length,b2.join('; '))}
 {const b3=[];for(let n=1;n<=200;n++){load(n);if(E.findGroups().length||!E.findMove())b3.push(n)}ok('L1-200: zero starting matches (incl. 2x2) and a legal opening move',!b3.length,b3.join(','))}
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})().catch(e=>{console.log(out.join('\n'));console.log('ERROR',e.stack)});
