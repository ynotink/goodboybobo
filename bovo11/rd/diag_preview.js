/* Good Boy Bobo — preview-only performance/memory diagnostics (deployment instrumentation, not game code).
   Runs only on Antonio's preview phone (gbb_lifeprev / zhf) or with ?diag=1. Writes into the existing GBBD log, which the
   hidden viewer shows (5 quick taps in the top-left corner) and copies.
   Every 10 s, and on each screen change, it logs:
     fps and slow frames (>50 ms) since the last sample, the longest frame, the slowest tap-to-next-frame,
     what is alive: DOM nodes, pictures, videos, canvases, level frames, screens built,
     JS memory when the browser reports it (iOS Safari does not; the "UNEXPECTED RELOAD" boot line is the iOS memory-kill signal).
   Cost: one requestAnimationFrame callback per frame (a timestamp subtraction) and a small DOM count every 10 s. */
(function(){
 let on=false;try{on=localStorage.getItem('gbb_lifeprev')==='1'||localStorage.getItem('zhf')==='1'||/[?&]diag=1/.test(location.search)}catch(e){}
 if(!on||!window.GBBD)return;
 const L=(t,d)=>{try{GBBD.log(t,d)}catch(e){}};
 let last=performance.now(),frames=0,slow=0,worst=0,tapAt=0,tapWorst=0;
 function f(t){const d=t-last;last=t;frames++;if(d>50)slow++;if(d>worst)worst=d;
  if(tapAt){const lat=t-tapAt;tapAt=0;if(lat>tapWorst)tapWorst=lat}requestAnimationFrame(f)}
 requestAnimationFrame(f);
 addEventListener('pointerdown',()=>{tapAt=performance.now()},true);
 const count=doc=>{try{return{n:doc.getElementsByTagName('*').length,img:doc.images.length,vid:doc.getElementsByTagName('video').length,cv:doc.getElementsByTagName('canvas').length}}catch(e){return{n:0,img:0,vid:0,cv:0}}};
 let t0=performance.now();
 function sample(why){const now=performance.now(),secs=(now-t0)/1000;t0=now;
  const a=count(document);let sh={n:0,img:0,vid:0,cv:0};
  try{document.querySelectorAll('.scr').forEach(h=>{const r=h.shadowRoot;if(!r)return;sh.n+=r.querySelectorAll('*').length;sh.img+=r.querySelectorAll('img').length;sh.vid+=r.querySelectorAll('video').length;sh.cv+=r.querySelectorAll('canvas').length})}catch(e){}
  let g={n:0,img:0,vid:0,cv:0},gf=0;try{document.querySelectorAll('iframe').forEach(fr=>{gf++;try{const c=count(fr.contentDocument);g.n+=c.n;g.img+=c.img;g.vid+=c.vid;g.cv+=c.cv}catch(e){}})}catch(e){}
  let mem='';try{if(performance.memory)mem=' js '+Math.round(performance.memory.usedJSHeapSize/1e6)+'MB'}catch(e){}
  let scr='';try{scr=' on '+GBB_APP.cur+' built '+Object.keys(GBB_APP.S).join(',')}catch(e){}
  L('perf',(why?why+' | ':'')+Math.round(frames/secs)+'fps slow '+slow+' worst '+Math.round(worst)+'ms tap '+Math.round(tapWorst)+'ms | nodes '+(a.n+sh.n+g.n)+' pics '+(a.img+sh.img+g.img)+' vids '+(a.vid+sh.vid+g.vid)+' canvas '+(a.cv+sh.cv+g.cv)+' frames '+gf+mem+scr);
  frames=0;slow=0;worst=0;tapWorst=0}
 setInterval(()=>{if(!document.hidden)sample('')},10000);
 // a sample each time the visible screen changes
 let lastCur='';setInterval(()=>{let c='';try{c=GBB_APP.cur}catch(e){}if(c&&c!==lastCur){lastCur=c;setTimeout(()=>sample('now '+c),600)}},250);
 L('diag','preview diagnostics on (perf line every 10 s)');
})();
