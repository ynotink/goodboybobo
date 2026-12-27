/* Good Boy Bobo V5 • Jewel Motion • standalone, opt-in, no game state writes */
(function(root){
'use strict';
const ease='cubic-bezier(.18,.82,.26,1)', settle='cubic-bezier(.22,.74,.24,1)';
const active=new WeakMap(), idle=new WeakMap(), attached=new WeakMap();
const reduced=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const safe=e=>e && typeof e.animate==='function' && e.isConnected;
function play(el,frames,ms,channel='main',easing=ease,hold=false){
 if(!safe(el)||reduced()||document.hidden) return Promise.resolve();
 let a=active.get(el); if(!a)active.set(el,a=new Map());
 a.get(channel)?.cancel();
 const anim=el.animate(frames,{duration:ms,easing,fill:hold?'forwards':'none'});
 a.set(channel,anim);
 return anim.finished.catch(()=>{}).finally(()=>{if(!hold&&a.get(channel)===anim)a.delete(channel);});
}
const T=(transform,offset)=>({transform,offset});
function current(el){return safe(el)?getComputedStyle(el).transform:'none';}
function press(el){return play(el,[T(current(el),0),T('translateY(2px) scale(.94,.91)',1)],85,'main',ease,true);}
function release(el){return play(el,[T(current(el),0),T('translateY(-1px) scale(1.035,1.025)',.55),T('scale(1)',1)],175);}
function bounce(el){return play(el,[T('scale(1)',0),T('translateY(-4px) scale(1.035,1.05)',.3),T('scale(.99,.985)',.68),T('scale(1)',1)],580);}
function select(el){return play(el,[T('scale(.96)',0),T('translateY(-3px) scale(1.08)',.48),T('scale(1)',1)],250);}
function modal(el){return play(el,[{transform:'translateY(25px) scale(.88)',opacity:0,offset:0},{transform:'translateY(-3px) scale(1.025)',opacity:1,offset:.68},{transform:'translateY(0) scale(1)',opacity:1,offset:1}],285);}
function dim(el){return play(el,[{opacity:0},{opacity:1}],170);}
function page(el,direction=1){return play(el,[{transform:'translateX('+ (direction*10)+'px)',opacity:.88},{transform:'translateX(0)',opacity:1}],175);}
function star(el){return play(el,[{transform:'scale(.48) rotate(-12deg)',opacity:.4,offset:0},{transform:'scale(1.23) rotate(5deg)',opacity:1,offset:.5},{transform:'scale(.96) rotate(-2deg)',opacity:1,offset:.79},{transform:'scale(1) rotate(0)',opacity:1,offset:1}],330);}
function nudge(el){return play(el,[T('rotate(0) scale(1)',0),T('rotate(-6deg) scale(1.04)',.22),T('rotate(4deg) scale(1.04)',.48),T('rotate(-2deg) scale(1)',.73),T('rotate(0) scale(1)',1)],440);}
function counter(el){return play(el,[T('scale(1)',0),T('scale(1.13)',.45),T('scale(1)',1)],240);}
function shine(el){if(!safe(el)||reduced()||document.hidden)return Promise.resolve();return play(el,[{transform:'translateX(-150%) skewX(-20deg)',opacity:0,offset:0},{opacity:.65,offset:.18},{opacity:.65,offset:.8},{transform:'translateX(150%) skewX(-20deg)',opacity:0,offset:1}],650,'shine','linear');}
function bindButton(hit,visual){
 if(!hit||!visual||hit===visual)throw Error('Supply separate hitbox and visual layer');
 if(attached.has(hit))return attached.get(hit);
 let pointer=null,held=false;
 const down=e=>{if(e.button!==undefined&&e.button!==0||hit.disabled||hit.getAttribute('aria-disabled')==='true')return;pointer=e.pointerId;held=true;press(visual);};
 const up=e=>{if(!held || (pointer!==null&&e.pointerId!==pointer))return;held=false;pointer=null;release(visual);};
 const key=e=>{if(e.repeat||![' ','Enter'].includes(e.key)||hit.disabled||hit.getAttribute('aria-disabled')==='true')return;held=true;pointer=null;press(visual);};
 const keyup=e=>{if(held&&[' ','Enter'].includes(e.key)){held=false;release(visual);}};
 hit.addEventListener('pointerdown',down); root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);hit.addEventListener('keydown',key);hit.addEventListener('keyup',keyup);const blur=()=>{if(held&&pointer===null){held=false;release(visual);}};hit.addEventListener('blur',blur);
 const dispose=()=>{hit.removeEventListener('pointerdown',down);root.removeEventListener('pointerup',up);root.removeEventListener('pointercancel',up);hit.removeEventListener('keydown',key);hit.removeEventListener('keyup',keyup);hit.removeEventListener('blur',blur);active.get(visual)?.get('main')?.cancel();active.get(visual)?.delete('main');attached.delete(hit);};
 attached.set(hit,dispose);return dispose;
}
function ambient(el,fn,period=6500){
 stopAmbient(el);if(!el)return ()=>{};
 const tick=()=>{if(!el.isConnected){stopAmbient(el);return}if(!document.hidden&&!reduced()&&el.getClientRects().length&&!active.get(el)?.size)fn(el);};
 const timer=setInterval(tick,period);idle.set(el,timer);return ()=>stopAmbient(el);
}
function stopAmbient(el){clearInterval(idle.get(el));idle.delete(el);}
function value(from,to,render,el,ms=400){
 if(!Number.isFinite(from)||!Number.isFinite(to)||typeof render!=='function')return ()=>{};
 let raf=0,cancelled=false,start=performance.now();if(reduced()||document.hidden){render(to);return ()=>{};}
 function step(now){if(cancelled)return;const p=Math.min(1,(now-start)/ms),v=Math.round(from+(to-from)*(1-Math.pow(1-p,3)));render(v);if(p<1)raf=requestAnimationFrame(step);else if(el)counter(el);}
 raf=requestAnimationFrame(step);return ()=>{cancelled=true;cancelAnimationFrame(raf);};
}
// Decorative sparkles only. Canvas-free, capped, no actual collectible or balance changes.
function glints(layer,x,y,quality='reward'){
 if(!layer||!layer.isConnected||reduced()||document.hidden)return;
 const n=quality==='small'?5:quality==='victory'?15:9;
 if(layer.childElementCount>24)return;
 for(let i=0;i<n;i++){
  const p=document.createElement('i');p.className='gbb-glint '+(i%3===0?'gbb-glint-cyan':'');
  const a=-Math.PI/2+(i/n)*Math.PI*2,dist=(quality==='victory'?90:48)*(0.55+(i%4)*.13),delay=i%3*24;
  p.style.left=x+'px';p.style.top=y+'px';p.style.setProperty('--size',(i%3===0?11:7)+'px');layer.append(p);
  const anim=p.animate([{transform:'translate(-50%,-50%) scale(.15)',opacity:0,offset:0},{transform:'translate(-50%,-50%) scale(1.1)',opacity:1,offset:.22},{transform:'translate(calc(-50% + '+Math.cos(a)*dist+'px),calc(-50% + '+Math.sin(a)*dist+'px)) scale(.1) rotate(35deg)',opacity:0,offset:1}],{duration:480,delay,easing:ease,fill:'both'});
  anim.finished.catch(()=>{}).finally(()=>p.remove());
 }
}
root.GBBMotion=Object.freeze({press,release,bounce,select,modal,dim,page,star,nudge,counter,shine,bindButton,ambient,stopAmbient,value,glints});
})(window);
