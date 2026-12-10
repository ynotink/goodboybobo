/* Good Boy Bobo — living moment screens (Ready, Paused, So Close, Out of Moves, Win, Out of Lives, Booster, Bones).
   Each screen gets a Seedance 2.5 clip made from its own approved art (first frame = the picture, so nothing jumps):
   the big moment plays once, then the moving part keeps going for as long as the player stays.
   One file per screen (a/motion/mom/K_l.mp4) = big moment + about 30 s of the seamless loop, so the phone never
   has to restart or swap videos while you watch (iPhones freeze for a moment when they do). Only after that does
   it jump back to the loop start. K_p.webp = first frame, shown instantly.
   The clip covers art rows y..y+2293 of the 1290x2796 screen, with soft top/bottom edges into the still painting.
   The still characters stay underneath until the clip is really playing (fallback if video can't play).
   Rambo's barks are fired on the frame his mouth opens. Off: ?motion=0, or reduced motion. */
(function(){
const Q=new URLSearchParams(location.search);
const off=()=>{if(Q.get('motion')==='0')return true;try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return true;return JSON.parse(localStorage.getItem('gbb_settings')||'{}').motion===0}catch(e){return false}};
const R='a/motion/mom/',V='?v=4',CH=2293;
const Y={ready:503,pause:250,fail:250,lose:250,win:250,lives:250,boost:250,bones:250};
// where the loop starts inside each file (end of the big moment), seconds
const IN={ready:6.0417,pause:4.0417,fail:4.5417,lose:3.375,win:6.0417,lives:2.2917,boost:2.75,bones:6.0417};
// Rambo's real barks, timed to the frame his mouth opens (seconds into the big moment)
const CUES={ready:[[1.50,'rambo_bark'],[1.96,'rambo_bark2']],boost:[[1.25,'rambo_bark'],[1.79,'rambo_bark2']],win:[[0.30,'rambo_double'],[1.38,'rambo_bark2']]};
const bark=n=>{try{window.BA&&BA.play&&BA.play(n,{gap:60})}catch(e){}};
const css=document.createElement('style');css.textContent=`
.gmvw{position:absolute;z-index:0;pointer-events:none}
.gmv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;object-fit:cover;pointer-events:none;max-width:none;
 -webkit-mask-image:linear-gradient(#0000,#000 5%,#000 95%,#0000);mask-image:linear-gradient(#0000,#000 5%,#000 95%,#0000)}
.gmv.full{-webkit-mask-image:linear-gradient(#0000,#000 5%);mask-image:linear-gradient(#0000,#000 5%)}`;
document.head.appendChild(css);
// first frames load with the game, so a screen never opens on an empty spot
addEventListener('load',()=>setTimeout(()=>{if(off())return;Object.keys(Y).forEach(k=>{const i=new Image();i.src=R+k+'_p.webp'+V})},1500));
const tryPlay=v=>{try{const p=v.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}};
let live=null;
function stop(){if(!live)return;live.dead=true;cancelAnimationFrame(live.raf);document.removeEventListener('visibilitychange',live.vis);
 const v=live.v;try{v.pause();v.removeAttribute('src');v.load()}catch(e){}live.W.remove();live=null}
/* attach(k, stage, place, hide): stage = the scaled art layer; place(el,x,y,w,h) positions an element in art pixels;
   hide = still character images to hide once the clip is moving */
window.GMV={on:()=>!off(),has:k=>!off()&&!!Y[k],attach(k,stage,place,hide){stop();if(off()||!Y[k]||!stage)return;
 const v=document.createElement('video');
 Object.assign(v,{muted:true,playsInline:true,preload:'auto',autoplay:true});v.loop=false;
 v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('disablepictureinpicture','');
 v.className='gmv'+(Y[k]+CH>=2796?' full':'');v.poster=R+k+'_p.webp'+V;v.src=R+k+'_l.mp4'+V;
 // the clip goes right above the background painting, under the title and buttons
 const W=document.createElement('div');W.className='gmvw';W.appendChild(v);stage.insertBefore(W,stage.firstChild);place(W,0,Y[k],1290,CH);
 const st=live={v,W,raf:0,dead:false};
 v.addEventListener('playing',()=>{(hide||[]).forEach(e=>e&&(e.style.visibility='hidden'))},{once:true});
 const cues=(CUES[k]||[]).map(c=>({t:c[0],n:c[1],done:false}));
 const fire=t=>{for(const c of cues)if(!c.done&&t>=c.t){c.done=true;if(t-c.t<0.25)bark(c.n)}};   // late (stalled) = skip rather than bark off the mouth
 // barks follow the frame that is actually on screen
 if(v.requestVideoFrameCallback){st.vfc=true;const f=(now,md)=>{if(st.dead)return;fire(md.mediaTime);if(cues.some(c=>!c.done))v.requestVideoFrameCallback(f)};v.requestVideoFrameCallback(f)}
 const wrap=()=>{try{v.currentTime=IN[k]}catch(e){}tryPlay(v)};   // after ~30 s: back to the start of the loop (never the big moment again)
 v.addEventListener('ended',wrap);
 const tick=()=>{if(st.dead)return;st.raf=requestAnimationFrame(tick);
  if(!st.vfc&&!v.paused)fire(v.currentTime);
  if(v.duration&&v.currentTime>=v.duration-0.06&&!v.seeking)wrap();
  else if(v.paused&&!v.ended&&!document.hidden&&v.readyState>=2)tryPlay(v)};   // dropped by the phone: start it again
 st.raf=requestAnimationFrame(tick);
 st.vis=()=>{if(st.dead)return;document.hidden?v.pause():tryPlay(v)};document.addEventListener('visibilitychange',st.vis);
 tryPlay(v)},
 stop};
})();
