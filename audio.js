window.GBB_BUILD=26;
// temporary build tag (bottom-left) so we always know which version the phone is showing
addEventListener('DOMContentLoaded',()=>{if(!window.GBB_REVIEW)return;const t=document.createElement('div');t.textContent='build '+GBB_BUILD+' · '+(location.protocol==='file:'?'built-in copy':'live');t.style.cssText='position:fixed;left:6px;bottom:6px;z-index:99999;font:700 11px system-ui;color:#fff;background:rgba(0,0,0,.55);padding:3px 7px;border-radius:8px;pointer-events:none';document.body.appendChild(t)});
/* Good Boy Bobo — audio engine.
   Music: seamless loops, songs fade in from their start, crossfade when the song changes,
   fade out before leaving a page, and only continue mid-song when hopping straight between screens
   that share the same song. Effects: decoded ahead of time (never late), musical ones pre-rendered
   in the key of the song that is playing. Voice and barks gently dip the music. */
(function(){
/* inside the app shell: every screen shares the shell's one audio engine, so music never restarts and nothing pops between screens */
let SH=null;try{if(window.parent!==window&&window.parent.GBB_SHELL)SH=window.parent.GBB_SHELL}catch(e){}
if(SH){const P=window.parent.BA;let mine=null;window.GBB_FRAMED=true;
 window.BA={music:n=>{mine=n;if(SH.active(window))P.music(n)},play:(n,o)=>{if(SH.active(window))return P.play(n,o)},apply:()=>P.apply(),nav:u=>SH.go(new URL(u,location.href).href,window),MUS:P.MUS,chMusic:c=>P.chMusic(c),unlock:()=>P.unlock(),
  get mine(){return mine},get shift(){return P.shift},get playing(){return P.playing},get state(){return P.state},get ready(){return P.ready}};
 ['pointerdown','touchstart','touchend','keydown'].forEach(e=>addEventListener(e,()=>P.unlock(),{capture:true,passive:true}));
 addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('.tap,.imgbtn,.bimg,.gnav .it,.nav .it,.qb,.btn');if(el&&!el.dataset.nosnd)P.play(el.dataset.snd||'tap',{gap:80})},true);
 // links between screens go through the shell too
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target||e.defaultPrevented)return;const u=new URL(a.getAttribute('href'),location.href);if(u.origin!==location.origin)return;e.preventDefault();BA.nav(u.href)});
 // while this screen is hidden behind another one: hold its animation frames and park its videos (so it costs nothing)
 const _raf=window.requestAnimationFrame.bind(window),held=[];window.GBB_HIDDEN=false;
 window.requestAnimationFrame=cb=>{if(window.GBB_HIDDEN){held.push(cb);return 0}return _raf(cb)};
 const MP=HTMLMediaElement.prototype,_play=MP.play,_pause=MP.pause;
 MP.play=function(){this._want=true;if(window.GBB_HIDDEN)return Promise.resolve();return _play.apply(this,arguments)};
 MP.pause=function(){this._want=false;return _pause.apply(this,arguments)};
 document.addEventListener('play',e=>{if(window.GBB_HIDDEN&&e.target.pause&&!e.target._peek){e.target._want=true;_pause.call(e.target)}},true);
 window.GBB_hide=()=>{if(window.GBB_HIDDEN)return;window.GBB_HIDDEN=true;document.querySelectorAll('video,audio').forEach(v=>{v._want=!v.paused;_pause.call(v)});
  try{dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))}catch(e){}};
 window.GBB_show=()=>{const was=window.GBB_HIDDEN;window.GBB_HIDDEN=false;document.querySelectorAll('video.scene').forEach(v=>v._peek=false);if(was){const h=held.splice(0);h.forEach(cb=>_raf(cb));
   document.querySelectorAll('video,audio').forEach(v=>{if(v._want)_play.call(v).catch(()=>{})});
   try{dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))}catch(e){}}
  if(mine)P.music(mine)};
 // while a screen slides in under your thumb, its living scene already plays (so it never lands frozen)
 window.GBB_peek=on=>{if(!window.GBB_HIDDEN)return;document.querySelectorAll('video.scene').forEach(v=>{if(on){v._want=true;v._peek=true;_play.call(v).catch(()=>{})}else{v._peek=false;_pause.call(v)}})};
 if(SH.startHidden&&SH.startHidden(window))window.GBB_HIDDEN=true;
 const sa=()=>{const r=document.documentElement.style;r.setProperty('--sat',SH.sat+'px');r.setProperty('--sab',SH.sab+'px')};sa();
 const rd=()=>SH.ready(window);addEventListener('load',()=>_raf(()=>_raf(rd)));document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>_raf(()=>_raf(rd)),/game_(new|v5)/.test(location.pathname)?2500:2200));
 return}
