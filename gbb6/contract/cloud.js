/* Good Boy Bobo — online save (Sign in with Apple / Facebook → Firebase).
   Runs in the app shell. The iPhone app does the sign-in (Apple's sheet / Facebook's page in Apple's secure
   login sheet) and hands back a token; this file links it to a Firebase account and keeps the player's save
   in the cloud (Firestore: players/{uid}, readable and writable only by that player).
   Progress only ever moves forward: when two saves meet, every level keeps its best result.
   Settings shows the buttons only inside the iPhone app (window.GBB_CLOUD.available). */
(function(){
const KEY='AIzaSyCl7EdkmF1-367INkSeJY4WhCv6b0cFEew',PROJ='good-boy-bobo';
const IDT='https://identitytoolkit.googleapis.com/v1/accounts:',STS='https://securetoken.googleapis.com/v1/token?key='+KEY;
const DOC=uid=>'https://firestore.googleapis.com/v1/projects/'+PROJ+'/databases/(default)/documents/players/'+encodeURIComponent(uid);
const SKIP=/^(gbb_auth|gbb_live|gbb_mom|gbb_keep|gbb_lean)/;
const nat=()=>{try{return window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.auth}catch(e){return null}};
const listeners=[];let busy=false,lastErr='',idTok=null,idExp=0,lastSig='',lastPush=0;
const notify=()=>listeners.slice().forEach(f=>{try{f(api.state())}catch(e){}});
// signed-in state lives in localStorage 'gbb_auth' (kept safe by keep.js like the rest of the save).
// Signing out writes {out:1} instead of removing it, so an old copy can never sign the player back in.
const auth=()=>{try{const a=JSON.parse(localStorage.getItem('gbb_auth')||'null');return a&&a.uid?a:null}catch(e){return null}};
const setAuth=a=>{try{localStorage.setItem('gbb_auth',JSON.stringify(a||{out:1,t:Date.now()}))}catch(e){}idTok=null;idExp=0;notify()};
const lvl=v=>{try{const s=(typeof v==='string'?JSON.parse(v||'{}'):v||{}).stars||{};let m=0;for(const k in s)m=Math.max(m,+k+1);return m}catch(e){return 0}};
const localSave=()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^gbb/.test(k)&&!SKIP.test(k))o[k]=localStorage.getItem(k)}}catch(e){}return o};
// two saves → one: the save that's further along wins, and every level keeps its best stars from either
function merge(a,b){const la=lvl(a.gbb_play),lb=lvl(b.gbb_play);const win=lb>la?b:a,lose=win===a?b:a;const out=Object.assign({},lose,win);
 try{const pw=JSON.parse(win.gbb_play||'{}'),pl=JSON.parse(lose.gbb_play||'{}');const st=Object.assign({},pl.stars||{});
  for(const k in (pw.stars||{}))st[k]=Math.max(+st[k]||0,+pw.stars[k]||0);pw.stars=st;if(pw.tut||pl.tut)pw.tut=Object.assign({},pl.tut||{},pw.tut||{});
  if(win.gbb_play||lose.gbb_play)out.gbb_play=JSON.stringify(pw)}catch(e){}
 return out}
const post=async(url,body)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j.error&&j.error.message)||('HTTP '+r.status));return j};
async function token(){const a=auth();if(!a)throw new Error('signed out');if(idTok&&Date.now()<idExp-60000)return idTok;
 const r=await fetch(STS,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.refresh)});
 const j=await r.json().catch(()=>({}));if(!r.ok){const m=(j.error&&j.error.message)||'';if(/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(m))setAuth(null);throw new Error(m||'token')}
 idTok=j.id_token;idExp=Date.now()+(+j.expires_in||3600)*1000;return idTok}
async function pull(){const r=await fetch(DOC(auth().uid),{headers:{Authorization:'Bearer '+await token()}});if(r.status===404)return null;if(!r.ok)throw new Error('pull '+r.status);
 const j=await r.json();try{return JSON.parse(j.fields.data.stringValue)}catch(e){return null}}
async function push(force){const a=auth();if(!a)return;const s=localSave(),sig=JSON.stringify(s);if(!force&&sig===lastSig)return;
 const body={fields:{data:{stringValue:sig},level:{integerValue:String(lvl(s.gbb_play))},provider:{stringValue:a.provider||''},updated:{timestampValue:new Date().toISOString()}}};
 const r=await fetch(DOC(a.uid),{method:'PATCH',keepalive:sig.length<60000,headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},body:JSON.stringify(body)});
 if(!r.ok)throw new Error('push '+r.status);lastSig=sig;lastPush=Date.now();a.saved=lastPush;try{localStorage.setItem('gbb_auth',JSON.stringify(a))}catch(e){}notify()}
