
let s=1;Math.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
(async()=>{for(const f of ['./diag14_orig.js','./diag14_dlv.js']){const B=require(f);let w=0;const N=200;
 for(let i=0;i<N;i++){s=1000+i;const r=await B.play(13);if(r.won)w++}
 const st=B.ST,cnt={};st.stuck.forEach(k=>cnt[k]=(cnt[k]||0)+1);
 console.log(JSON.stringify({bot:f,win:100*w/N,envelopesDeliveredPerGame:st.deliveredDist,movesWithEnvelopeOnBoard:st.moves,movesWhereALaneClearingMoveExisted:st.laneAvail,botPickedIt:st.lanePicked,gapsUnderEnvelopeAfterMoves:st.gaps,finalEnvelopeRows:Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,6)}))}})();