const AB=(document.currentScript&&document.currentScript.src||'').replace(/audio\.js.*$/,'');
// opened on its own (not inside the app shell)? hop into the shell so the whole app shares one engine
if(!window.GBB_SHELL_HOST&&window.parent===window&&!/[?&]solo=1/.test(location.search)&&!window.GBB_REVIEW&&location.protocol!=='file:'){
 const rel=location.href.slice(AB.length);if(/^(bovo11\/(index|shop|toys|friends|settings)|bovo10\/index|game_new|game_v5)\.html/.test(rel)){location.replace(AB+'index.html?start='+encodeURIComponent(rel.replace(/([?&])b=\d+&?/,'$1').replace(/[?&]$/,'')));return}}
const MUS={home:'Theme',rooms:'inside_myself',
 ch:['Backyard_Groove','Things_to_Do','On_My_Mind','Breezy_Love','Groove','Rainy_Day_Love','Groove_2','Find_a_Way','Love_on_the_Way','Always_with_You']};
const TONAL=['swap','match','special','rainbow','star','win','lose','buy','combo0','combo1','combo2','combo3','combo4','combo5','combo6','combo7','starland0','starland1','starland2'];
const PLAIN=['tap','badswap','striped','bomb','mega','crate','dirt','leash','lowmoves','crunch0','crunch1','crunch2','blast','boom','shimmer','popper'];
const VOICE=['voice_m6','voice_m9'],BARK=['rambo_bark','rambo_bark2','rambo_double','rambo_triple'];
const LV={music:.42,sfx:1,voice:.5,bark:.48,tap:.4};
const FADE_IN=1.8,XFADE=1.6,RESUME_WINDOW=25;
const lastPos={};let AC=null,bus={},META=null,buf={},loading={},cur=null,shift=0,unlocked=false,want=null,last={},leaving=false;
const ST=()=>{let s={music:70,sounds:80,barks:1};try{Object.assign(s,JSON.parse(localStorage.getItem('gbb_settings')||'{}'))}catch(e){}return s};
const muted=()=>{try{const p=JSON.parse(localStorage.getItem('gbb_play')||'{}');return p.sound===0||p.sound===false}catch(e){return false}};
// iPhone: play the game's music and sounds even when the ring/silent switch is on silent (like other games do)
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
function ctx(){if(AC)return AC;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 try{AC=new C({latencyHint:'interactive'})}catch(e){AC=new C()}
 bus.master=AC.createGain();
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-6;comp.knee.value=6;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.15; // safety glue, never clips
 bus.master.connect(comp);comp.connect(AC.destination);
 for(const k of ['music','sfx','voice']){bus[k]=AC.createGain();bus[k].connect(bus.master)}
 bus.duck=AC.createGain();bus.duck.connect(bus.music);apply();return AC}
function apply(){if(!AC)return;const s=ST(),m=muted()?0:1,t=AC.currentTime;
 bus.music.gain.setTargetAtTime(LV.music*(s.music/100)*m,t,.08);
 bus.sfx.gain.setTargetAtTime(LV.sfx*(s.sounds/100)*m,t,.08);
 bus.voice.gain.setTargetAtTime((s.sounds/100)*m,t,.08)}
function load(path){if(buf[path])return Promise.resolve(buf[path]);if(loading[path])return loading[path];
 loading[path]=fetch(path).then(r=>r.arrayBuffer()).then(a=>new Promise((res,rej)=>ctx().decodeAudioData(a,res,rej))).then(b=>(buf[path]=b)).catch(()=>null);return loading[path]}
