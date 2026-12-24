const {play,E}=require('./simbot_v5.js');
let s=1;Math.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
(async()=>{const lvls=process.argv[2].split(',').map(Number);
for(const n of lvls){const lv=E.LEVELS[n-1],base=lv.moves,res=[];
 for(let add=1;add<=3;add++){lv.moves=base+add;let w=0;const fails={};
  for(let i=0;i<100;i++){s=1000+i;const r=await play(n-1);if(r.won)w++;else{const k=r.goalsLeft.map((x,j)=>x>0?(lv.goals[j].k+(lv.goals[j].tok||'')):'').filter(Boolean).join('+');fails[k]=(fails[k]||0)+1}}
  res.push([base+add,w,fails]);}
 lv.moves=base;console.log(JSON.stringify({level:n,base,res}))}})();
