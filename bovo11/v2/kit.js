/* Pop preview: shared screen kit for the approved redesign.
   Every screen is placed in its approved reference picture's pixels (refW x refH); design space is 1290 wide. */
(function(){
const SHD=(dy,b,o)=>`drop-shadow(0 ${dy}px ${b}px rgba(25,12,5,${o}))`;
window.V2=function(refW,refH,opt){opt=opt||{};
 const RW=1290,K=opt.k||RW/refW,RH=refH*K,XO=(RW-refW*K)/2;const root=document.createElement('div');root.id='c';document.body.appendChild(root);
 const css=document.createElement('style');css.textContent=`html,body{margin:0;height:100%;overflow:hidden;background:${opt.bgc||'#d9884a'};-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#c{position:fixed;left:50%;top:0;bottom:0;transform:translateX(-50%);overflow:hidden}.L{position:absolute;display:block;pointer-events:none;box-sizing:border-box}
.hit{position:absolute;-webkit-tap-highlight-color:transparent;cursor:pointer}.pr{transition:transform 110ms ease-out;transform-origin:50% 55%}.pr.dn{transform:scale(.95);transition-duration:70ms}
#v2t{position:fixed;left:50%;top:44%;transform:translateX(-50%);z-index:99;font:800 17px system-ui;color:#fff;background:#000a;padding:10px 16px;border-radius:14px;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}`;document.head.appendChild(css);
 const T=document.createElement('div');T.id='v2t';document.body.appendChild(T);let tt;
 const EL=[],TX=[];let SCR=null,S=1,OX=0,offT=0,offB=0,bg=null,bgFit=null,CW=0,Hd=0;
 let PAR=null;const add=(el,b,an,sh,d)=>{(PAR||opt.parent||root).appendChild(el);EL.push({el,b,an:an||'t',sh,d});return el};
 const api={K,RH,root,
  go(u){try{window.BA&&BA.play&&BA.play('tap',{gap:60})}catch(e){}(window.BA&&BA.nav?BA.nav(u):location.href=u)},
  toast(m){T.textContent=m;T.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>T.style.opacity=0,1600)},
  bg(src,fit){bg=document.createElement('img');bg.src=src;bg.alt='';bg.className='L';root.insertBefore(bg,root.firstChild);bgFit=fit;return bg},
  img(src,b,an,sh,cls){const i=document.createElement('img');i.className='L'+(cls?' '+cls:'');i.src=src;i.alt='';i.draggable=false;return add(i,b,an,sh)},
  imgD(src,b,an,sh,cls){const i=api.img(src,b.map(v=>v/K),an,sh,cls);return i},
  box(el,b,an,sh){el.classList.add('L');return add(el,b,an,sh)},
  // stretchable frame: slice = source px [t,r,b,l]; edge = ref px border widths [t,r,b,l]
  nine(src,b,slice,edge,an,sh,cls){const d=document.createElement('div');d.className='L'+(cls?' '+cls:'');d.style.borderStyle='solid';d.style.borderColor='transparent';d.style.borderImage=`url(${src}) ${slice.join(' ')} fill / 1 stretch`;return add(d,b,an,sh,{edge})},
  hit(b,an,fn,press){const d=document.createElement('div');d.className='hit';d.addEventListener('click',fn);
   if(press){d.addEventListener('pointerdown',()=>press.forEach(p=>p.classList.add('dn')));['pointerup','pointerleave','pointercancel'].forEach(e=>d.addEventListener(e,()=>press.forEach(p=>p.classList.remove('dn'))))}
   (PAR||opt.parent||root).appendChild(d);EL.push({el:d,b,an:an||'t'});return d},
  // painted text: x = anchor x (align c|l|r), y = baseline, cap = cap height, all in ref px
  text(str,set,x,y,cap,o){o=o||{};const e=document.createElement('div');e.className='L';(PAR||opt.parent||root).appendChild(e);const t={e,str,set,x,y,cap,o};TX.push(t);return t},
  scroll(bottomRef,contentH){const sc=document.createElement('div');sc.style.cssText='position:absolute;left:0;top:0;right:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none';root.appendChild(sc);
   const sp=document.createElement('div');sp.style.cssText='position:absolute;left:0;top:0;width:1px';sc.appendChild(sp);SCR={sc,sp,bottomRef,contentH};PAR=sc;return sc},
  into(el){PAR=el},
  set(t,str){t.str=String(str);api.layout()},
  counters(settingsUrl){const H='rp/home/';const sh=[6,5,.65];
   const lv=api.imgD(H+'lives.webp?v=17',[47,153,519,215],'t',sh,'pr'),bn=api.imgD(H+'bones.webp?v=17',[566,153,461,215],'t',sh,'pr'),gr=api.imgD(H+'settings.webp?v=17',[1027,153,215,215],'t',sh,'pr');
   const W=(s,cx,cy,ch,maxw)=>{const e=document.createElement('div');e.className='L';root.appendChild(e);const o={e,s,cx,cy,ch,maxw,word:1};TX.push(o);return o};
   const nL=W('5',469,274,88,96),nB=W('430',854,275,90,250);
   api.hit([55/K,177/K,503/K,189/K],'t',()=>{if(window.Eco){const h=Eco.hearts();api.toast(h>=Eco.MAX?'Your lives are full!':'Next life in '+Eco.fmt(Eco.nextIn()))}},[lv]);
   api.hit([572/K,178/K,439/K,185/K],'t',()=>api.go('shop.html'),[bn]);api.hit([1029/K,174/K,203/K,193/K],'t',()=>api.go(settingsUrl||'settings.html'),[gr]);
   const upd=()=>{nL.s=String(window.Eco?Eco.hearts():5);nB.s=String(window.Eco?Eco.bones():430);api.layout()};
   upd();if(window.Eco){Eco.on&&Eco.on(upd);setInterval(upd,2000)}},
  dock(sel,urls){const DK=RW/1320,DH=408*DK;const NAV=Object.assign({shop:'shop.html',toys:'toys.html',home:'index.html',friends:'friends.html',map:'../bovo10/index.html'},urls||{});
   const R=(x,y,w,h)=>[x*DK/K,(RH-DH+y*DK)/K,w*DK/K,h*DK/K];
   GBBDock(sel,(src,x,y,w,h,sh)=>api.img(src,R(x,y,w,h),'b',sh),(k,x,y,w,h)=>api.hit(R(x,y,w,h),'b',()=>{if(k!==sel)api.go(NAV[k])}),'v2/dock/')},
  layout(){const Wd=innerWidth;Hd=innerHeight;S=Math.min(Wd/RW,Hd/RH);CW=Wd;root.style.width=CW+'px';OX=(CW-RW*S)/2+XO*S;
   let st=0,sb=0;try{const P=parent!==window&&parent.GBB_SHELL;if(P){st=P.sat;sb=P.sab}}catch(e){}
   offT=Math.max(0,st-140*S);offB=0;const u=K*S;
   if(bg){const [s,ox,oy,iw,ih]=bgFit;let w=iw*s*u,h=ih*s*u,l=OX+ox*u,t=offT+oy*u;const f=Math.max(1,CW/w,Hd/h);if(f>1){const ay=t+h*.3;w*=f;h*=f;l=(CW-w)/2;t=ay-h*.3}
    if(l>0)l=0;if(l+w<CW)l=CW-w;if(t>0)t=0;if(t+h<Hd)t=Hd-h;bg.style.width=w+'px';bg.style.height=h+'px';bg.style.left=l+'px';bg.style.top=t+'px';bg.style.bottom=''}
   for(const o of EL){const [x,y,w,h]=o.b;const el=o.el;el.style.left=(OX+x*u)+'px';el.style.width=w*u+'px';el.style.height=h*u+'px';
    if(o.an==='b'){el.style.top='';el.style.bottom=((RH/K-y-h)*u+offB)+'px'}else{el.style.bottom='';el.style.top=(y*u+offT)+'px'}
    if(o.d&&o.d.edge)el.style.borderWidth=o.d.edge.map(v=>v*u+'px').join(' ');
    if(o.sh)el.style.filter=SHD(o.sh[0]*S*3,o.sh[1]*S*3,o.sh[2])}
   if(SCR){const ft=105*u+offT;SCR.sc.style.webkitMaskImage=SCR.sc.style.maskImage=`linear-gradient(to bottom,transparent ${ft}px,#000 ${ft+24*u}px)`;SCR.sc.style.height=(Hd-(RH/K-SCR.bottomRef)*u)+'px';SCR.sp.style.height=(SCR.contentH*u+offT)+'px'}
   for(const t of TX){if(t.word){const w=t.e.firstChild||t.e.appendChild(document.createElement('div'));rpWord(t.s,t.ch*S,w);let ww=parseFloat(w.style.width);if(ww>t.maxw*S)rpWord(t.s,t.ch*S*t.maxw*S/ww,w);w.style.left=w.style.top='0';
     t.e.style.left=(OX+t.cx*S-parseFloat(w.style.width)/2)+'px';t.e.style.top=(t.cy*S+offT-parseFloat(w.dataset.base)*.55)+'px';t.e.style.filter=SHD(3*S*3,1.5*S*3,.55);continue}
    let cap=t.cap*u;let m=GBBText(t.e,t.str,t.set,cap,t.o);if(t.o.maxw&&m.w>t.o.maxw*u){cap*=t.o.maxw*u/m.w;m=GBBText(t.e,t.str,t.set,cap,t.o)}
    const al=t.o.align||'c';const left=al==='c'?t.x*u-m.w/2:al==='r'?t.x*u-m.w:t.x*u;t.e.style.left=(OX+left)+'px';
    const yy=t.y*u-m.asc;if(t.o.an==='b'){t.e.style.top='';t.e.style.bottom=((RH/K-t.y)*u-m.desc+offB)+'px'}else t.e.style.top=(yy+offT)+'px';
    t.e.style.filter=t.o.sh===0?'':SHD(2*S*3,1.2*S*3,t.o.sho||.45)}}};
 {const _l=api.layout;api.layout=function(){_l.apply(api,arguments);const b=root.querySelector('img[src*="dock/bar.webp"]');if(b){b.style.left='0px';b.style.width=root.clientWidth+'px'}}}
 addEventListener('resize',()=>api.layout());return api};
})();
