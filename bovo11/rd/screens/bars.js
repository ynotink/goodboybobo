/* Good Boy Bobo - ONE shared top bar and ONE shared tab bar for every preview screen that has them (preview only).
   Both are the approved Home V3 pieces (bars/ and V5 delivery copies in phone2/bars/), placed in screen points so they sit in the very same spot,
   at the very same size, on every screen: the top bar just under the iPhone's top safe area (Dynamic Island / status bar),
   the tab bar on the bottom edge, both full-width-based. Live lives/bones, the "+" buttons, the gear and the 5 tabs all work here.
   Each screen calls GBBars.init({tab}) and then GBBars.geo() to fit its own art between the two bars. */
(function(){
const V='?v=1',GL={"0":{"s":"v3/num/white_0.webp","r":[18,16,337,398],"i":[371,432],"h":1},"1":{"s":"v3/num/white_1.webp","r":[16,16,255,400],"i":[290,432],"h":1},"2":{"s":"v3/num/white_2.webp","r":[16,19,309,395],"i":[341,432],"h":1},"3":{"s":"v3/num/white_3.webp","r":[17,18,307,395],"i":[342,432],"h":1},"4":{"s":"v3/num/white_4.webp","r":[16,17,350,398],"i":[384,432],"h":1},"5":{"s":"v3/num/white_5.webp","r":[17,17,313,399],"i":[346,432],"h":1},"6":{"s":"v3/num/white_6.webp","r":[17,17,323,399],"i":[356,432],"h":1},"7":{"s":"v3/num/white_7.webp","r":[18,17,318,399],"i":[354,432],"h":1},"8":{"s":"v3/num/white_8.webp","r":[19,16,346,397],"i":[381,432],"h":1},"9":{"s":"v3/num/white_9.webp","r":[17,16,334,398],"i":[370,432],"h":1},".":{"s":"v3/num/white_colon.webp","r":[16,55,179,161],"i":[210,432],"h":0.3},"K":{"s":"v3/num/white_K.webp","r":[16,16,388,400],"i":[420,432],"h":0.95},",":{"s":"v3/num/white_comma.webp","r":[16,215,155,199],"i":[187,432],"h":0.43},"+":{"s":"v3/num/white_plus.webp","r":[17,71,289,288],"i":[322,432],"h":0.89}};
// positions inside the approved Home V3 canvas (1414 wide): bar art 34..1380 x 208..414, tab bar 0..1414 x 2628..3072
const BAR={x:34,y:208,w:1346,h:206},TAB={w:1414,h:444};
const SL={lives:[216,253,132,110,.98],bones:[695,253,340,110,.93]},HIT={addLives:[340,245,125,132],addBones:[1035,240,140,142],settings:[1190,208,192,206]};
const TABS=[['shop',0,283,'Shop'],['toyBox',283,283,'Toy Box'],['home',566,282,'Home'],['friends',848,283,'Friends'],['map',1131,283,'Map']];
const NAV={shop:'../shop.html',toyBox:'../toys.html',home:'../index.html',friends:'../friends.html',map:'map_v3.html',settings:'../settings.html'};
const css=document.createElement('style');css.textContent=`
#gbTop,#gbTab{position:fixed;left:0;z-index:50;pointer-events:none}
#gbTab::after{content:"";position:absolute;left:0;top:var(--art-height);width:100%;height:var(--bleed);background:var(--strip)}
#gbTop img,#gbTab img{position:absolute;display:block;pointer-events:none;-webkit-user-drag:none;max-width:none}
#gbTop .s{position:absolute;pointer-events:none}#gbTop .s>div{position:absolute;overflow:hidden}#gbTop .s img{position:absolute}
#gbTop button,#gbTab button{position:absolute;margin:0;padding:0;border:0;background:transparent;pointer-events:auto;-webkit-tap-highlight-color:transparent;cursor:pointer}
#gbToast{position:fixed;left:50%;top:22%;transform:translateX(-50%);background:rgba(10,40,90,.9);color:#fff;font:700 15px -apple-system,system-ui,sans-serif;padding:10px 16px;border-radius:14px;opacity:0;transition:opacity .25s;pointer-events:none;z-index:99;width:max-content;max-width:84vw;text-align:center;box-sizing:border-box}`;
document.head.appendChild(css);
const sfx=()=>{try{window.BA&&BA.play&&BA.play('tap',{gap:60})}catch(e){}};
const go=u=>{sfx();(window.BA&&BA.nav?BA.nav(u):location.href=u)};
let tt;function toast(m){let e=document.getElementById('gbToast');if(!e){e=document.createElement('div');e.id='gbToast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=m;e.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>e.style.opacity=0,1800)}
function painted(el,txt,w,h,fill){const ch=[...txt];if(window.GBFB)GBFB.fill(GL,ch,'sri','white');if(ch.some(c=>!GL[c]))return;const g=ch.map(c=>GL[c]),tall=Math.max(...g.map(x=>x.h)),ws=g.map(x=>x.h*x.r[2]/x.r[3]),gap=.025,u=ws.reduce((a,b)=>a+b,0)+gap*(g.length-1);
 const s=Math.min(h*fill/tall,w/u),bot=(h+tall*s)/2;let x=(w-u*s)/2;el.innerHTML='';el.setAttribute('aria-label',txt);
 g.forEach((p,i)=>{const gh=p.h*s,gw=ws[i]*s,f=document.createElement('div');Object.assign(f.style,{left:x+'px',top:(bot-gh)+'px',width:gw+'px',height:gh+'px'});
  const im=new Image();im.alt='';im.draggable=false;im.src=p.s+V;Object.assign(im.style,{width:p.i[0]*gw/p.r[2]+'px',height:p.i[1]*gh/p.r[3]+'px',left:-p.r[0]*gw/p.r[2]+'px',top:-p.r[1]*gh/p.r[3]+'px'});f.appendChild(im);el.appendChild(f);x+=gw+gap*s})}
const short=n=>{n=Math.max(0,Math.floor(+n||0));if(n<10000)return String(n);if(n>=1e6){const m=n/1e6;return (m<100?Math.floor(m*10)/10:Math.floor(m))+'M'}const k=n/1000;return (k<100?Math.floor(k*10)/10:Math.floor(k))+'K'};
let top,tab,tabImg,slots={},opt={},G={},last='';
function init(o){opt=o||{};
 top=document.createElement('div');top.id='gbTop';const bi=new Image();bi.alt='';bi.src='phone3/bars/top_bar.webp'+V;bi.style.cssText='left:0;top:0;width:100%;height:100%';top.appendChild(bi);
 for(const k in SL){const d=document.createElement('div');d.className='s';top.appendChild(d);slots[k]=d}
 const mk=(par,lbl,fn)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',lbl);b.onclick=fn;par.appendChild(b);return b};
 top._b={addLives:mk(top,'Lives',()=>{sfx();if(window.Eco){const h=Eco.hearts();toast(Eco.unlimited&&Eco.unlimited()>0?'Unlimited lives for '+Eco.fmt(Eco.unlimited()):h>=Eco.MAX?'Your lives are full!':'Next life in '+Eco.fmt(Eco.nextIn()))}}),
  addBones:mk(top,'Get more bones',()=>opt.tab==='shop'&&opt.onAddBones?(sfx(),opt.onAddBones()):go(NAV.shop)),
  settings:mk(top,opt.settingsLabel||'Settings',()=>go(opt.settingsTo||NAV.settings))};
 document.body.appendChild(top);
 if(opt.tab!==false){tab=document.createElement('div');tab.id='gbTab';tabImg=new Image();tabImg.fetchPriority='high';tabImg.alt='';tabImg.src=(opt.tab?'phone2/':'phone3/')+'bars/tab_'+(opt.tab||'none')+'.webp'+V;tabImg.style.cssText='left:0;top:0;width:100%;height:100%';tab.appendChild(tabImg);
  tab._b=TABS.map(([id,x,w,lbl])=>{const b=mk(tab,lbl,()=>{if(id===opt.tab&&!window.GBB_APP.pending)return opt.onSame&&opt.onSame();go(NAV[id])});if(id===opt.tab)b.setAttribute('aria-current','page');b._x=[x,w];return b});
  document.body.appendChild(tab)}
 layout();window.onSafeLayout(()=>{layout();opt.onLayout&&opt.onLayout(G)});Eco.on(hud);addEventListener('storage',hud);addEventListener('pageshow',()=>hud(true));addEventListener('pagehide',pauseHud);return G}
function layout(){const W=innerWidth,H=innerHeight,T=window.GBB_SHELL.sat,B=window.GBB_SHELL.sab,k=W/1414,bw=BAR.w*k,bh=BAR.h*k,bx=BAR.x*k,by=Math.max(T,0)+2;
 Object.assign(top.style,{left:bx+'px',top:by+'px',width:bw+'px',height:bh+'px'});
 for(const n in SL){const r=SL[n];Object.assign(slots[n].style,{left:(r[0]-BAR.x)*k+'px',top:(r[1]-BAR.y)*k+'px',width:r[2]*k+'px',height:r[3]*k+'px'})}
 for(const n in HIT){const r=HIT[n];Object.assign(top._b[n].style,{left:(r[0]-BAR.x)*k+'px',top:(r[1]-BAR.y)*k+'px',width:r[2]*k+'px',height:r[3]*k+'px'})}
 // The bottom 110 design pixels are blue bleed below the labels. Keep
 // the art full width, but end every hit target above the home indicator.
 let tabTop=H-B;
 if(tab){
  const th=TAB.h*k,h=th-Math.min(B,110*k);
  tabTop-=h;
  Object.assign(tab.style,{top:tabTop+'px',width:W+'px',height:h+'px'});
  tabImg.style.height=th+'px';tab.style.setProperty('--art-height',th+'px');
  tab.style.setProperty('--bleed',Math.max(0,H-tabTop-th)+'px');
  tab.style.setProperty('--strip','url("'+tabImg.src+'") center bottom / 100% '+th+'px');
  tab._b.forEach(b=>Object.assign(b.style,{left:b._x[0]*k+'px',top:'0px',width:b._x[1]*k+'px',height:h+'px'}))
 }
 if(G.W!==W)last='';
 Object.assign(G,{W,H,sat:T,sab:B,barTop:by,barH:bh,barMid:by+bh/2,barBottom:by+bh,tabTop,tabH:H-tabTop});hud()}
// Jewel Motion: after a real change the painted number rolls from what is on screen to the new value (display only; Eco stays the saved value)
const shownN={},stopN={},targetN={};
function pauseHud(){for(const n of ['lives','bones'])if(stopN[n]){
 stopN[n]();stopN[n]=null;if(shownN[n]!==targetN[n])last='';
}}
function hud(immediate=false){if(!top)return;const hv=window.Eco?Eco.hearts():5,bv=window.Eco?Eco.bones():0,a=short(hv),b=short(bv);if(a+'|'+b===last)return;const first=last==='';last=a+'|'+b;const k=innerWidth/1414;
 const put=(n,v)=>painted(slots[n],short(v),SL[n][2]*k,SL[n][3]*k,SL[n][4]);
 [['lives',hv],['bones',bv]].forEach(([n,v])=>{const was=shownN[n];targetN[n]=v;if(stopN[n]){stopN[n]();stopN[n]=null}
  if(immediate!==true&&!first&&window.GBBMotion&&Number.isFinite(was)&&was!==v){stopN[n]=GBBMotion.value(was,v,x=>{shownN[n]=x;put(n,x)},slots[n])}else{shownN[n]=v;put(n,v)}})}
// a screen's art: scale + offset so its own original bar line (artMid, in its layout units) lines up with the shared bar,
// its key content (down to artKeep) stays above the tab bar, full width whenever it fits
function fitArt(Wc,artMid,artKeep,artBottom){const g=G,margin=6;let s=Math.min(g.W/Wc,(g.tabTop-margin-g.barMid)/Math.max(1,artKeep-artMid));
 // art that ends right where its old tab bar began: grow it (trimming at most 3% off each side) so it meets the shared tab bar with no gap
 if(artBottom){const s2=(g.tabTop+1-g.barMid)/(artBottom-artMid);if(s2>s&&s2<=g.W/Wc*1.06)s=s2}
 const ox=(g.W-Wc*s)/2,oy=g.barMid-artMid*s;return{s,ox,oy}}
// fill the strip above a screen's art (under the status bar) with its own top rows, mirrored: no band, no seam
function topMirror(par,src,Wc,band){if(band<1&&!par.querySelector('canvas.gbMir'))return;let c=par.querySelector(':scope>canvas.gbMir');if(!c){c=document.createElement('canvas');c.className='gbMir';c.style.cssText='position:absolute;left:0;pointer-events:none;width:'+Wc+'px';par.insertBefore(c,par.firstChild);if(typeof src==='string'){c._i=new Image();c._i.src=src+V}else c._i=src}
 if(c._draw)c._i.removeEventListener('load',c._draw);
 if(band<1){c.style.display='none';return}const im=c._i,go=()=>{const k=im.naturalWidth/Wc,h=Math.ceil(band)+2,rows=Math.min(h,im.naturalHeight/k)*k;c.style.display='';c.style.top=(-h+1)+'px';c.style.height=h+'px';
  c.width=im.naturalWidth;c.height=Math.round(h*k);const x=c.getContext('2d');x.setTransform(1,0,0,-1,0,c.height);x.drawImage(im,0,0,im.naturalWidth,rows,0,0,c.width,c.height)};if(im.complete&&im.naturalWidth)go();else im.addEventListener('load',c._draw=go,{once:true})}
window.GBBars={init,geo:()=>G,fitArt,topMirror,toast,hud};
})();
