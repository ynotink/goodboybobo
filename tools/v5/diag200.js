const {play,E}=require('./simbot_v5.js');
let s=1;Math.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
(async()=>{for(const n of process.argv[2].split(',').map(Number)){const lv=E.LEVELS[n-1];let w=0;const cnt={},gl=lv.goals.map(()=>[]);let f=0;
 for(let i=0;i<200;i++){s=1000+i;const r=await play(n-1);if(r.won){w++;continue}f++;r.goalsLeft.forEach((x,j)=>gl[j].push(x));
  const S=E.S;S.cells.flat().forEach(c=>{if(!c)return;const t=[];if(c.fl&&c.fl.hp>0)t.push('mud');if(c.ice&&c.ice.hp>0)t.push('ice');if(c.cu&&c.cu.hp>0||c.b&&c.b.k=='cushion')t.push('cush');if(c.p&&c.p.carrot)t.push('env');t.forEach(k=>{const key=k+'@'+c.r+','+c.c;cnt[key]=(cnt[key]||0)+1})})}
 const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>k+'×'+v).join(' ');
 console.log(n,'moves',lv.moves,'win',(w/2).toFixed(1)+'%','fails',f,'avg left',lv.goals.map((g,j)=>(g.tok||g.k)+':'+(gl[j].reduce((a,b)=>a+b,0)/Math.max(1,gl[j].length)).toFixed(1)+'/'+g.n).join(' '),'| most-left cells',top)}})();
