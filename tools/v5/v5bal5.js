const {play,E}=require('./simbot_v5.js');
let s=1;Math.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
(async()=>{for(const n of process.argv[2].split(',').map(Number)){const li=n-1,lv=E.LEVELS[li];let w=0,port=0,err=0;const fails={};
 for(let i=0;i<100;i++){s=1000+i;let r;try{r=await play(li)}catch(e){err++;continue}port+=E.S.portN||0;if(r.won)w++;else{const k=r.goalsLeft.map((x,j)=>x>0?(lv.goals[j].tok||lv.goals[j].k):'').filter(Boolean).join('+');fails[k]=(fails[k]||0)+1}}
 console.log(JSON.stringify({n,moves:lv.moves,win:w,fails,err,portalsPerGame:(lv.portals||[]).length?port/100:undefined}))}})();
