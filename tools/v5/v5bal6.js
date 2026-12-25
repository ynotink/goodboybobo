const {play,E}=require('./simbot_v5.js');
let s=1;Math.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
(async()=>{for(const n of process.argv[2].split(',').map(Number)){const li=n-1,lv=E.LEVELS[li];let w=0,port=0,spr=0,err=0;const fails={},left=lv.goals.map(()=>0);const cnt={};
 for(let i=0;i<200;i++){s=1000+i;let r;try{r=await play(li)}catch(e){err++;continue}port+=E.S.portN||0;spr+=E.S.spreadN||0;if(r.won){w++;continue}
  const k=r.goalsLeft.map((x,j)=>x>0?(lv.goals[j].tok||lv.goals[j].k):'').filter(Boolean).join('+');fails[k]=(fails[k]||0)+1;r.goalsLeft.forEach((x,j)=>left[j]+=x);
  E.S.cells.flat().forEach(c=>{if(!c)return;const t=[];if(c.fl&&c.fl.hp>0&&!c.fl.nuis)t.push('mud');if(c.ice&&c.ice.hp>0)t.push('ice');if(c.b&&c.b.k=='cushion')t.push('cush');if(c.b&&c.b.k=='crate')t.push('crate');t.forEach(k=>{const key=k+'['+c.r+','+c.c+']';cnt[key]=(cnt[key]||0)+1})})}
 const f=200-w-err;console.log(JSON.stringify({n,moves:lv.moves,win:w/2,err,fails,avgLeft:lv.goals.map((g,j)=>(g.tok||g.k)+' '+(f?(left[j]/f).toFixed(1):0)+'/'+g.n),top:Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>k+'x'+v).join(' '),portalsPerGame:(lv.portals||[]).length?port/200:undefined,spreadPerGame:(lv.spread||[]).length?spr/200:undefined}))}})();