const pathOf=n=>TONAL.includes(n)?`${AB}au/k${shift}/${n}.mp3`:`${AB}au/${n}.mp3`;
async function meta(){if(META)return META;try{META=await (await fetch(AB+'au/mus/music.json?v='+window.GBB_BUILD)).json()}catch(e){META={}}return META}
// decode everything ahead of time, a few at a time so gameplay never stutters
let qBusy=false;const queue=[];
function preloadAll(){try{v5preload()}catch(e){}try{kidsPreload()}catch(e){}const list=[...PLAIN,...TONAL,...VOICE,...BARK].map(pathOf);list.forEach(p=>{if(!buf[p]&&!queue.includes(p))queue.push(p)});pump()}
async function pump(){if(qBusy)return;qBusy=true;while(queue.length){const p=queue.shift();await load(p);await new Promise(r=>setTimeout(r,25))}qBusy=false}
// ---------- music ----------
function ramp(g,to,dur){const t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(to,t+dur)}
// blend the end of the loop into the audio just before the loop start (equal-power), so the jump back is seamless
function bake(b,m){if(b._baked)return;b._baked=1;const sr=b.sampleRate,N=Math.round((m.xf||.05)*sr),e=Math.round(m.loopEnd*sr),s0=Math.round(m.loopStart*sr);
 const e2=Math.min(e,b.length);if(e2!==e){m.loopEnd=e2/sr}
 if(s0<N||e2<N)return;for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);
  for(let i=0;i<N;i++){const t=(i+.5)/N,g1=Math.cos(t*Math.PI/2),g2=Math.sin(t*Math.PI/2);d[e2-N+i]=d[e2-N+i]*g1+d[s0-N+i]*g2}}}
async function music(name){want=name;if(!unlocked)return;const ac=ctx();if(!ac)return;const M=await meta();const m=M[name];if(!m)return;
 if(cur&&cur.name==name)return;
 const b=await load(AB+'au/mus/'+m.file+'?v='+window.GBB_BUILD);if(!b||want!==name||leaving)return;bake(b,m);
 const newShift=m.shift||0;if(newShift!==shift){shift=newShift;preloadAll()}
 let pos=0,fade=FADE_IN;
 try{const r=JSON.parse(sessionStorage.getItem('gbb_mus')||'null');
  if(r&&r.name==name&&(Date.now()-r.at)/1000<RESUME_WINDOW){pos=r.pos;fade=0.7}}catch(e){}
 if(pos>=m.loopEnd)pos=m.loopStart+((pos-m.loopStart)%(m.loopEnd-m.loopStart));
 const src=ac.createBufferSource();src.buffer=b;src.loop=true;src.loopStart=m.loopStart;src.loopEnd=m.loopEnd;
 const g=ac.createGain();g.gain.value=0;src.connect(g);g.connect(bus.duck);const t=ac.currentTime+.05;
 if(!pos){const lp=lastPos[name];if(lp&&(Date.now()-lp.at)/1000<RESUME_WINDOW*4){pos=lp.pos;fade=Math.max(.7,fade*.5)}}
 if(pos>=m.loopEnd)pos=m.loopStart+((pos-m.loopStart)%(m.loopEnd-m.loopStart));
 if(cur){const o=cur;lastPos[o.name]={pos:musPos(),at:Date.now()};ramp(o.g,0,XFADE);setTimeout(()=>{try{o.src.stop()}catch(e){}},XFADE*1000+200);fade=Math.max(fade,XFADE)}
 src.start(t,pos);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+fade);
 cur={name,src,g,m,t0:t-pos}}
function musPos(){if(!cur||!AC)return 0;let p=AC.currentTime-cur.t0;const m=cur.m;if(p>m.loopEnd)p=m.loopStart+((p-m.loopStart)%(m.loopEnd-m.loopStart));return Math.max(0,p)}
function remember(){if(cur)try{sessionStorage.setItem('gbb_mus',JSON.stringify({name:cur.name,pos:musPos(),at:Date.now()}))}catch(e){}}
// leave a page smoothly: short fade, then go
function nav(url){if(leaving)return;try{const m=sessionStorage.getItem('gbb_map');if(m&&/^map\.html/.test(url))url=m+url.slice(8)}catch(e){}url=url.replace(/([?&])b=\d+&?/,'$1').replace(/[?&]$/,'');url+=(url.includes('?')?'&':'?')+'b='+window.GBB_BUILD;leaving=true;remember();
 if(AC&&AC.state==='running'){const t=AC.currentTime;bus.master.gain.cancelScheduledValues(t);bus.master.gain.setValueAtTime(bus.master.gain.value,t);bus.master.gain.linearRampToValueAtTime(0,t+.035);setTimeout(()=>{location.href=url},40)}else location.href=url}