// put a merged save into the game; returns true when anything changed
function apply(m){let ch=false;for(const k in m){if(SKIP.test(k))continue;const v=m[k];if(typeof v!=='string')continue;if(localStorage.getItem(k)!==v){localStorage.setItem(k,v);ch=true}}return ch}
async function syncDown(){const cloud=await pull();if(!cloud)return false;return apply(merge(localSave(),cloud))}
// ---- sign in: the iPhone app answers through window.__gbbAuthResult ----
let pending=null;
window.__gbbAuthResult=r=>{const p=pending;pending=null;if(p)p(r)};
const ask=provider=>new Promise(res=>{pending=res;try{nat().postMessage({action:provider})}catch(e){pending=null;res({ok:false,error:'Sign-in isn’t available here.'})}});
async function exchange(r){const postBody=r.provider==='apple'?'id_token='+encodeURIComponent(r.idToken)+'&providerId=apple.com&nonce='+encodeURIComponent(r.nonce)
  :'access_token='+encodeURIComponent(r.accessToken)+'&providerId=facebook.com';
 return post(IDT+'signInWithIdp?key='+KEY,{postBody,requestUri:'http://localhost',returnIdpCredential:true,returnSecureToken:true})}
async function signIn(provider){if(busy)return;busy=true;lastErr='';notify();
 try{const r=await ask(provider);if(!r||!r.ok){lastErr=r&&!r.cancelled?(r.error||'Sign-in didn’t finish.'):'';return false}
  const j=await exchange(r);
  setAuth({uid:j.localId,refresh:j.refreshToken,provider,name:provider==='facebook'?(j.displayName||j.firstName||''):'',since:Date.now()});
  idTok=j.idToken;idExp=Date.now()+(+j.expiresIn||3600)*1000;
  const changed=await syncDown().catch(()=>false);await push(true).catch(()=>{});
  if(changed){try{window.GBB_KEEP&&GBB_KEEP.backup()}catch(e){}setTimeout(()=>location.reload(),300)}   // load the saved progress into every screen
  return true}
 catch(e){lastErr=/MISSING_OR_INVALID_NONCE|INVALID_IDP_RESPONSE|INVALID_CREDENTIAL/.test(e.message)?'That sign-in couldn’t be confirmed. Please try again.':'Couldn’t reach the save server. Check your internet and try again.';return false}
 finally{busy=false;notify()}}
function signOut(){push(true).catch(()=>{}).finally(()=>setAuth(null))}
// Delete account: confirm who it is with a fresh sign-in, then remove the online save and the account.
async function deleteAccount(){const a=auth();if(!a||busy)return false;busy=true;lastErr='';notify();
 try{const r=await ask(a.provider);if(!r||!r.ok){lastErr=r&&!r.cancelled?(r.error||'Couldn’t confirm it’s you.'):'';return false}
  const j=await exchange(r);if(j.localId!==a.uid){lastErr='That’s a different account than the one signed in.';return false}
  await fetch(DOC(a.uid),{method:'DELETE',headers:{Authorization:'Bearer '+j.idToken}});
  try{await FR.wipe(a.uid,j.idToken)}catch(e){}
  await post(IDT+'delete?key='+KEY,{idToken:j.idToken});
  setAuth(null);return true}
 catch(e){lastErr='Couldn’t delete the account right now. Check your internet and try again, or email support@goodboybobo.com.';return false}
 finally{busy=false;notify()}}
const api=window.GBB_CLOUD={
 get available(){return !!nat()},
 state(){const a=auth();return{available:!!nat(),signedIn:!!a,provider:a&&a.provider,name:a&&a.name,saved:a&&a.saved,busy,error:lastErr}},
 on(f){listeners.push(f);return()=>{const i=listeners.indexOf(f);if(i>=0)listeners.splice(i,1)}},
 signIn,signOut,deleteAccount,push:()=>push(false).catch(()=>{}),merge,friends:null,
 // on app open: bring in anything newer from the cloud before the first screen shows (gives up after 3s)
 ready:Promise.race([(async()=>{try{window.GBB_KEEP&&await GBB_KEEP.ready}catch(e){}if(!auth())return;try{await syncDown()}catch(e){}})(),new Promise(r=>setTimeout(r,3500))])};

