// Balancing Pass 7 checks: every listed change verified in the live engine state, prefilled bowls, retry, universal delivery chevron
const fs=require('fs');const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const cells=S=>S.cells.flat().filter(Boolean);let tag=150000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
const TOY={R:0,B:1,T:2,G:3,P:4},CU={F:3,C:2,W:1};const pc=t=>t.split(',').map(Number);
(async()=>{
 // 1. every Pass 6 line, checked against the live state built by the engine
 const spec={};let cur;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass7.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){cur=+m[1];spec[cur]={moves:+m[2],ops:[]};continue}spec[cur].ops.push(l.split(/\s+/))}
  const p8={};let c8;for(const raw of fs.readFileSync('/home/claude/goodboybobo/tools/v5/balance_pass8.txt','utf8').split('\n')){const l=raw.split('#')[0].trim();if(!l)continue;const m=l.match(/^L(\d+)\s+(\d+)$/);if(m){c8=+m[1];p8[c8]=new Set();continue}l.split(/\s+/).slice(1).filter(x=>/^\d+,\d+$/.test(x)).forEach(x=>p8[c8].add(x));const w=l.split(/\s+/)[0];if(w==='goal'||w==='gate')p8[c8].add(w)}
 const later=(n,a,op)=>p8[n]&&(a.some(x=>p8[n].has(x))||((op==='goal'||op==='gate')&&p8[n].has(op)));
 const bad=[];for(const [n,sp] of Object.entries(spec)){const S=load(+n);const lv=L(+n);if(lv.moves!==sp.moves&&!p8[n])bad.push(n+' moves');
  for(const [op,...a] of sp.ops){if(later(+n,a,op))continue;const cl=a[0]&&a[0].includes(',')?E.cellAt(...pc(a[0])):null;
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
   if(op==='icerm'&&cl.ice&&cl.ice.hp>0)bad.push(n+' icerm '+a[0]);
   if(op==='mudrm'&&cl.fl&&cl.fl.hp>0)bad.push(n+' mudrm '+a[0]);
   if(op==='goal'&&S.goals.find(g=>g.k===a[0]).n!==+a[2])bad.push(n+' goal '+a[0]);
   if(op==='noicegoal'&&S.goals.some(g=>g.k==='ice'))bad.push(n+' ice goal');
   if(op==='blockrm'&&!(cl.p&&cl.p.t===TOY[a[1]]&&!cl.b))bad.push(n+' blockrm');
   if(op==='chkdmg'&&!(cl.b&&cl.b.k==='crate'&&cl.b.hp===1))bad.push(n+' chkdmg');
   if(op==='keygoal'&&!(S.lv.keyGoal===a[0]&&S.lv.keyImg===a[1]))bad.push(n+' keygoal');
   if(op==='prefill'){const o=S.objs.find(o=>o.r===pc(a[0])[0]&&o.c===pc(a[0])[1]);if(!(o&&o.fill===+a[1]&&o.stage===1))bad.push(n+' prefill '+a[0])}}}
 ok(`Pass 7: all ${Object.keys(spec).length} levels — every listed change present in the live engine state (cells changed again by Pass 8 are checked by the Pass 8 suite)`,!bad.length,bad.join('; '));

 // 2. L224 bound key marker -> house key objective
 let S=load(224);{const kc=E.cellAt(0,2);const g=S.goals.find(g=>g.tok==='house_key');const R=S.regions[0];
  ok('L224 key marker stays at [0,2] over a red ball, drawn with house_key_ready art, no second key object',!!kc.key&&kc.p&&kc.p.t===0&&S.lv.keyImg==='house_key_ready'&&!S.lv.objs.some(o=>o[0]==='house_key'));
  ok('L224 three goals kept: 9 sponges, 11 red balls, 1 house key; gate needs key + 11 red',S.goals.length===3&&S.goals[0].n===9&&S.goals[1].n===11&&g.n===1&&R.needKey&&R.n===11);
  hit(S,E.cellAt(0,3));ok('L224 an adjacent clear does not collect the key',!kc.key.got&&g.left===1);
  hit(S,kc);ok('L224 clearing the toy on the marker collects it: exactly one house-key credit',kc.key.got&&g.left===0);
  hit(S,kc);ok('L224 no second credit',g.left===0);
  ok('L224 key alone does not open the gate (needs 11 red balls)',!S.unlockQ.length&&!R.open);
  for(let i=0;i<11;i++){const x=cells(S).find(x=>x.p&&!x.b&&!x.p.sp&&!x.key);x.p.t=0;S.tag=++tag;E.goalHit('piece',0,x);x.p=null}
  ok('L224 key + 11 red balls queue the unlock',S.unlockQ.length===1);await P.preGravity();ok('L224 gate opens',R.open)}
 S=load(224);{const R=S.regions[0];for(let i=0;i<11;i++){const x=cells(S).find(x=>x.p&&!x.b&&!x.p.sp&&!x.key);x.p.t=0;S.tag=++tag;E.goalHit('piece',0,x);x.p=null}
  ok('L224 other order: 11 red balls without the key keep the gate shut',R.left<=0&&!S.unlockQ.length);hit(S,E.cellAt(0,2));ok('L224 then the key opens it',S.unlockQ.length===1&&S.goals.find(g=>g.tok==='house_key').left===0)}
 S=load(224);ok('L224 Retry restores the key marker and its objective',E.cellAt(0,2).key&&!E.cellAt(0,2).key.got&&S.goals.find(g=>g.tok==='house_key').left===1);
 {ok('L224 has its first valid baseline (moves 26)',L(224).moves===26)}
 // 3. pass-7 objective totals
 {const t={133:['ice',12],134:['mud',14],147:['ice',10],153:['ice',10],158:['ice',10],160:['ice',11],177:['ice',8],186:['ice',7],205:['ice',15],216:['ice',8],225:['ice',16],244:['mud',20]};const b=[];
  for(const [n,[k,v]] of Object.entries(t)){const l=L(+n);const cnt=k==='ice'?l.ice.length:l.floor.length;if(l.goals.find(g=>g.k===k).n!==v||cnt!==v)b.push(n)}ok('Pass 7 revised ice/mud goals equal the overlays on the board',!b.length,b.join(','))}
 ok('L230 gate 11 red (goal 16); L233/L235/L250 ice is non-objective (still true after Pass 8)',L(230).regions[0].n===11&&L(230).goals.find(g=>g.k==='piece').n===16&&[230,233,235,250].every(n=>!L(n).goals.some(g=>g.k==='ice')));
 S=load(235);{const lane=[4,5,6,7].map(r=>E.cellAt(r,4));ok('L235 ring starts at [4,4], path [4,4]-[7,4], exit [7,4], [1,4] purple',lane[0].p&&lane[0].p.carrot&&L(235).pathCells[0].join()==='4,4'&&L(235).exitCells[0].join()==='7,4'&&E.cellAt(1,4).p.t===4)}
 {const b3=[];for(let n=1;n<=250;n++){load(n);if(E.findGroups().length||!E.findMove())b3.push(n)}ok('L1-250: zero starting matches (incl. 2x2) and a legal opening move',!b3.length,b3.join(','))}
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})().catch(e=>{console.log(out.join('\n'));console.log('ERROR',e.stack)});
