// Balancing Pass 4 checks (real engine code, headless)
const c=require('/home/claude/v5work/simv5.js');const E=c.__E;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const bad=[];for(let n=51;n<=100;n++){const l=L(n);const gi=l.goals.find(g=>g.k==='ice'),gm=l.goals.find(g=>g.k==='mud');
 if(gi&&l.ice.length!==gi.n)bad.push(n+' ice '+l.ice.length+'/'+gi.n);if(gm&&l.floor.length!==gm.n)bad.push(n+' mud '+l.floor.length+'/'+gm.n);
 for(const [r,cc] of [...l.ice,...l.floor])if(l.rows[r][cc]!=='.')bad.push(n+' overlay on inactive/blocked ['+r+','+cc+']')}
ok('L51-100: every ice/mud objective count equals its overlay count, all on active open cells',!bad.length,bad.join('; '));
const t=(n,r,cc)=>E.cellAt(r,cc)&&E.cellAt(r,cc).p&&E.cellAt(r,cc).p.t;
load(69);ok('L69 [5,0]-[5,2] active red/blue/red',t(69,5,0)===0&&t(69,5,1)===1&&t(69,5,2)===0);
load(85);ok('L85 [7,4] gold, [7,5] blue, [6,5] gold, [7,0]/[7,1]/[6,2] red',t(85,7,4)===3&&t(85,7,5)===1&&t(85,6,5)===3&&t(85,7,0)===0&&t(85,7,1)===0&&t(85,6,2)===0);
{const S=load(85);const cu=[[6,1],[5,1],[6,6],[5,6]].map(([r,cc])=>E.cellAt(r,cc).b);ok('L85 cushions [6,1] [5,1] [6,6] [5,6] now worn (1 hit)',cu.every(b=>b&&b.k==='cushion'&&b.hp===1),cu.map(b=>b&&b.hp).join(','))}
{load(92);const a=E.cellAt(5,6),b=E.cellAt(5,7);const ta=a.p.t,tb=b.p.t;a.p.t=tb;b.p.t=ta;const g=E.findGroups();a.p.t=ta;b.p.t=tb;
 ok('L92 [5,4] red, [4,5]-[4,7] blue/green/gold; swap [5,6]<->[5,7] makes the vertical gold match through [6,7]',t(92,5,4)===0&&t(92,4,5)===1&&t(92,4,6)===2&&t(92,4,7)===3&&g.length>0&&g.some(G=>(G.cells||G).some(x=>x.r===6&&x.c===7)))}
load(95);ok('L95 [4,3] red, [5,3] blue, [6,0] red, [6,7] green',t(95,4,3)===0&&t(95,5,3)===1&&t(95,6,0)===0&&t(95,6,7)===2);
load(96);ok('L96 [2,5] gold, ice moved to [3,6]',t(96,2,5)===3&&L(96).ice.some(x=>x[0]===3&&x[1]===6)&&!L(96).ice.some(x=>x[0]===2&&x[1]===7));
console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass');
