/* Good Boy Bobo — save keeper.
   The game's save lives in localStorage. On iPhone that copy can be lost when the app is fully closed, so this keeps
   a second copy of every save value (progress, bones, lives, boosters, settings) in IndexedDB, written every couple of
   seconds and whenever the app goes to the background. When the app opens, anything missing or behind is put back
   before the first screen loads. Progress only ever moves forward: the copy with more levels beaten wins. */
(function(){
const DB='gbb_keep',ST='kv',KEYS=/^gbb/;
const open=()=>new Promise((ok,no)=>{try{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});
const all=db=>new Promise(ok=>{const out={};try{const t=db.transaction(ST,'readonly'),s=t.objectStore(ST),c=s.openCursor();c.onsuccess=()=>{const x=c.result;if(x){out[x.key]=x.value;x.continue()}else ok(out)};c.onerror=()=>ok(out)}catch(e){ok(out)}});
const lvl=v=>{try{const s=JSON.parse(v||'{}').stars||{};let m=0;for(const k in s)m=Math.max(m,+k+1);return m}catch(e){return 0}};
const local=()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(KEYS.test(k))o[k]=localStorage.getItem(k)}}catch(e){}return o};
let last='';
async function backup(){try{const cur=local(),sig=JSON.stringify(cur);if(sig===last)return;const db=await open();
 try{window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.kv&&webkit.messageHandlers.kv.postMessage({set:cur})}catch(e){}
 await new Promise(ok=>{const t=db.transaction(ST,'readwrite'),s=t.objectStore(ST);for(const k in cur)s.put(cur[k],k);t.oncomplete=ok;t.onerror=ok;t.onabort=ok});last=sig}catch(e){}}
// the iPhone app's own copy of the save (handed in before this page's first script runs)
const nativeKept=()=>{try{const n=window.__GBB_NATIVE_KV;return n&&typeof n==='object'?n:{}}catch(e){return{}}};
function restoreFrom(kept){let changed=false;
 for(const k in kept){if(!KEYS.test(k)||typeof kept[k]!=='string')continue;const have=localStorage.getItem(k);
  if(have===null){localStorage.setItem(k,kept[k]);changed=true;continue}
  if(k==='gbb_play'){
   try{const a=JSON.parse(have),b=JSON.parse(kept[k]);if(lvl(kept[k])>lvl(have)){const st=Object.assign({},b.stars||{});for(const n in (a.stars||{}))st[n]=Math.max(+st[n]||0,+a.stars[n]||0);const m=Object.assign({},b,a,{stars:st});if(b.tut||a.tut)m.tut=Object.assign({},b.tut||{},a.tut||{});localStorage.setItem(k,JSON.stringify(m));changed=true}}catch(e){}}}
 return changed}
try{restoreFrom(nativeKept())}catch(e){}
async function restore(){try{const db=await open(),kept=await all(db);let changed=false;
 for(const k in kept){const have=localStorage.getItem(k);
  if(have===null){localStorage.setItem(k,kept[k]);changed=true;continue}
  if(k==='gbb_play'){ // keep every level's best result from both copies
   try{const a=JSON.parse(have),b=JSON.parse(kept[k]);if(lvl(kept[k])>lvl(have)){const st=Object.assign({},b.stars||{});for(const n in (a.stars||{}))st[n]=Math.max(+st[n]||0,+a.stars[n]||0);const m=Object.assign({},b,a,{stars:st});if(b.tut||a.tut)m.tut=Object.assign({},b.tut||{},a.tut||{});localStorage.setItem(k,JSON.stringify(m));changed=true}}catch(e){}}}
 return changed}catch(e){return false}}
window.GBB_KEEP={backup,restore,
 ready:Promise.race([restore(),new Promise(ok=>setTimeout(ok,1500))])};
setInterval(backup,2000);
addEventListener('pagehide',backup);addEventListener('visibilitychange',()=>{if(document.hidden)backup()});
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
})();
