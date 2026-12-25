// Balancing Pass 9 checks: every listed change verified in the live engine state, prefilled bowls, retry, universal delivery chevron
const fs=require('fs');const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const cells=S=>S.cells.flat().filter(Boolean);let tag=150000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
const TOY={R:0,B:1,T:2,G:3,P:4},CU={F:3,C:2,W:1};const pc=t=>t.split(',').map(Number);
(async()=>{
 const spec={};let cur;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass9.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){cur=+m[1];spec[cur]={moves:+m[2],ops:[]};continue}spec[cur].ops.push(l.split(/\s+/))}
  const pX={};let cX;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass10.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){cX=+m[1];pX[cX]=new Set();continue}l.split(/\s+/).slice(1).filter(x=>/^\d+,\d+$/.test(x)).forEach(x=>pX[cX].add(x));const w=l.split(/\s+/)[0];if(w==='goal'||w==='gate')pX[cX].add(w)}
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
   if(op==='prefill'){const o=S.objs.find(o=>o.r===pc(a[0])[0]&&o.c===pc(a[0])[1]);if(!(o&&o.fill===+a[1]&&o.stage===1))bad.push(n+' prefill '+a[0])}}}
 ok(`Pass 9: all ${Object.keys(spec).length} levels — every listed change present in the live engine state (cells changed again by Pass 10 are checked by the Pass 10 suite)`,!bad.length,bad.join('; '));



 // chapters
 {const cv=fs.readFileSync('/home/claude/v5work/campaign_v5.js','utf8');const V=JSON.parse(cv.match(/const V5CH=(\[.*?\]);/)[1]);
  const ci=JSON.parse(fs.readFileSync('/home/claude/ans/z/campaign/chapter_index.json','utf8')),bm=JSON.parse(fs.readFileSync('/home/claude/ans/z/campaign/background_mapping.json','utf8'));
  const bad=[];for(let k=0;k<50;k++){const c=P.chapter(k);const want=bm[String(k+1)].background_file.replace('Good_Boy_Bobo_','').replace('_Background.png','');if(!c||c.n!==ci[k].name||c.bg!=='a/bg15/'+want+'.webp'||!fs.existsSync('/home/claude/goodboybobo/'+c.bg))bad.push(k+1)}
  ok('All 50 V5 chapters: actual number, name and assigned background (file present), no wrapping',!bad.length&&P.chapter(50)===null,bad.join(','));
  const lv=n=>L(n);const chk=[];for(let n=1;n<=E.LEVELS.length;n++){const l=lv(n);const c=ci[l.ch];if(!c||n<c.first_level||n>c.last_level)chk.push(n)}
  ok('Every imported level maps to its own chapter ('+E.LEVELS.length+' levels)',!chk.length,chk.slice(0,10).join(','));
  ok('Level 301 → ch 31 The Tattoo Shop, 334 → ch 34 The Swimming Hole, 349 → ch 35 Dinner Time',P.chapter(lv(301).ch).n==='The Tattoo Shop'&&P.chapter(lv(334).ch).n==='The Swimming Hole'&&P.chapter(lv(349).ch).n==='Dinner Time');
  const eng=fs.readFileSync('/home/claude/v5work/engine_v5.js','utf8');ok('Engine uses the V5 chapter data for V5 levels; temporary modulo fallback removed; live chapters untouched',eng.includes('GBPILOT.chapter(S.lv.ch)')&&!eng.includes('%CH.length')&&eng.includes(':CH[S.lv.ch];'))}
 // L347 prefilled bowls + jar
 {let S=load(347);const bw=S.objs.filter(o=>o.tok==='food_bowl'),jar=S.objs.find(o=>o.tok==='cookie_jar');const gb=S.goals.find(g=>g.tok==='food_bowl'),gj=S.goals.find(g=>g.tok==='cookie_jar');
  ok('L347 eight bowls start 3/6 and the cookie jar 4/8 (half-full art); remaining fuel 24 + 4 = 28',bw.length===8&&bw.every(o=>o.fill===3&&o.stage===1)&&jar.fill===4&&jar.stage===1&&bw.reduce((a,o)=>a+o.total-o.fill,0)+jar.total-jar.fill===28);
  ok('L347 no starting goal credit',gb.left===gb.n&&(!gj||gj.left===gj.n));
  for(let k=0;k<3;k++)P.fuel(jar.cells[0]);ok('L347 jar not complete at 7/8',!jar.done);P.fuel(jar.cells[0]);ok('L347 jar completes at 8/8 and counts once',jar.done&&(!gj||gj.left===gj.n-1));
  S=load(347);ok('L347 Retry restores 3/6 bowls and the 4/8 jar',S.objs.filter(o=>o.tok==='food_bowl').every(o=>o.fill===3)&&S.objs.find(o=>o.tok==='cookie_jar').fill===4)}
 {const cv=fs.readFileSync('/home/claude/v5work/campaign_v5.js','utf8');ok('Bowl/jar badges show remaining fuel (total - fill), half-full art from the object stage',cv.includes('left=Math.max(0,o.total-o.fill)'))}
 // L334 route ice-free, L320 cells stay in the gate
 {const l=L(334);const lane=l.pathCells;ok('L334 delivery route '+lane[0].join()+'→'+l.exitCells[0].join()+' starts without ice; 14 ice objectives kept',lane[0].join()==='0,1'&&l.exitCells[0].join()==='4,1'&&!lane.some(([r,c])=>l.ice.some(x=>x[0]===r&&x[1]===c))&&l.ice.length===14&&l.goals.find(g=>g.k==='ice').n===14)}
 {const S=load(320);const R=S.regions[0];const inG=[[7,3],[7,5]].every(([r,c])=>{const x=E.cellAt(r,c);return R.cells.includes(x)&&x.b&&x.b.k==='lock'})&&E.cellAt(7,3).p.t===2&&E.cellAt(7,5).p.t===1;ok('L320 [7,3] tennis, [7,5] rope, both still inside the gate; gate 9 purple (goal 12) and key kept',inG&&R.n===9&&R.needKey&&S.goals.find(g=>g.k==='piece').n===12)}
 {const S=load(314);ok('L314 gate 8 red (goal 12); bound house-key marker [0,5] kept',S.regions[0].n===8&&S.regions[0].needKey&&E.cellAt(0,5).key&&S.lv.keyGoal==='house_key')}
 {const t={251:['ice',15],269:['ice',16],273:['ice',12],282:['mud',9],292:['ice',6],311:['ice',18],324:['ice',15],336:['ice',13],344:['ice',14],346:['ice',10]};const b=[];
  for(const [n,[k,v]] of Object.entries(t)){const l=L(+n);const cnt=k==='ice'?l.ice.length:l.floor.length;if(l.goals.find(g=>g.k===k).n!==v||cnt!==v)b.push(n)}ok('Pass 9 revised ice/mud goals equal the overlays on the board',!b.length,b.join(','))}
 {const b2=[];for(let n=1;n<=E.LEVELS.length;n++){const l=L(n);for(const k of ['ice','mud']){const g=l.goals.find(g=>g.k===k);const cnt=k==='ice'?l.ice.length:l.floor.length;if(g&&cnt!==g.n)b2.push(n+' '+k)}const gc=l.goals.find(g=>g.k==='crate');if(gc&&l.rows.join('').split('C').length-1!==gc.n)b2.push(n+' crate');for(const g of l.goals.filter(g=>g.k==='obj')){const f=l.objs.filter(o=>o[0]===g.tok).length+(l.payload===g.tok?(l.grid.join('').split('K').length-1):0)+(l.keyGoal===g.tok?l.keys.length:0);if(f!==g.n)b2.push(n+' '+g.tok)}}
  ok('All levels: every objective attainable on the board',!b2.length,b2.join('; '))}
 {const b3=[];for(let n=1;n<=E.LEVELS.length;n++){load(n);if(E.findGroups().length||!E.findMove())b3.push(n)}ok('All levels: zero starting matches (incl. 2x2) and a legal opening move',!b3.length,b3.join(','))}
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})().catch(e=>{console.log(out.join('\n'));console.log('ERROR',e.stack)});
