/* Good Boy Bobo — living moment screens (Ready, Paused, So Close, Out of Moves, Win, Out of Lives, Booster, Bones).
   Each screen gets a Seedance 2.5 clip made from its own approved art (first frame = the picture, so nothing jumps):
   the big moment plays once, then the moving part keeps looping for as long as the player stays.
   Files per screen (a/motion/mom/):  K_a.mp4 = big moment + one loop,  K_b.mp4 = loop with a 1.5 s run-up
   (for SeamLoop, so the repeat is never on screen),  K_p.webp = first frame.
   The clip covers art rows y..y+2293 of the 1290x2796 screen, with soft top/bottom edges into the still painting.
   The still characters stay underneath until the clip is really playing (fallback if video can't play).
   Off: ?motion=0, or reduced motion (system / gbb_settings.motion===0). */
(function(){
const Q=new URLSearchParams(location.search);
const off=()=>{if(Q.get('motion')==='0')return true;try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return true;return JSON.parse(localStorage.getItem('gbb_settings')||'{}').motion===0}catch(e){return false}};
const R='a/motion/mom/',V='?v=2',CH=2293;
const Y={ready:503,pause:250,fail:250,lose:250,win:250,lives:250,boost:250,bones:250};
const LEAD=1.5;
// Rambo's real barks, timed to the frame his mouth opens in each clip (seconds into the big moment)
const CUES={ready:[[1.50,'rambo_bark'],[1.96,'rambo_bark2']],boost:[[1.25,'rambo_bark'],[1.79,'rambo_bark2']],win:[[0.30,'rambo_double'],[1.38,'rambo_bark2']]};
const bark=n=>{try{window.BA&&BA.play&&BA.play(n,{gap:60})}catch(e){}};
const css=document.createElement('style');css.textContent=`
.gmvw{position:absolute;z-index:0;pointer-events:none}
.gmv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;object-fit:cover;pointer-events:none;max-width:none;
 -webkit-mask-image:linear-gradient(#0000,#000 5%,#000 95%,#0000);mask-image:linear-gradient(#0000,#000 5%,#000 95%,#0000)}
.gmv.full{-webkit-mask-image:linear-gradient(#0000,#000 5%);mask-image:linear-gradient(#0000,#000 5%)}`;
document.head.appendChild(css);
function mk(src,cls,poster){const v=document.createElement('video');
 Object.assign(v,{muted:true,playsInline:true,preload:'auto'});v.loop=false;
 v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('disablepictureinpicture','');
 v.className='gmv'+(cls?' '+cls:'');if(poster)v.poster=poster;v.src=src;return v}
const tryPlay=v=>{try{const p=v.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}};
let live=null;
function stop(){if(!live)return;live.dead=true;cancelAnimationFrame(live.raf);try{live.L&&live.L.pause()}catch(e){}
 live.els.forEach(v=>{try{v.pause();v.removeAttribute('src');v.load()}catch(e){}v.remove()});live.W&&live.W.remove();live=null}
/* attach(k, stage, place): stage = the scaled art layer; place(el,x,y,w,h) positions an element in art pixels;
   hide = still character images to hide once the clip is moving */
window.GMV={on:()=>!off(),attach(k,stage,place,hide){stop();if(off()||!Y[k]||!stage)return;
 const full=Y[k]+CH>=2796?' full':'';
 const A=mk(R+k+'_a.mp4'+V,full.trim(),R+k+'_p.webp'+V);
 const B=mk(R+k+'_b.mp4'+V,full.trim());B.style.opacity='0';
 // the clip goes right above the background painting, under the title and buttons; its own box keeps the
 // loop's stacking (SeamLoop layers its two copies) from ever rising above the screen's words and buttons
 const W=document.createElement('div');W.className='gmvw';W.appendChild(A);W.appendChild(B);
 stage.insertBefore(W,stage.firstChild);place(W,0,Y[k],1290,CH);
 const L=window.SeamLoop?SeamLoop(B):null;
 const st=live={els:[A,B,...(L?L.els.slice(1):[])],W,L,raf:0,dead:false,handed:false};
 A.addEventListener('playing',()=>{(hide||[]).forEach(e=>e&&(e.style.visibility='hidden'))},{once:true});
 tryPlay(A);
 const cues=(CUES[k]||[]).map(c=>({t:c[0],n:c[1],done:false}));
 // fire each bark on the frame that is actually on screen (phones can show frames a little behind the video clock)
 const fire=t=>{for(const c of cues)if(!c.done&&t>=c.t){c.done=true;if(t-c.t<0.25)bark(c.n)}};   // late (stalled) = skip rather than bark off the mouth
 if(A.requestVideoFrameCallback){st.vfc=true;const f=(now,md)=>{if(st.dead)return;fire(md.mediaTime);if(cues.some(c=>!c.done))A.requestVideoFrameCallback(f)};A.requestVideoFrameCallback(f)}
 // hand-off: 1.5 s before A ends, the loop starts hidden on the very same frames (its run-up) and takes over
 const tick=()=>{if(st.dead)return;st.raf=requestAnimationFrame(tick);
  if(!A.paused&&!st.vfc)fire(A.currentTime);
  if(!st.handed){
   if(A.duration&&A.currentTime>=A.duration-LEAD){st.handed=true;st.t0=performance.now();if(L)L.play();else{B.loop=true;tryPlay(B)}}
   else if(A.paused&&!document.hidden)tryPlay(A);   // dropped by the phone: start it again
   return}
  if(st.shown)return;
  const cur=L?L.current:B;
  const show=()=>{st.shown=true;cur.playbackRate=1;cur.style.transition='opacity .2s linear';cur.style.opacity='1';setTimeout(()=>{if(!st.dead){A.style.opacity='0';A.pause()}},220)};
  if(cur.paused||cur.currentTime<0.02){if(A.ended&&performance.now()-st.t0>2500)show();return}   // still starting (hidden); give up waiting after 2.5 s
  // phones start a hidden video late: nudge its speed until it is on the same frame as the big-moment clip, then swap
  const d=(A.ended?LEAD:A.currentTime-(A.duration-LEAD))-cur.currentTime;
  if(Math.abs(d)<0.04||A.ended)show();else cur.playbackRate=Math.max(.75,Math.min(1.35,1+d*2));
 };st.raf=requestAnimationFrame(tick);
 const vis=()=>{if(st.dead)return;if(document.hidden){A.pause();L?L.pause():B.pause()}else{if(!st.handed)tryPlay(A);else L?L.play():tryPlay(B)}};
 document.addEventListener('visibilitychange',vis);st.vis=vis},
 stop(){if(live&&live.vis)document.removeEventListener('visibilitychange',live.vis);stop()}};
})();
