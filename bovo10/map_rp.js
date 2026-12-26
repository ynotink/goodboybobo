/* Pop preview only: Rally Pop Map skin (new top bar, painted chapter name, clean level buttons, Map-selected tab bar). */
(function(){let on=false;try{on=(localStorage.getItem('gbb_lifeprev')==='1'||sessionStorage.getItem('gbb_v5')==='1'||/[?&]v5=/.test(location.search))}catch(e){}if(!on)return;
const R='../bovo11/rp/',H=R+'home/',MP=R+'map/',V='?v=1';
const GM={"A": [180, 200, 190], "B": [147, 200, 190], "C": [159, 200, 190], "D": [155, 200, 190], "E": [141, 200, 190], "F": [138, 200, 190], "G": [165, 200, 190], "H": [145, 200, 190], "I": [82, 200, 190], "J": [144, 200, 187], "K": [150, 200, 187], "L": [132, 200, 187], "M": [198, 200, 187], "N": [162, 200, 187], "O": [172, 200, 187], "P": [146, 200, 187], "Q": [173, 200, 187], "R": [154, 200, 187], "S": [153, 200, 191], "T": [162, 200, 191], "U": [168, 200, 191], "V": [176, 200, 191], "W": [231, 200, 191], "X": [167, 200, 191], "Y": [170, 200, 191], "Z": [167, 200, 191], "a": [155, 218, 185], "b": [137, 218, 185], "c": [126, 218, 185], "d": [138, 218, 185], "e": [133, 218, 185], "f": [113, 218, 185], "g": [138, 218, 185], "h": [132, 218, 185], "i": [70, 218, 185], "j": [113, 202, 177], "k": [124, 202, 177], "l": [89, 202, 177], "m": [175, 202, 177], "n": [130, 202, 177], "o": [139, 202, 177], "p": [133, 202, 177], "q": [137, 202, 177], "r": [113, 202, 177], "s": [121, 184, 162], "t": [118, 184, 162], "u": [134, 184, 162], "v": [138, 184, 162], "w": [186, 184, 162], "x": [135, 184, 162], "y": [136, 184, 162], "z": [136, 184, 162], "'": [63, 214, 196], "!": [72, 214, 196], "?": [125, 214, 196], "-": [117, 214, 196], ".": [67, 214, 196], ",": [69, 214, 196], "0": [163, 200, 194], "1": [125, 200, 194], "2": [148, 200, 194], "3": [146, 200, 194], "4": [168, 200, 194], "5": [151, 200, 194], "6": [152, 200, 194], "7": [154, 200, 194], "8": [155, 200, 194], "9": [152, 200, 194]};
const css=document.createElement('style');css.textContent=`
#hud .c3,#chn,#gearA,#gbnav{display:none!important}
.rpL{position:fixed;display:block;pointer-events:none;z-index:7}
.rpHit{position:fixed;z-index:8;-webkit-tap-highlight-color:transparent;cursor:pointer}
.rpW{position:absolute;pointer-events:none}
.rpW img{position:absolute;display:block}
.rpn{position:absolute;z-index:5;transform:translate(-50%,-50%)}
.rpn>img.nd{display:block;width:100%;filter:drop-shadow(0 4px 2px rgba(40,18,8,.6))}
.rpn .st{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:flex-end}
.rpn .st img{display:block;filter:drop-shadow(0 2px 1px rgba(40,18,8,.55))}
.rpn .st img.off{filter:grayscale(1) brightness(.75) drop-shadow(0 2px 1px rgba(40,18,8,.4));opacity:.85}
`;document.head.appendChild(css);
// painted word: returns element sized to height h (px of a capital letter)
function word(t,h,el){el=el||document.createElement('div');el.className='rpW';el.innerHTML='';const k=h/200;let x=0,top=0,bot=0;const parts=[];
 for(const ch of String(t)){if(ch===' '){x+=h*.32;continue}const m=GM[ch];if(!m){x+=h*.12;continue}
  const PN={"'":'q','!':'ex','?':'qm','-':'dash','.':'dot',',':'comma'};const src=/[0-9]/.test(ch)?R+'digits/'+ch+'.webp?v=1':PN[ch]?R+'abc/P'+PN[ch]+'.webp?v=1':R+'abc/'+(ch===ch.toUpperCase()?'U':'L')+ch+'.webp?v=1';
  parts.push([src,x,m]);x+=m[0]*k-h*.055;top=Math.max(top,m[2]*k);bot=Math.max(bot,(m[1]-m[2])*k)}
 for(const [src,px,m] of parts){const i=document.createElement('img');i.src=src;i.alt='';i.style.left=px+'px';i.style.width=m[0]*k+'px';i.style.height=m[1]*k+'px';i.style.top=(top-m[2]*k)+'px';el.appendChild(i)}
 el.style.width=(x+h*.055)+'px';el.style.height=(top+bot)+'px';el.dataset.base=top;return el}
window.rpWord=word;
const RW=1290,RH=2796;let S=1,CX=0,CW=innerWidth,offT=0,offB=0;
function ins(){let t=0,b=0;try{const P=parent!==window&&parent.GBB_SHELL;if(P){t=P.sat;b=P.sab}}catch(e){}if(!t){const p=document.createElement('div');p.style.cssText='position:fixed;top:0;height:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';document.body.appendChild(p);t=p.getBoundingClientRect().height;b=parseFloat(getComputedStyle(p).paddingBottom)||0;p.remove()}return[t,b]}
const L=[];function layer(src,x,y,w,h,anchor,sh){const i=document.createElement('img');i.className='rpL';i.src=src;i.alt='';if(sh)i.style.filter=sh;document.body.appendChild(i);L.push([i,x,y,w,h,anchor]);return i}
const SH=(dy,b,o)=>`drop-shadow(0 ${dy}px ${b}px rgba(40,18,8,${o}))`;
layer(H+'lives.webp?v=17',47,153,519,215,'t');layer(H+'bones.webp?v=17',566,153,461,215,'t');layer(H+'settings.webp?v=17',1027,153,215,215,'t');
layer(H+'navigation_map.webp'+V,3,2412,1284,265,'b');
// chapter header: blue pill with painted name, red tab with "Chapter N"
const hp=layer(MP+'pill_blue.webp'+V,235,400,820,210,'t'),ht=layer(MP+'pill_red.webp'+V,450,360,390,108,'t');
const hName=document.createElement('div');hName.className='rpL';document.body.appendChild(hName);
const hCh=document.createElement('div');hCh.className='rpL';document.body.appendChild(hCh);
const nL=document.createElement('div');nL.className='rpL';document.body.appendChild(nL);const nB=document.createElement('div');nB.className='rpL';document.body.appendChild(nB);
const hits=[];function hit(x,y,w,h,an,fn){const d=document.createElement('div');d.className='rpHit';d.addEventListener('click',fn);document.body.appendChild(d);hits.push([d,x,y,w,h,an])}
const go=u=>{try{window.BA&&BA.play&&BA.play('tap',{gap:60})}catch(e){}(window.BA&&BA.nav?BA.nav(u):location.href=u)};
hit(1029,174,203,193,'t',()=>go('../bovo11/settings.html'));hit(572,178,439,185,'t',()=>go('../bovo11/shop.html'));
hit(55,177,503,189,'t',()=>{if(window.Eco){const h=Eco.hearts();window.K&&K.toast?K.toast(h>=Eco.MAX?'Your lives are full!':'Next life in '+Eco.fmt(Eco.nextIn())):0}});
[['../bovo11/shop.html',0],['../bovo11/toys.html',258],['../bovo11/index.html',516],['../bovo11/friends.html',774],[null,1032]].forEach(([u,x])=>hit(x,2412,258,265,'b',()=>{if(u)go(u)}));
function pos(el,x,y,w,h,an){el.style.left=(CX+x*S)+'px';el.style.width=(w*S)+'px';if(h)el.style.height=(h*S)+'px';if(an==='t'){el.style.top=(y*S+offT)+'px';el.style.bottom=''}else{el.style.top='';el.style.bottom=((RH-y-h)*S+offB)+'px'}}
let chI=-1,chText='';
function header(){const nm=document.getElementById('chn');const span=nm&&nm.querySelector('span'),sm=nm&&nm.querySelector('small');const name=span?span.textContent:'';const ch=sm?sm.textContent.replace(/[^0-9]/g,''):'1';
 if(name+ch===chText)return;chText=name+ch;let h=86*S;word(name,h,hName.firstChild||hName.appendChild(document.createElement('div')));const w0=hName.firstChild;const maxw=740*S;if(parseFloat(w0.style.width)>maxw){word(name,h*maxw/parseFloat(w0.style.width),w0)}
 w0.style.left='0';w0.style.top='0';hName.style.width=w0.style.width;hName.style.height=w0.style.height;
 word('Chapter '+ch,48*S,hCh.firstChild||hCh.appendChild(document.createElement('div')));const c0=hCh.firstChild;c0.style.left=c0.style.top='0';hCh.style.width=c0.style.width;hCh.style.height=c0.style.height;placeHeader()}
function placeHeader(){const n=hName.firstChild,c=hCh.firstChild;if(!n||!c)return;hName.style.filter=SH(3*S*3,1.5*S*3,.55);hCh.style.filter=SH(2*S*3,1*S*3,.5);
 hName.style.left=(CX+645*S-parseFloat(n.style.width)/2)+'px';hName.style.top=(505*S+offT-parseFloat(n.style.height)/2+6*S)+'px';
 hCh.style.left=(CX+645*S-parseFloat(c.style.width)/2)+'px';hCh.style.top=(414*S+offT-parseFloat(c.style.height)/2+2*S)+'px'}
function nums(){const H0=window.Eco?Eco.hearts():5,B0=window.Eco?Eco.bones():430;
 const put=(el,v,cx,cy,gh,maxw)=>{const w=el.firstChild||el.appendChild(document.createElement('div'));word(String(v),gh*S,w);let ww=parseFloat(w.style.width);if(ww>maxw*S)word(String(v),gh*S*maxw*S/ww,w);w.style.left=w.style.top='0';el.style.filter=SH(3*S*3,1.5*S*3,.55);el.style.left=(CX+cx*S-parseFloat(w.style.width)/2)+'px';el.style.top=(cy*S+offT-parseFloat(w.dataset.base)*.55)+'px'};
 put(nL,H0,469,274,88,96);put(nB,Number(B0).toLocaleString('en-US').replace(/,/g,''),854,275,90,250)}
function lay(){CW=window.GBB_COL?GBB_COL():innerWidth;CX=(innerWidth-CW)/2;S=CW/RW;const [t,b]=ins();offT=Math.max(0,t-140*S);offB=Math.max(0,b-84*S);
 for(const a of L)pos(...a);for(const a of hits)pos(...a);
 L.forEach(([i],k)=>{const sh=k<3?SH(6*S*3,5*S*3,.65):k===3?SH(-3*S*3,6*S*3,.55):SH(5*S*3,4*S*3,.6);i.style.filter=sh});
 chText='';header();nums()}
// level buttons
function starsOf(Lv){try{return (JSON.parse(localStorage.getItem('gbb_play')||'{}').stars||{})[Lv]||0}catch(e){return 0}}
window.buttons=function(){SCENES.forEach((Sc,si)=>{Sc.art.querySelectorAll('.o,.o2,.n,.rpn').forEach(e=>e.remove());const AW=Sc.art.clientWidth;if(!AW)return;
 Sc.spots.forEach((sp,k)=>{const Lv=si*5+k,st=Lv<cur?'done':Lv===cur?'cur':'lock';const c=Sc.om?Sc.om[k]:sp;const D=sp[2]*(st==='cur'?.8:.64);const Dp=D*AW;
  const d=document.createElement('div');d.className='rpn';d.style.left=c[0]*100+'%';d.style.top=c[1]*100+'%';d.style.width=D*100+'%';
  const im=document.createElement('img');im.className='nd';im.src=MP+(st==='done'?'node_done':st==='cur'?'node_cur':'node_lock')+'.webp'+V;im.alt='';d.appendChild(im);
  if(st==='lock'){const p=document.createElement('img');p.src=MP+'padlock.webp'+V;p.style.cssText=`position:absolute;left:50%;top:48%;width:44%;transform:translate(-50%,-50%);filter:drop-shadow(0 ${Dp*.03}px ${Dp*.02}px rgba(40,18,8,.6))`;d.appendChild(p)}
  else{const w=word(String(Lv+1),Dp*(st==='cur'?.4:.38));w.style.left='50%';w.style.top='50%';w.style.transform='translate(-50%,-50%)';w.style.filter=`drop-shadow(0 ${Dp*.025}px ${Dp*.012}px rgba(40,18,8,.6))`;d.appendChild(w);
   d.style.pointerEvents='auto';d.style.cursor='pointer';d.onclick=()=>go('../game_new.html?lv='+(Lv+1))}
  if(st==='done'){const n=starsOf(Lv);const row=document.createElement('div');row.className='st';row.style.top=(Dp*.82)+'px';
   for(let s=0;s<3;s++){const i=document.createElement('img');i.src=MP+'star.webp'+V;i.style.width=(Dp*(s===1?.36:.3))+'px';i.style.margin='0 '+(-Dp*.02)+'px';if(s===1)i.style.marginBottom=Dp*.06+'px';if(s>=n)i.className='off';row.appendChild(i)}d.appendChild(row)}
  Sc.art.appendChild(d)})});placePaw(cur)};
addEventListener('resize',()=>{lay()});setInterval(()=>{header();nums()},700);
if(window.Eco&&Eco.on)Eco.on(nums);
lay();try{size()}catch(e){window.buttons()}
})();
