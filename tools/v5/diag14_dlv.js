const c=require('/home/claude/v5work/simv5.js');const E=c.__E;const COLS=8;
const colorOfP=p=>!p||p.carrot?-1:!p.sp?p.t:(p.sp=='row'||p.sp=='col')&&p.dc>=0?p.dc:-1;
function cellAt(S,r,c){return (r>=0&&r<S.R&&c>=0&&c<COLS)?S.cells[r][c]:null}
function lineCells(S,x){const t=colorOfP(x.p);const col=(r,c)=>{const y=cellAt(S,r,c);return y&&!y.b&&y.p?colorOfP(y.p):-2};
 const h=[x],v=[x];for(let k=x.c-1;col(x.r,k)==t;k--)h.push(cellAt(S,x.r,k));for(let k=x.c+1;col(x.r,k)==t;k++)h.push(cellAt(S,x.r,k));
 for(let k=x.r-1;col(k,x.c)==t;k--)v.push(cellAt(S,k,x.c));for(let k=x.r+1;col(k,x.c)==t;k++)v.push(cellAt(S,k,x.c));
 let cs=[];if(h.length>=3)cs=cs.concat(h);if(v.length>=3)cs=cs.concat(v.slice(1));if(!cs.length)cs=[x];return cs}
function evalAt(S,x){if(!E.localMatch(x))return 0;const cs=lineCells(S,x);let s=cs.length>=5?6:cs.length>=4?3:0;
 const t=colorOfP(x.p);if(S.goals.find(g=>g.k=='piece'&&g.t==t&&g.left>0))s+=cs.length*1.2;
 cs.forEach(y=>{if(y.fl&&y.fl.hp>0&&S.goals.some(g=>g.k=='mud'&&g.left>0))s+=2.5});
 const seen=new Set();cs.forEach(y=>[[0,1],[0,-1],[1,0],[-1,0]].forEach(([a,b])=>{const n=cellAt(S,y.r+a,y.c+b);if(n&&n.b){const key=n.b.o||n;if(seen.has(key))return;seen.add(key);
   const need=n.b.k!='lock'&&S.goals.some(g=>g.left>0&&g.k==n.b.k&&(g.k!='obj'||g.tok==n.b.o.tok));s+=need?4:0.5}}));
 cs.forEach(y=>{for(let r=y.r-1;r>=0;r--){const u=cellAt(S,r,y.c);if(!u)continue;if(u.p&&u.p.carrot){s+=4;break}if(u.b)break}});
 return s+x.r*0.05}
function legal(S){const out=[];const mov=x=>x&&!x.b&&x.p&&!x.p.tied;
 for(let r=0;r<S.R;r++)for(let cc=0;cc<COLS;cc++){const a=cellAt(S,r,cc);if(!mov(a))continue;
  if(a.p.sp)out.push({tap:a,score:6+(a.p.sp=='rainbow'?4:a.p.sp=='bomb'?3:2)});
  for(const [dr,dc] of [[0,1],[1,0]]){const b=cellAt(S,r+dr,cc+dc);if(!mov(b))continue;
   if(a.p.sp&&b.p.sp){out.push({a,b,score:14});continue}
   [a.p,b.p]=[b.p,a.p];let sc=0;if(E.localMatch(a)||E.localMatch(b))sc=1+evalAt(S,a)+evalAt(S,b);[a.p,b.p]=[b.p,a.p];
   if(a.p.sp||b.p.sp)sc=Math.max(sc,5);if(sc>0)out.push({a,b,score:sc})}}
 return out}
const ST={moves:0,laneAvail:0,lanePicked:0,gaps:0,stuck:[],deliveredDist:[0,0,0,0]};
const envs=S=>S.cells.flat().filter(x=>x&&x.p&&x.p.carrot);
function laneTargets(S){const e=envs(S);if(!e.length)return new Set();const low=e.reduce((a,b)=>b.r>a.r?b:a);const t=new Set();for(let r=low.r+1;r<S.R;r++){const y=cellAt(S,r,low.c);if(y)t.add(y)}return t}
function movHits(S,m,T){if(m.tap)return false;const {a,b}=m;[a.p,b.p]=[b.p,a.p];let hit=false;for(const x of [a,b]){if(E.localMatch(x)&&lineCells(S,x).some(y=>T.has(y)))hit=true}[a.p,b.p]=[b.p,a.p];return hit}
async function play(li,moves,greedy=.65){E.S=E.newState(li);const S=E.S;if(moves)S.moves=moves;E.buildBoard();E.initialFill();let guard=0,before=S.moves,left=0;
 while(!S.over&&guard++<300){const L=legal(S);if(!L.length){if(!E.findMove()){await E.shuffle()}continue}
  L.sort((x,y)=>y.score-x.score);const top=L.slice(0,Math.min(3,L.length));const m=Math.random()<greedy?top[0]:top[Math.floor(Math.random()*top.length)];
  {const T=laneTargets(S);if(T.size){ST.moves++;const av=L.some(q=>movHits(S,q,T));if(av){ST.laneAvail++;if(movHits(S,m,T))ST.lanePicked++}}}before=S.moves;if(m.tap)await E.tapSpecial(m.tap);else await E.trySwap(m.a,m.b);
  envs(S).forEach(x=>{const y=cellAt(S,x.r+1,x.c);if(y&&!y.p&&!y.b)ST.gaps++});
  if(S.over&&S.goals.every(g=>g.left<=0))left=before-1}
 ST.deliveredDist[3-envs(S).length]++;if(envs(S).length)ST.stuck.push(envs(S).map(x=>x.r).join('/'));
 return{won:S.goals.every(g=>g.left<=0),left,goalsLeft:S.goals.map(g=>g.left)}}
module.exports={play,E,ST};
if(require.main===module){(async()=>{const li=+process.argv[2]-1,n=+process.argv[3]||20;const t=Date.now();let w=0,ml=0;const fails=[];
 for(let i=0;i<n;i++){const r=await play(li);if(r.won){w++;ml+=r.left}else fails.push(r.goalsLeft.join('/'))}
 console.log(JSON.stringify({lv:li+1,n,wins:w,avgMovesLeft:+(ml/Math.max(1,w)).toFixed(1),fails:fails.slice(0,5),ms:Date.now()-t}))})()}
