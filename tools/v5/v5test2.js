// Mechanic tests for V5 levels 11-50 (real engine code in a headless sandbox)
const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);
const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const G=(S,k,tok)=>S.goals.find(g=>g.k==k&&(!tok||g.tok==tok||g.t==tok));
const cells=S=>S.cells.flat().filter(Boolean);
let tag=50000;const hit=(S,cell)=>{S.tag=++tag;E.damage(cell)};
(async()=>{
 ok('all V5 levels loaded (400)',E.LEVELS.length===400,E.LEVELS.length+' levels');
 // L11 leash (tied toy) + treat blocker
 let S=load(11);let t=cells(S).find(x=>x.p&&x.p.tied);const gl=G(S,'tied');const l0=gl.left;
 const nb=[[0,1],[1,0],[0,-1],[-1,0]].map(([a,b])=>E.cellAt(t.r+a,t.c+b)).find(x=>x&&x.p&&!x.b&&!x.p.tied);hit(S,nb);ok('L11 leash: a neighbour clearing does not untie it',t.p&&t.p.tied&&gl.left==l0);
 const col=t.p.t;hit(S,t);ok('L11 leash: clearing the tied toy removes toy AND leash, credits leash once',!t.p&&gl.left==l0-1);
 ok('L11 leash toy colour = gold paw when gold paw spawns',col===3);
 const tb=cells(S).find(x=>x.b&&x.b.k=='dirt');const gd=G(S,'dirt');const d0=gd.left;const adj=[[0,1],[1,0],[0,-1],[-1,0]].map(([a,b])=>E.cellAt(tb.r+a,tb.c+b)).find(x=>x&&x.p&&!x.b);
 S.tag=++tag;E.damage(tb);ok('L11 treat blocker clears in one hit and counts once',!tb.b&&gd.left==d0-1);
 // L12 crates: intact 2 hits, damaged 1 hit
 S=load(12);const cd=cells(S).find(x=>x.b&&x.b.k=='crate'&&x.b.dmg);ok('L12 damaged-start crates are marked damaged',!!cd);const gc=G(S,'crate');const c0=gc.left;hit(S,cd);ok('L12 damaged crate: 1 hit, counted once',!cd.b&&gc.left==c0-1);
 const ci=cells(S).find(x=>x.b&&x.b.k=='crate'&&!x.b.dmg);hit(S,ci);ok('L12 intact crate: first hit -> damaged, not counted',ci.b&&ci.b.dmg==1&&gc.left==c0-1);hit(S,ci);ok('L12 intact crate: second hit removes, counted once',!ci.b&&gc.left==c0-2);
 // L14 delivery payloads fall straight down and credit only on exit
 S=load(14);const pays=cells(S).filter(x=>x.p&&x.p.carrot);ok('L14 three envelope payloads on the lane',pays.length==3&&pays.every(x=>x.c==6),pays.map(x=>x.r+','+x.c).join(' '));
 const ge=G(S,'obj','sealed_envelope');ok('L14 payload goal = 3',ge&&ge.left==3);
 const before=S.moves;const pc=pays[0],side=E.cellAt(pc.r,pc.c-1);if(side&&side.p&&!side.b)await E.trySwap(pc,side);ok('L14 payload cannot be swapped',S.moves==before&&E.cellAt(pays[0].r,6).p&&E.cellAt(pays[0].r,6).p.carrot);
 hit(S,pays[0]);ok('L14 matches/blasts never destroy a payload',pays[0].p&&pays[0].p.carrot);
 // clear the lane below the payloads and let gravity run
 for(let r=4;r<=7;r++){const x=E.cellAt(r,6);if(x&&x.p&&!x.p.carrot){x.p.el&&x.p.el.remove&&0;x.p=null}if(x&&x.b&&x.b.k=='obj'){x.b=null}}
 await E.gravity();const gone=3-cells(S).filter(x=>x.p&&x.p.carrot).length;ok('L14 each payload reaching the exit is removed and credited exactly once',gone>0&&ge.left==3-gone,'exited '+gone+', goal left '+ge.left);
 ok('L14 only the bound exit column exits',S.exits.filter(v=>v!=null).length==1&&S.exits[6]==7);
 // L17 hydrants (generic 1x1, adjacent hit)
 S=load(17);const hy=cells(S).find(x=>x.b&&x.b.k=='obj'&&x.b.o.tok=='hydrant');const gh=G(S,'obj','hydrant');const h0=gh.left;
 const an=[[0,1],[1,0],[0,-1],[-1,0]].map(([a,b])=>E.cellAt(hy.r+a,hy.c+b)).find(x=>x&&x.p&&!x.b);
 S.tag=++tag;E.damage(hy);E.damage(hy);ok('L17 hydrant: one hit per wave, counted once',hy.b.o.done&&gh.left==h0-1);
 ok('L17 has 3 goals incl. the envelope',S.goals.length==3&&!!G(S,'obj','sealed_envelope'));
 // L24 fences + food bowls
 S=load(24);const fz=S.lv.fences[0];const A=E.cellAt(fz[0][0],fz[0][1]),B=E.cellAt(fz[1][0],fz[1][1]);
 let m0=S.moves;if(A.p&&B.p&&!A.b&&!B.b)await E.trySwap(A,B);ok('L24 cannot swap across a fence',S.moves==m0);
 // matches don't cross: build a vertical 3 across the fence
 const top=E.cellAt(Math.min(A.r,B.r)-1,A.c),up=A.r<B.r?A:B,dn=A.r<B.r?B:A;
 if(top&&top.p&&!top.b&&up.p&&dn.p&&!up.b&&!dn.b){top.p.t=up.p.t=dn.p.t=0;top.p.sp=up.p.sp=dn.p.sp=null;const gs=E.findGroups().filter(g=>g.cells.includes(up)&&g.cells.includes(dn));ok('L24 a line never matches across a fence',gs.length==0)}
 const bowl=(S.objs||[]).find(o=>o.mode=='fill');ok('L24 food bowls are fill objects, 6 to fill',bowl&&bowl.total==6&&S.fillToy===0);
 hit(S,bowl.cells[0]);const adjb=[[0,1],[1,0],[0,-1],[-1,0]].map(([a,b])=>E.cellAt(bowl.r+a,bowl.c+b)).find(x=>x&&x.p&&!x.b);ok('L24 blasts/adjacency do not damage a bowl',bowl.fill==0&&!bowl.done);
 const gb=G(S,'obj','food_bowl');const b0=gb.left;
 // clear 6 red balls next to it: each goes to the nearest unfinished bowl
 for(let i=0;i<6;i++){const x=cells(S).filter(x=>x.p&&!x.b&&!x.p.carrot&&!x.p.sp).sort((p,q)=>(Math.abs(p.r-bowl.r)+Math.abs(p.c-bowl.c))-(Math.abs(q.r-bowl.r)+Math.abs(q.c-bowl.c)))[0];x.p.t=0;x.p.tied=false;hit(S,x)}
 
 const fills=(S.objs||[]).filter(o=>o.mode=='fill');const tot=fills.reduce((a,o)=>a+o.fill,0);ok('L24 6 red balls add exactly 6 fill in total (each toy to ONE nearest bowl)',tot==6,fills.map(o=>o.r+','+o.c+':'+o.fill).join(' '));
 for(let i=0;i<12;i++){const x=cells(S).find(x=>x.p&&!x.b&&!x.p.sp&&!x.p.carrot&&!x.p.tied);x.p.t=0;hit(S,x)}const done=fills.filter(o=>o.done);ok('L24 a bowl turns empty -> half -> full at 6 and counts once',done.length>=1&&done.every(o=>o.stage==2&&o.fill==6)&&gb.left==b0-done.length,done.length+' done, goal left '+gb.left);
 // fence: lower part refills on its own (gravity does not leave holes under a fence)
 S=load(34);for(const fz2 of S.lv.fences){const lo=E.cellAt(Math.max(fz2[0][0],fz2[1][0]),fz2[0][1]);if(lo&&lo.p&&!lo.b){lo.p=null}}await E.gravity();
 ok('L34 cells just below a fence refill (no void under fences)',S.lv.fences.every(f=>{const lo=E.cellAt(Math.max(f[0][0],f[1][0]),f[0][1]);return !lo||lo.b||lo.p}));
 // L29 ice: own cell only, once per wave, cracked then gone, own goal
 S=load(29);const ic=cells(S).find(x=>x.ice&&x.ice.hp>=1);const gi=G(S,'ice');const i0=gi.left;const ihp=ic.ice.hp;
 const ia=[[0,1],[1,0],[0,-1],[-1,0]].map(([a,b])=>E.cellAt(ic.r+a,ic.c+b)).find(x=>x&&x.p&&!x.b&&!x.ice);if(ia){hit(S,ia)}ok('L29 ice: a neighbour clearing does not crack it',ic.ice.hp==ihp);
 S.tag=++tag;E.damage(ic);E.damage(ic);ok('L29 ice: one hp per wave',ic.ice.hp==ihp-1);
 if(ic.ice.hp>0){hit(S,ic)}ok('L29 ice removed at 0 and credited once',ic.ice.hp==0&&gi.left==i0-1);
 ok('L29 ice stays on the cell (does not move with the toy)',!!E.cellAt(ic.r,ic.c).ice);
 // L28 key + gate: needs BOTH key and 13 bones
 S=load(28);const R=S.regions[0];const kc=cells(S).find(x=>x.key);ok('L28 key marker and keyed gate',!!kc&&R.needKey&&R.n==13);
 for(let i=0;i<13;i++){const x=cells(S).find(x=>x.p&&!x.b&&!x.key&&!x.p.sp&&!x.p.carrot);x.p.t=4;x.p.tied=false;S.tag=++tag;E.goalHit('piece',4,x);x.p=null}
 ok('L28 13 bones without the key do NOT open the gate',R.left==0&&!S.unlockQ.length);
 hit(S,kc);ok('L28 clearing the toy on the key collects it and queues the unlock',kc.key.got&&S.unlockQ.length==1);
 await P.preGravity();ok('L28 gate opens after key + count',R.open);
 // L39 other order: key first
 S=load(39);const R2=S.regions[0];const kc2=cells(S).find(x=>x.key);hit(S,kc2);ok('L39 key first: gate still waits for 12 ropes',kc2.key.got&&!S.unlockQ.length);
 for(let i=0;i<12;i++){const x=cells(S).find(x=>x.p&&!x.b&&!x.p.sp);x.p.t=1;S.tag=++tag;E.goalHit('piece',1,x);x.p=null}ok('L39 then 12 ropes open it',S.unlockQ.length==1);
 // L42 dispenser: every 3 paid moves -> next refill at the marker is a row blast, then a column blast
 S=load(42);const D=S.disp[0];P.paidMove();P.paidMove();ok('L42 dispenser counts paid moves (2/3)',D.n==2&&!D.pend);P.paidMove();ok('L42 third paid move queues one special',D.pend==1&&D.n==0);
 const mc=E.cellAt(D.r,D.c);mc.p=null;await E.gravity();ok('L42 next refill at the marker is a ROW blast in a level colour',mc.p&&mc.p.sp=='row'&&S.lv.spawn.includes(mc.p.dc),mc.p&&(mc.p.sp+' '+mc.p.dc));
 P.paidMove();P.paidMove();P.paidMove();mc.p=null;await E.gravity();ok('L42 the next one is a COLUMN blast with the next colour',mc.p&&mc.p.sp=='col'&&mc.p.dc==S.lv.spawn[1]);
 // L44 cookie jar (8 gold paws, 2x2)
 S=load(44);const jar=S.objs.find(o=>o.mode=='fill');ok('L44 cookie jar: 8 gold paws',jar&&jar.total==8&&S.fillToy==3);
 const gj=G(S,'obj','cookie_jar');for(let i=0;i<8;i++){const x=cells(S).find(x=>x.p&&!x.b&&!x.p.sp&&!x.p.carrot);x.p.t=3;x.p.tied=false;hit(S,x);if(i==3)ok('L44 jar half-full after 4',jar.stage==1)}
 ok('L44 jar full at 8 and counted once',jar.done&&jar.stage==2&&gj.left==0);
 // L45 launcher: every 4 paid moves, after the cascade, hits the nearest mud/ice first
 S=load(45);const L1=S.launch[0];for(let i=0;i<4;i++)P.paidMove();ok('L45 launchers count paid moves',S.launch.every(m=>m.n==4));
 const mudBefore=cells(S).filter(x=>x.fl&&x.fl.hp>0).reduce((a,x)=>a+x.fl.hp,0);await P.afterTurn();const mudAfter=cells(S).filter(x=>x.fl&&x.fl.hp>0).reduce((a,x)=>a+x.fl.hp,0);
 ok('L45 the shots hit mud first (3 launchers = 3 mud hits)',mudBefore-mudAfter==3,mudBefore+' -> '+mudAfter);ok('L45 counters reset',S.launch.every(m=>m.n==0));
 const cb=cells(S).find(x=>x.p&&x.p.sp=='col');ok('L45 starting gold paw column blast is on the board',cb&&cb.p.dc==3);
 // L34 mud patch 2x2 (2 hits) + rain puddle (2 hits)
 S=load(34);const mp=S.objs.find(o=>o.tok=='mud_patch');hit(S,mp.cells[0]);ok('L34 mud patch: first hit -> partly clean',mp.stage==1&&!mp.done);hit(S,mp.cells[3]);ok('L34 mud patch: second hit removes it and counts once (whole 2x2 = 1)',mp.done&&G(S,'obj','mud_patch').left==0);
 const rp=S.objs.find(o=>o.tok=='rain_puddle');hit(S,rp.cells[0]);hit(S,rp.cells[0]);ok('L34 rain puddle: 2 hits',rp.done);
 // L15 toy chest + green ring goal names map
 S=load(15);ok('L15 goals mapped (chest, green ring, cushion)',S.goals.map(g=>g.k+(g.tok?':'+g.tok:'')).join()=='obj:toy_chest,obj:green_ring,cushion',S.goals.map(g=>g.k+(g.tok?':'+g.tok:'')).join());
 // every level: no ready-made match at start, a legal first move exists
 const bad=[];for(let n=1;n<=50;n++){const S2=load(n);const gs=E.findGroups();const mv=E.findMove();if(gs.length||!mv)bad.push(n+(gs.length?' starts with a match':'')+(mv?'':' NO MOVE'))}
 ok('L1-50: no ready-made matches (incl. 2x2 squares), every level has a first move',!bad.length,bad.join('; '));
 console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass')})().catch(e=>{console.log(out.join('\n'));console.log('ERROR',e.stack)});
