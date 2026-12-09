/* Good Boy Bobo logo-style titles (Antonio approved Dec 8 2026, matched to ChatGPT's Shop/Toy Box/Friends mockup).
   Draws titles from ChatGPT's letter sheets (title/atlas.webp). Pages list what to letter with data-sel on the script tag:
   each entry "selector|kind" where kind = big (page title pill), pill (small section pill), card (card title). */
(function(){
const M={"h": 330, "base": 305, "g": {"A": [0, 292], "B": [296, 260], "C": [560, 270], "D": [834, 271], "E": [1109, 250], "F": [1363, 244], "G": [1611, 291], "H": [1906, 276], "I": [2186, 164], "J": [2354, 276], "K": [2634, 278], "L": [2916, 241], "M": [3161, 331], "N": [3496, 276], "O": [3776, 295], "P": [4075, 241], "Q": [4320, 277], "R": [4601, 249], "S": [4854, 257], "T": [5115, 255], "U": [5374, 263], "V": [5641, 269], "W": [5914, 322], "X": [6240, 266], "Y": [6510, 269], "Z": [6783, 254], "+": [7041, 263], "'": [7308, 126], "0": [7446, 224], "1": [7678, 186], "2": [7872, 206], "3": [8086, 212], "4": [8306, 232], "5": [8546, 217], "6": [8771, 234], "7": [9013, 212], "8": [9233, 231], "9": [9472, 228], "/": [9708, 220]}, "W": 9928};
const me=document.currentScript,base=me.src.replace(/titles\.js.*$/,'');
const RULES=(me.dataset.sel||'').split(';').filter(Boolean).map(s=>{const [q,k]=s.split('|');return{q,k:k||'card'}});
const img=new Image();let ready=false;img.onload=()=>{ready=true;run()};img.src=base+'atlas.webp?v=2';
const U=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u'))||innerWidth/393;
const SHADOW='drop-shadow(0 0 .7px #5b2a0b) drop-shadow(0 0 .5px #5b2a0b) drop-shadow(0 1.5px 0 #6b3410) drop-shadow(0 3px 2.5px rgba(50,20,5,.5))';
function width(t,cap){const k=cap/M.base,gap=-.085*M.base*k,sp=.3*M.base*k;let w=0;for(const ch of t){const g=M.g[ch];w+=g?g[1]*k+gap:sp}return w-gap}
function draw(t,cap){const k=cap/M.base,gap=-.085*M.base*k,sp=.3*M.base*k,S=img.naturalWidth/M.W,w=width(t,cap),H=M.h*k,d=Math.min(3,devicePixelRatio||2);
 const c=document.createElement('canvas');c.width=Math.ceil(w*d);c.height=Math.ceil(H*d);c.style.cssText='display:block;width:'+w+'px;height:'+H+'px;margin-top:'+(-cap*.1)+'px;filter:'+SHADOW;c.setAttribute('aria-hidden','true');
 const x=c.getContext('2d');x.scale(d,d);x.imageSmoothingQuality='high';let px=0;
 for(const ch of t){const g=M.g[ch];if(!g){px+=sp;continue}x.drawImage(img,g[0]*S,0,g[1]*S,M.h*S,px,0,g[1]*k,H);px+=g[1]*k+gap}return c}
function ok(t){for(const ch of t)if(ch!==' '&&!M.g[ch])return false;return true}
function letter(el,kind){const raw=el.textContent.trim();if(!raw)return;const T=raw.toUpperCase().replace(/[\u2018\u2019]/g,"'");if(!ok(T))return;
 const u=U();let cap=(kind==='hero'?27:kind==='big'?35:kind==='pill'||kind==='btn'?23:kind==='banner'?32:kind==='small'?17:(T.length>14?23:26.5))*u;
 const cs=getComputedStyle(el),center=kind!=='card'||cs.textAlign==='center'||getComputedStyle(el.parentElement).textAlign==='center';
 // room available: the element's own box for card titles (minus a little air), stops anything running past the card edge
 let avail=kind==='btn'||kind==='banner'||kind==='small'?innerWidth*.8:innerWidth-40*u;if(kind==='card'){const p=el.parentElement,ps=getComputedStyle(p);avail=p.clientWidth-parseFloat(ps.paddingLeft)-parseFloat(ps.paddingRight);
  if(ps.display.includes('flex')&&!ps.flexDirection.startsWith('column'))for(const s of p.children)if(s!==el&&s.offsetWidth)avail-=s.offsetWidth+parseFloat(ps.columnGap||0||8*u);if(getComputedStyle(el).display==='block')avail=Math.max(avail,el.clientWidth);avail=Math.max(40,avail-4*u)}
 if(kind==='hero'){avail=el.parentElement.clientWidth+16*u;el.style.margin='0 '+(-2*u)+'px 0 '+(-14*u)+'px'}
 let lines=[T];if(kind==='hero'&&T.includes(' ')){const w=T.split(' '),h=Math.ceil(w.length/2);lines=[w.slice(0,h).join(' '),w.slice(h).join(' ')]}else
 if(width(T,cap)>avail*1.3&&T.includes(' ')){const w=T.split(' '),h=Math.ceil(w.length/2);lines=[w.slice(0,h).join(' '),w.slice(h).join(' ')]}
 const mw=Math.max(...lines.map(l=>width(l,cap)));if(mw>avail)cap*=avail/mw;
 const box=document.createElement('span');box.style.cssText='display:inline-flex;flex-direction:column;align-items:'+(center?'center':'flex-start')+';vertical-align:middle;padding-top:'+(cap*.1)+'px';
 lines.forEach((l,i)=>{const cv=draw(l,cap);if(kind==='hero'&&i)cv.style.marginTop=(cap*.02)+'px';box.appendChild(cv)});
 el.setAttribute('aria-label',raw);el.dataset.lt=raw;el.textContent='';el.appendChild(box);
 if(kind==='big'){Object.assign(el.style,{padding:(cap*.24)+'px '+(cap*.62)+'px',borderRadius:'999px',background:'linear-gradient(#ffd9c0,#f6ae86)',border:'3px solid #ffe7d6',boxShadow:'0 6px 14px rgba(120,55,15,.3),inset 0 2px 0 rgba(255,255,255,.55),inset 0 -3px 0 rgba(200,100,50,.3)',lineHeight:'0'})}
 else if(kind==='pill'){Object.assign(el.style,{padding:(cap*.24)+'px '+(cap*.62)+'px',borderRadius:'999px',background:'linear-gradient(#fff8ec,#ffe6c2)',border:'2.5px solid #f2cc94',boxShadow:'0 4px 10px rgba(120,55,15,.25),inset 0 2px 0 rgba(255,255,255,.7)',lineHeight:'0'})}
 else el.style.lineHeight='0'}
let busy=false;
function run(){if(!ready||busy)return;busy=true;try{for(const r of RULES)document.querySelectorAll(r.q).forEach(el=>{if(el.textContent.trim())letter(el,r.k)})}finally{busy=false}}
new MutationObserver(()=>{if(ready)requestAnimationFrame(run)}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
addEventListener('resize',()=>{document.querySelectorAll('[data-lt]').forEach(el=>{el.textContent=el.dataset.lt})});
})();
