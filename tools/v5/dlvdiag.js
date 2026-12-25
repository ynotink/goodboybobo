// L235/L267 delivery diagnosis: (1) static obstructions in the lane at start and on losses, (2) same seeds with a bot that values clearing under the ring
const base=require('./simbot_v5.js');
let s=1;Math.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
(async()=>{for(const n of [235,267]){const E=base.E;const lv=E.LEVELS[n-1];const lane=lv.pathCells;
 let w=0,stuck={},staticHits=0,loss=0;
 for(let i=0;i<200;i++){s=1000+i;const r=await base.play(n-1);if(r.won){w++;continue}loss++;const S=E.S;
  const ring=S.cells.flat().find(x=>x&&x.p&&x.p.carrot);const row=ring?ring.r:'exited';stuck[row]=(stuck[row]||0)+1;
  if(ring){for(let rr=ring.r+1;rr<=lv.exitCells[0][0];rr++){const c=S.cells[rr][ring.c];if(c&&c.b&&c.b.k!=='lock'){staticHits++;break}}}}
 const st0=(()=>{E.S=E.newState(n-1);E.buildBoard();E.initialFill();return lane.filter(([r,c])=>{const x=E.cellAt(r,c);return !x||x.b}).length})();
 console.log(JSON.stringify({level:n,moves:lv.moves,lane:lane.map(x=>x.join()).join(' '),staticCellsInLaneAtStart:st0,win:w/2,losses:loss,ringRowAtLoss:stuck,lossesWithAFixedBlockerBelowRing:staticHits}))}
 delete require.cache[require.resolve('./simbot_v5.js')];
})().then(async()=>{const alt=require('./simbot_dlv.js');for(const n of [235,267]){let w=0;for(let i=0;i<200;i++){s=1000+i;const r=await alt.play(n-1);if(r.won)w++}console.log(JSON.stringify({level:n,winWithDeliveryAwareMoveChoice:w/2}))}});
