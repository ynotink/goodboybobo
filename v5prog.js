/* Good Boy Bobo V5 private preview: opt-in "test progress" mode.
   Normally the V5 preview never saves (your real progress, bones, lives and boosters are untouched).
   Open the preview once with ?v5=1&v5prog=1 and, for that app session only, every save made by the preview game and
   preview pages goes to separate "v5p:" copies instead. Reads use those copies first and fall back to your real save,
   so you start from where you really are and can win levels, unlock the next one and collect bones in the preview.
   Your real save keys are never written in this mode; the save keeper (keep.js, shell only) never sees the copies.
   ?v5prog=0 turns it off, ?v5prog=reset wipes the test copies. Real-money purchases are blocked in this mode. */
(function(){try{
 const q=location.search,ss=window.sessionStorage,ls=window.localStorage,P='v5p:';
 const SP=Storage.prototype,g=SP.getItem,s=SP.setItem,r=SP.removeItem,kf=SP.key;
 if(/[?&]v5prog=1/.test(q)&&/[?&]test=1/.test(q))s.call(ss,'gbb_v5prog','1');
 if(/[?&]v5prog=0/.test(q))r.call(ss,'gbb_v5prog');
 if(/[?&]v5prog=reset/.test(q)){const ks=[];for(let i=0;i<ls.length;i++){const k=kf.call(ls,i);if(k&&k.indexOf(P)===0)ks.push(k)}ks.forEach(k=>r.call(ls,k));s.call(ss,'gbb_v5prog','1')}
 const on=()=>{try{return g.call(ss,'gbb_v5')==='1'&&g.call(ss,'gbb_v5prog')==='1'}catch(e){return false}};
 if(!on())return;
 const sh=k=>typeof k==='string'&&/^gbb/.test(k)&&!/^gbb_(lifeprev|v5|v5prog)$/.test(k),DEL='\u0000del';
 SP.getItem=function(k){if(this===ls&&sh(k)){const v=g.call(ls,P+k);if(v!==null)return v===DEL?null:v}return g.call(this,k)};
 SP.setItem=function(k,v){if(this===ls&&sh(k))return s.call(ls,P+k,String(v));return s.call(this,k,v)};
 SP.removeItem=function(k){if(this===ls&&sh(k))return s.call(ls,P+k,DEL);return r.call(this,k)};
 SP.__v5prog=1;
 // no real purchases while testing (a purchase would land only in the test copies)
 try{const h=window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.iap;if(h){const pm=h.postMessage.bind(h);try{h.postMessage=function(m){try{if(m&&(m.buy||m.purchase||m.product||m.id))return alert('Purchases are off in test-progress mode.')}catch(e){}return pm(m)}}catch(e){}}}catch(e){}
}catch(e){}})();