addEventListener('pagehide',remember);
addEventListener('pageshow',e=>{if(e.persisted&&AC){leaving=false;ramp(bus.master,1,.4)}});
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden){remember();const t=AC.currentTime;bus.master.gain.cancelScheduledValues(t);bus.master.gain.setValueAtTime(bus.master.gain.value,t);bus.master.gain.linearRampToValueAtTime(0,t+.04);setTimeout(()=>{if(document.hidden)AC.suspend()},60)}else if(unlocked){AC.resume();ramp(bus.master,1,.25)}});
// ---------- one-shots ----------
// Antonio's picked sounds (Kids Game pack, Royal Match tone): game event name -> picked sound, rotating so nothing repeats every time
const KM={squeak:3,plush:4,duck:3,ball:3,dbl:6,button:1,pop:2,combo:1,special:2,blast:1,crate:3,dirt:4,metal:4,click:1,win:3,star:4,lose:3,warn:2,bonk:1,bonus:3,charm:1,goodhorn:1,horn:1};
// new toy sounds (Antonio's picks): only on phones with the private pop preview on, until he approves them
const KPREV=(()=>{try{return (localStorage.getItem('gbb_lifeprev')==='1'||sessionStorage.getItem('gbb_v5')==='1'||/[?&]v5=/.test(location.search))}catch(e){return false}})();   // V5 test session counts as preview
const KNEW=n=>!KPREV?null:n=='squeak'?'squeak':n=='sq_plush'?'plush':n=='sq_duck'?'duck':n=='sq_ball'?'ball':n=='swap'?'dbl':n=='leash'?'button':null;
const KRULE=n=>KNEW(n)||/^(match|combo\d)$/.test(n)?'pop':n=='special'?'special':/^(striped|blast|bomb|boom)$/.test(n)?'blast':/^(mega|rainbow)$/.test(n)?'goodhorn':n=='crate'?'crate':/^(dirt|crunch\d)$/.test(n)?'dirt':n=='leash'?'metal':n=='tap'?'click':n=='win'?'win':/^(star|starland\d)$/.test(n)?'star':n=='lose'?'lose':n=='lowmoves'?'warn':/^(bad|badswap)$/.test(n)?'bonk':/^(popper|buy)$/.test(n)?'bonus':n=='shimmer'?'charm':null;
const KLAST={};function kidsName(n,o){const r=KRULE(n);if(!r)return null;const c=KM[r],m=/^starland(\d)$/.exec(n);let i=m?Math.min(c,+m[1]+1):1+Math.floor(Math.random()*c);if(!m&&c>1&&i===KLAST[r])i=i%c+1;KLAST[r]=i;
 const o2=Object.assign({},o);const cm=/^combo(\d)$/.exec(n);if(cm)o2.rate=1+Math.min(6,+cm[1]+1)*.045;return ['kids/'+r+i,o2]}
function kidsPreload(){for(const r in KM)for(let i=1;i<=KM[r];i++)load(pathOf('kids/'+r+i))}