// ---- friends ----
// profiles/{uid}  {name, level, code}  — readable by signed-in players (that's what a friend sees)
// codes/{CODE}    {uid}                — a 6-letter friend code points to a player
// friends/{uid}/list/{friendUid}       — each side of a friendship; adding someone writes both sides
const DB='https://firestore.googleapis.com/v1/projects/'+PROJ+'/databases/(default)/documents/';
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const fsv=f=>f?(f.stringValue!==undefined?f.stringValue:f.integerValue!==undefined?+f.integerValue:null):null;
async function req(method,path,body,tok){const r=await fetch(DB+path,{method,headers:Object.assign({Authorization:'Bearer '+(tok||await token())},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));return{ok:r.ok,status:r.status,j}}
const FR={
 async me(){const a=auth();if(!a)return null;const r=await req('GET','profiles/'+a.uid);
  if(r.ok){const f=r.j.fields||{};return{uid:a.uid,name:fsv(f.name)||'',code:fsv(f.code)||'',level:fsv(f.level)||0}}
  if(r.status!==404)throw new Error('profile '+r.status);
  // first visit: make a friend code and a profile
  let code='';for(let t=0;t<8&&!code;t++){let c='';for(let i=0;i<6;i++)c+=ALPHA[Math.floor(Math.random()*ALPHA.length)];
   const w=await req('POST','codes?documentId='+c,{fields:{uid:{stringValue:a.uid}}});if(w.ok)code=c;else if(w.status!==409)throw new Error('code '+w.status)}
  if(!code)throw new Error('code');
  const name=(a.name||'').trim()||('Player '+code.slice(0,3));
  await FR.saveProfile({name,code});return{uid:a.uid,name,code,level:lvl(localSave().gbb_play)}},
 async saveProfile(p){const a=auth();if(!a)return;const cur=p.code?p:await FR.me();
  const body={fields:{name:{stringValue:String(p.name||cur.name).slice(0,20)},code:{stringValue:cur.code},level:{integerValue:String(lvl(localSave().gbb_play))},updated:{timestampValue:new Date().toISOString()}}};
  const r=await req('PATCH','profiles/'+a.uid,body);if(!r.ok)throw new Error('save '+r.status)},
 async add(code){const a=auth();if(!a)throw new Error('Sign in first.');code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length!==6)throw new Error('Friend codes have 6 letters and numbers.');
  const r=await req('GET','codes/'+code);if(r.status===404)throw new Error('No player has that code. Check it and try again.');if(!r.ok)throw new Error('net');
  const fid=fsv(r.j.fields.uid);if(fid===a.uid)throw new Error('That’s your own code!');
  const since={fields:{since:{timestampValue:new Date().toISOString()}}};
  const x=await req('PATCH','friends/'+a.uid+'/list/'+fid,since),y=await req('PATCH','friends/'+fid+'/list/'+a.uid,since);
  if(!x.ok||!y.ok)throw new Error('net');await FR.saveProfile({}).catch(()=>{});return fid},
 async list(){const a=auth();if(!a)return[];const r=await req('GET','friends/'+a.uid+'/list?pageSize=300');if(!r.ok)throw new Error('net');
  const ids=(r.j.documents||[]).map(d=>d.name.split('/').pop());if(!ids.length)return[];
  const b=await fetch(DB.replace(/documents\/$/,'documents:batchGet'),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+await token()},
   body:JSON.stringify({documents:ids.map(id=>'projects/'+PROJ+'/databases/(default)/documents/profiles/'+id)})});
  const arr=await b.json().catch(()=>[]);const out=[];
  for(const it of (Array.isArray(arr)?arr:[]))if(it.found){const f=it.found.fields||{};out.push({uid:it.found.name.split('/').pop(),name:fsv(f.name)||'Friend',level:fsv(f.level)||0})}
  return out.sort((p,q)=>q.level-p.level)},
 async remove(fid){const a=auth();if(!a)return;await req('DELETE','friends/'+a.uid+'/list/'+fid);await req('DELETE','friends/'+fid+'/list/'+a.uid)},
 async wipe(uid,tok){const p=await req('GET','profiles/'+uid,null,tok);const code=p.ok?fsv((p.j.fields||{}).code):'';
  const l=await req('GET','friends/'+uid+'/list?pageSize=300',null,tok);
  for(const d of (l.j.documents||[])){const fid=d.name.split('/').pop();await req('DELETE','friends/'+uid+'/list/'+fid,null,tok);await req('DELETE','friends/'+fid+'/list/'+uid,null,tok)}
  if(code)await req('DELETE','codes/'+code,null,tok);await req('DELETE','profiles/'+uid,null,tok)}};
api.friends=FR;
// keep the level friends see up to date (at most every 2 minutes, only once a profile exists)
let lastProf=0;setInterval(()=>{if(auth()&&document.visibilityState==='visible'&&Date.now()-lastProf>120000){lastProf=Date.now();
 req('GET','profiles/'+auth().uid).then(r=>{if(r.ok)FR.saveProfile({}).catch(()=>{})}).catch(()=>{})}},30000);
setInterval(()=>{if(auth()&&document.visibilityState==='visible')push(false).catch(()=>{})},20000);
addEventListener('visibilitychange',()=>{if(document.hidden&&auth())push(false).catch(()=>{})});
addEventListener('pagehide',()=>{if(auth())push(false).catch(()=>{})});
})();
