// 500 opening-board validation: deterministic seed per level; checks no ready-made match, a legal move exists, goals load; prints board hash
let seed=1;Math.random=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
const c=require('/home/claude/v5work/simv5_env.js');const E=c.__E;const crypto=require('crypto');
const res={pass:0,fail:[],hash:{}};
for(let i=0;i<E.LEVELS.length;i++){const n=E.LEVELS[i].n;seed=1000+n;try{E.S=E.newState(i);E.buildBoard();E.initialFill();const S=E.S;
  const grid=S.cells.map(r=>r.map(x=>!x?'#':x.p?(x.p.carrot?'C':x.p.sp?x.p.sp[0]+x.p.dc:String(x.p.t)):x.b?('b'+(x.b.k||'')):'.').join(',')).join('/');
  const groups=(E.findGroups()||[]).length,mv=!!E.findMove(),goals=S.goals.length;
  res.hash[n]=crypto.createHash('sha256').update(grid+'|'+JSON.stringify(S.goals.map(g=>[g.k,g.tok||g.t,g.left]))).digest('hex').slice(0,16);
  if(groups===0&&mv&&goals>0)res.pass++;else res.fail.push([n,groups,mv,goals])}catch(e){res.fail.push([n,'ERR',String(e).slice(0,80)])}}
console.log(JSON.stringify(res))