// ---------- V5 Immersive Audio 1.0 (ChatGPT package; V5 sessions only, classic untouched) ----------
// Supplied mono cues, gains from sound_profile.json applied once before the Sounds slider (sfx bus), panned per playback.
// Old event names that these cues replace are silenced in V5 so nothing doubles; if a new cue is not decoded yet the old one plays once instead.
const V5A={"toy_red_ball":[0.38,30],"toy_blue_rope":[0.38,30],"toy_green_tennis":[0.38,30],"toy_gold_paw":[0.38,30],"toy_purple_bone":[0.38,30],"toy_treat_blocker":[0.44,65],"toy_ice":[0.44,65],"toy_crate":[0.44,65],"toy_dirt":[0.44,65],"toy_green_ring":[0.44,65],"toy_ticket":[0.44,65],"ui_tap":[0.29,80],"swap_valid":[0.38,75],"match_generic":[0.36,65],"special_create":[0.54,90],"line_comet":[0.72,100],"bomb_blast":[0.84,120],"flyer_travel":[0.63,100],"rainbow_activate":[0.78,160],"victory_star":[0.67,100],"victory_finale":[0.88,300],"swap_invalid":[0.29,120],"combo_4":[0.5,500],"combo_6":[0.58,500],"special_combo":[0.65,600],"leash_release":[0.4,90],"goal_complete":[0.48,250],"gift_claim":[0.52,250],"purchase_confirm":[0.54,250],"low_moves":[0.28,1000],"level_fail":[0.48,500],"flyer_impact":[0.45,80],"victory_start":[0.53,500]},V5D=AB+'au/v5/',v5p=id=>V5D+id+'.mp3?v=1';
const V5MAP={tap:'ui_tap',swap:'swap_valid',badswap:'swap_invalid',special:'special_create',striped:'line_comet',bomb:'bomb_blast',rainbow:'rainbow_activate',mega:'special_combo',
 'kids/combo1':'combo_4','kids/horn1':'combo_6',leash:'leash_release',star:'victory_star',lowmoves:'low_moves',lose:'level_fail',win:'victory_start',
 starland0:'victory_star',starland1:'victory_star',starland2:'victory_star',
 match:null,combo0:null,combo1:null,combo2:null,combo3:null,combo4:null,combo5:null,combo6:null,combo7:null,crate:null,dirt:null,crunch0:null,crunch1:null,crunch2:null,blast:null,boom:null};
const V5RATE={starland0:1,starland1:1.06,starland2:1.12};
const V5FB={ui_tap:'tap',swap_valid:'swap',swap_invalid:'badswap',special_create:'special',line_comet:'striped',bomb_blast:'bomb',rainbow_activate:'rainbow',special_combo:'mega',combo_4:'kids/combo1',combo_6:'kids/horn1',
 leash_release:'leash',victory_star:'star',low_moves:'lowmoves',level_fail:'lose',victory_start:'win',purchase_confirm:'buy',gift_claim:'win',goal_complete:'star',victory_finale:'starland2',
 toy_crate:'crate',toy_dirt:'dirt',flyer_travel:'swap',match_generic:'match'};
const V5BIG={line_comet:1,bomb_blast:1,rainbow_activate:1,special_combo:1,flyer_travel:1};
const v5last={},v5mat=[];let v5grp={t:0,n:0},v5bigAt=-1e9;
function v5preload(){if(!KPREV)return;for(const id in V5A)if(!buf[v5p(id)]&&!queue.includes(v5p(id)))queue.push(v5p(id));for(const n of BARK){const q=V5D+n+'.mp3?v=1';if(!buf[q]&&!queue.includes(q))queue.unshift(q)}}
function v5play(id,opt){const b=buf[v5p(id)];if(!b){load(v5p(id));return false}const A=V5A[id],now=performance.now();
 if(v5last[id]&&now-v5last[id]<A[1])return true;let g=A[0]*(opt.gain||1);
 const mat=/^toy_|^match_generic/.test(id);
 const obst=/^toy_(crate|dirt|ice|treat_blocker|ticket|green_ring)$/.test(id);   // obstacle hits: each sounds once at full gain
 if(mat){if(!obst){if(now-v5grp.t>30)v5grp={t:now,n:0};const k=v5grp.n++;if(k>=3)return true;if(k>0)g*=.58}
  for(let i=v5mat.length-1;i>=0;i--)if(v5mat[i]<now)v5mat.splice(i,1);if(v5mat.length>=6&&!opt.priority)return true;v5mat.push(now+b.duration*1000);if(now-v5bigAt<500)g*=.7}
 if(V5BIG[id])v5bigAt=now;v5last[id]=now;try{if(window.__v5log)window.__v5log.push([Math.round(now),id,+g.toFixed(3),opt.pan!=null?+(+opt.pan).toFixed(2):(opt.pan0!=null?'travel':'c'),+(opt.rate||V5RATE[opt._from]||1).toFixed(3)])}catch(e){}
 const src=AC.createBufferSource();src.buffer=b;const r=opt.rate||V5RATE[opt._from]||1;if(r!==1)src.playbackRate.value=r;
 const gn=AC.createGain(),t=AC.currentTime+(opt.delay||0);let out=gn;src.connect(gn);
 if(AC.createStereoPanner&&(opt.pan!=null||opt.pan0!=null)){const pn=AC.createStereoPanner();const c=(v,m)=>Math.max(-m,Math.min(m,v));
  if(opt.pan0!=null){pn.pan.setValueAtTime(c(opt.pan0,.78),t);pn.pan.linearRampToValueAtTime(c(opt.pan1,.78),t+(opt.panDur||.4))}else pn.pan.setValueAtTime(c(opt.pan,.65),t);gn.connect(pn);out=pn}
 out.connect(bus.sfx);gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(g,t+.004);src.start(t);return true}
