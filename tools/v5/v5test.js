const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const P=c.GBPILOT;
const load=i=>{E.S=E.newState(i);E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
(async()=>{
 // L1 suggested swap
 let S=load(0);let a=E.cellAt(1,1),b=E.cellAt(1,2);[a.p,b.p]=[b.p,a.p];ok('L1 suggested swap makes a match',E.localMatch(a)||E.localMatch(b));[a.p,b.p]=[b.p,a.p];
 // L2 match-four makes a native striped special
 S=load(1);await E.trySwap(E.cellAt(3,4),E.cellAt(3,5));const sp=S.cells.flat().filter(x=>x&&x.p&&x.p.sp).map(x=>x.p.sp+'@'+x.r+','+x.c);
 ok('L2 opening swap creates a match-four special',sp.length>0,sp.join(' '));ok('L2 move used',S.moves==13);
 // L3 crates count once at removal
 S=load(2);const cr=S.cells.flat().find(x=>x&&x.b&&x.b.k=='crate');ok('L3 intact crate starts with 2 hits',cr.b.hp==2&&!cr.b.dmg);
 S.tag=1001;E.damage(cr);ok('L3 first hit -> crate_damaged, not counted yet',cr.b&&cr.b.hp==1&&cr.b.dmg==1&&S.goals[0].left==10);
 E.damage(cr);ok('L3 only one damage per wave',cr.b&&cr.b.hp==1);
 S.tag=1002;E.damage(cr);ok('L3 second hit removes it and counts once',!cr.b&&S.goals[0].left==9,'left '+S.goals[0].left);
 S.tag=1003;E.damage(cr);ok('L3 no double count',S.goals[0].left==9);
 // L4 floor
 S=load(3);const f=S.cells.flat().find(x=>x&&x.fl);S.tag=2001;E.damage(f);ok('L4 clearing the toy on mud cleans it',f.fl.hp==0&&S.goals[0].left==15);
 const nf=S.cells.flat().find(x=>x&&x.fl&&x.fl.hp>0);const nbr=[[0,1],[1,0],[0,-1],[-1,0]].map(([dr,dc])=>E.cellAt(nf.r+dr,nf.c+dc)).find(x=>x&&!x.fl&&x.p);
 if(nbr){S.tag=2002;E.damage(nbr);ok('L4 clearing a neighbour leaves mud alone',nf.fl.hp==1)}
 S.tag=2003;const e=S.cells.flat().find(x=>x&&x.fl&&x.fl.hp>0);e.p=null;E.damage(e);ok('L4 a blast on an empty mud square cleans it once',e.fl.hp==0);
 // L5 cushion
 S=load(4);const cu=S.cells.flat().find(x=>x&&x.b&&x.b.k=='cushion'&&x.b.hp==2);S.tag=3001;E.damage(cu);E.damage(cu);ok('L5 cushion: two hits in one wave = one hit',cu.b&&cu.b.hp==1);
 S.tag=3002;E.damage(cu);ok('L5 cushion clears at 0 and counts once',!cu.b&&S.goals[0].left==15);
 // L6 full cushion 3 states
 S=load(5);const cf=S.cells.flat().find(x=>x&&x.b&&x.b.k=='cushion'&&x.b.hp==3);let st=[];for(let t=0;t<3;t++){S.tag=4001+t;E.damage(cf);st.push(cf.b?cf.b.hp:0)}ok('L6 full cushion goes 3 -> 2 -> 1 -> gone',st.join()=='2,1,0');
 // L7 floor 2 layers + cushion same wave
 S=load(6);const f2=S.cells.flat().find(x=>x&&x.fl&&x.fl.hp==2);S.tag=5001;E.damage(f2);E.damage(f2);ok('L7 two-layer mud needs two separate waves',f2.fl.hp==1);S.tag=5002;E.damage(f2);ok('L7 second wave cleans it',f2.fl.hp==0&&S.goals[0].left==15);
 // L8 locked shed
 S=load(7);const R=S.regions[0];const lc=R.cells.find(x=>x.p);S.tag=6001;E.damage(lc);ok('L8 locked cells ignore damage',!!lc.p&&lc.b.k=='lock');
 const nb=[[0,-1]].map(([dr,dc])=>E.cellAt(lc.r+dr,lc.c+dc))[0];
 const before=S.moves;if(nb&&nb.p&&!nb.b){await E.trySwap(nb,lc)}ok('L8 can\'t swap into the locked shed',S.moves==before);
 // count 7 gold paws through the real goal path
 for(let i=0;i<7;i++){const cell=S.cells.flat().find(x=>x&&!x.b&&x.p&&x.p.t==3&&!x.p.sp);if(!cell){S.cells.flat().find(x=>x&&!x.b&&x.p&&!x.p.sp).p.t=3;i--;continue}S.tag=6100+i;E.damage(cell)}
 ok('L8 seven paws leave one on the lock',R.left==1&&!R.open,'left '+R.left);
 const cell8=S.cells.flat().find(x=>x&&!x.b&&x.p&&!x.p.sp);cell8.p.t=3;S.tag=6200;E.damage(cell8);ok('L8 eighth paw queues the unlock (opens after the wave)',R.left==0&&!R.open&&S.unlockQ.length==1);
 await P.preGravity();ok('L8 shed opens once; cells come back with their toys/cushions',R.open&&R.cells.every(x=>!x.b||x.b.k=='cushion'),R.cells.filter(x=>x.b).length+' cushions');
 ok('L8 paw goal counted the same events',S.goals[0].left==0);
 // L9 buried ball
 S=load(8);const o=S.objs[0];S.tag=7001;E.damage(o.cells[0]);E.damage(o.cells[3]);ok('L9 two touches in one wave = one stage',o.stage==1&&o.hp==1);
 S.tag=7002;E.damage(o.cells[1]);ok('L9 second wave reveals and counts once',o.done&&S.goals[0].left==0&&S.rel.length==1);
 await P.preGravity();ok('L9 all four squares released together',o.cells.every(x=>!x.b));
 // L10 chest frozen until unlock
 S=load(9);const ch=S.objs[0];S.tag=8001;E.damage(ch.cells[0]);ok('L10 chest takes no hit while locked',ch.hp==2&&ch.stage==0);
 const R2=S.regions[0];for(let i=0;i<10;i++){const cl=S.cells.flat().find(x=>x&&!x.b&&x.p&&!x.p.sp);cl.p.t=3;S.tag=8100+i;E.damage(cl)}await P.preGravity();
 ok('L10 ten paws open the shed',R2.open);S.tag=8200;E.damage(ch.cells[2]);ok('L10 chest hittable after unlock',ch.stage==1);
 // retry restores everything
 S=load(9);ok('Retry restores grid, locks and goals',S.regions[0].left==10&&S.objs[0].hp==2&&S.goals.every(g=>g.left==g.n));
 console.log(out.join('\n'))})();
