// Balancing Pass 5 checks (real engine code, headless)
const c=require('/home/claude/v5work/simv5.js');const E=c.__E;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const t=(r,cc)=>E.cellAt(r,cc)&&E.cellAt(r,cc).p&&E.cellAt(r,cc).p.t;
const mv={83:31,85:28,95:26,103:31,104:30,106:28,107:35,108:24,110:38,114:27,116:21,118:23,120:35,121:27,122:33,125:28,127:32,129:29,130:34,131:26,132:31,133:38,134:33,135:28,136:24,137:29,139:26,140:37,141:33,144:24,146:31,147:35,148:34,149:23};
ok('Pass 5 move limits set (later-pass values where later passes changed them)',Object.entries(mv).every(([n,m])=>L(+n).moves===m),Object.entries(mv).filter(([n,m])=>L(+n).moves!==m).join(' '));
ok('Pass 5 gates: L114 8 (goal 11), L130 11 (15), L135 8 (10), L137 10 (14); L114 key kept',L(114).regions[0].n===8&&L(114).goals.find(g=>g.k==='piece').n===11&&L(114).regions[0].key&&L(130).regions[0].n===11&&L(130).goals.find(g=>g.k==='piece').n===15&&L(135).regions[0].n===8&&L(135).goals.find(g=>g.k==='piece').n===10&&L(137).regions[0].n===10&&L(137).goals.find(g=>g.k==='piece').n===14);
const hasF=(n,a,b)=>L(n).fences.some(f=>JSON.stringify(f.slice().sort())===JSON.stringify([a,b].sort()));
ok('L120/L148: only the listed fence edges removed (L148 also [3,4]-[4,4], [3,5]-[4,5] in Pass 6)',!hasF(120,[3,6],[4,6])&&!hasF(120,[3,7],[4,7])&&hasF(120,[3,0],[4,0])&&hasF(120,[3,5],[4,5])&&L(148).fences.length===4&&!hasF(148,[3,6],[4,6]));
{const S=load(120);const a=E.cellAt(4,6),b=E.cellAt(3,6);ok('L120 swap now allowed across the removed edge [3,6]-[4,6]',!E.S.fence||!(E.S.fence.has&&[...E.S.fence].some(k=>k.includes('3,6')&&k.includes('4,6'))))}
{const S=load(147);const g=L(147).objs.filter(o=>o[0]==='green_ring').map(o=>o[1]+','+o[2]);ok('L147 fixed rings at [3,2]/[4,4]; delivery ring now starts at [4,6] (Pass 6), [0,6] purple, [5,6] gold; 8 fixed + 1 delivery = goal 9',g.includes('3,2')&&g.includes('4,4')&&!g.includes('4,6')&&!g.includes('5,6')&&g.length===8&&t(0,6)===4&&E.cellAt(4,6).p&&E.cellAt(4,6).p.carrot&&t(5,6)===3&&L(147).goals.find(x=>x.tok==='green_ring').n===9&&L(147).payload==='green_ring'&&L(147).exitCells[0].join()==='7,6')}
ok('Delivery chevron: shared component on every falling payload (Pass 6)',E.LEVELS.filter(l=>l.payload).length>0&&!E.LEVELS.some(l=>l.payloadMark));
load(116);ok('L116 [1,5] gold, column blast kept at [0,5]',t(1,5)===3&&E.cellAt(0,5).p.sp);
load(104);ok('L104 [6,4]-[6,6] gold/red/green, [7,6] red',t(6,4)===3&&t(6,5)===0&&t(6,6)===2&&t(7,6)===0);
load(110);ok('L110 six activated cells seeded',t(3,1)===2&&t(3,2)===3&&t(4,1)===3&&t(4,2)===0&&t(5,1)===0&&t(5,2)===4);
load(114);ok('L114 [4,1] blue, [4,2] red, [3,1] red, [2,2] gold',t(4,1)===1&&t(4,2)===0&&t(3,1)===0&&t(2,2)===3);
load(122);ok('L122 [2,1] [2,2] purple, [3,0] purple',t(2,1)===4&&t(2,2)===4&&t(3,0)===4);
load(130);ok('L130 five activated cells seeded',t(1,4)===0&&t(1,5)===2&&t(2,4)===0&&t(2,5)===1&&t(2,6)===2);
load(133);ok('L133 [4,5] green, [5,5] purple, [6,5] blue',t(4,5)===2&&t(5,5)===4&&t(6,5)===1);
load(134);ok('L134 seven activated cells seeded',t(3,6)===1&&t(3,7)===0&&t(4,6)===4&&t(4,7)===3&&t(5,5)===0&&t(5,6)===2&&t(5,7)===1);
load(141);ok('L141 [0,2] purple, [3,2] gold, [4,2] red, [5,2] green, [1,0] purple',t(0,2)===4&&t(3,2)===3&&t(4,2)===0&&t(5,2)===2&&t(1,0)===4);
load(148);ok('L148 [3,6] gold',t(3,6)===3);
{const bad=[];for(let n=1;n<=150;n++){const l=L(n);for(const k of ['ice','mud']){const g=l.goals.find(g=>g.k===k);const cnt=k==='ice'?l.ice.length:l.floor.length;if(g&&cnt!==g.n)bad.push(n+' '+k)}const gc=l.goals.find(g=>g.k==='crate');if(gc&&l.rows.join('').split('C').length-1!==gc.n)bad.push(n+' crate');for(const [r,cc] of [...l.ice,...l.floor])if(l.rows[r][cc]!=='.')bad.push(n+' overlay off-board')
  for(const p of l.portals||[])for(const [r,cc] of [p[0],p[1]])if(l.rows[r][cc]==='x')bad.push(n+' portal inactive');if(l.pathCells)for(const [r,cc] of l.pathCells)if(l.rows[r][cc]==='x')bad.push(n+' path inactive')}
 ok('L1-150: objective counts match the board; portals and delivery paths on active cells',!bad.length,bad.join('; '))}
{const bad=[];for(let n=1;n<=150;n++){load(n);if(E.findGroups().length||!E.findMove())bad.push(n)}ok('L1-150: zero starting matches (incl. 2x2) and a legal opening move',!bad.length,bad.join(','))}
console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass');