function play(name,opt={}){if(!unlocked||muted()||leaving||!AC)return;
 if(KPREV&&!opt.v5keep){let id=V5A[name]?name:(name in V5MAP?V5MAP[name]:undefined);if(id===null)return;if(id){const o2=Object.assign({_from:name},opt);if(v5play(id,o2))return;name=V5FB[id]||name}}
 const _tap=name=='tap';const _k=kidsName(name,opt);if(_k){name=_k[0];opt=_k[1]}const s=ST();
 const isB=BARK.includes(name),isV=VOICE.includes(name);if(isB&&!s.barks)return;
 const v5b=KPREV&&BARK.includes(name)?V5D+name+'.mp3?v=1':null,p=v5b&&buf[v5b]?v5b:pathOf(name),b=buf[p];if(v5b&&!buf[v5b])load(v5b);if(!b){load(p);return}           // not ready yet: skip rather than play late
 const now=performance.now();if(last[name]&&now-last[name]<(opt.gap??45))return;last[name]=now;
 const src=AC.createBufferSource();src.buffer=b;if(opt.rate)src.playbackRate.value=opt.rate;
 const g=AC.createGain(),vol=(opt.vol??1)*(isB?LV.bark:isV?LV.voice:_tap?LV.tap:1);
 src.connect(g);g.connect(isB||isV?bus.voice:bus.sfx);const t=AC.currentTime+(opt.delay||0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);src.start(t);
 if(isB||isV){bus.duck.gain.cancelScheduledValues(t);bus.duck.gain.setValueAtTime(bus.duck.gain.value,t);bus.duck.gain.linearRampToValueAtTime(.72,t+.08);
  bus.duck.gain.setValueAtTime(.72,t+b.duration*.85);bus.duck.gain.linearRampToValueAtTime(1,t+b.duration*.85+.5)}}
function unlock(){if(unlocked)return;const ac=ctx();if(!ac)return;
 // iOS: play a silent buffer inside the gesture so the context truly starts
 try{const s=ac.createBufferSource();s.buffer=ac.createBuffer(1,1,22050);s.connect(ac.destination);s.start(0)}catch(e){}
 ac.resume();unlocked=true;meta().then(()=>{if(want)music(want)});preloadAll()}
['pointerdown','touchstart','touchend','keydown'].forEach(e=>addEventListener(e,unlock,{capture:true,passive:true}));
// start the music as soon as the game opens (the iPhone app allows sound without a tap; a plain browser may still wait for the first tap)
function autoStart(){if(unlocked)return;const ac=ctx();if(!ac)return;
 const go=()=>{if(unlocked||ac.state!=='running')return;unlocked=true;meta().then(()=>{if(want)music(want)});preloadAll()};
 if(ac.state==='running')go();else{const p=ac.resume();p&&p.then&&p.then(go).catch(()=>{});setTimeout(go,300)}}
autoStart();addEventListener('load',autoStart);addEventListener('pageshow',autoStart);
// soft tap on buttons (only real buttons, never the game board)
addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('.tap,.imgbtn,.bimg,.gnav .it,.nav .it,.qb,.btn');if(el&&!el.dataset.nosnd)play(el.dataset.snd||'tap',{gap:80})},true);
window.BA={music,play,apply,nav:u=>window.GBB_SHELL?GBB_SHELL.go(new URL(u,location.href).href):nav(u),unlock,MUS,get shift(){return shift},get playing(){return cur?cur.name+'@'+musPos().toFixed(1):null},get state(){return AC?AC.state:'none'},
 get ready(){return Object.keys(buf).length},chMusic:ci=>MUS.ch[Math.floor(ci/3)%MUS.ch.length]};
})();
