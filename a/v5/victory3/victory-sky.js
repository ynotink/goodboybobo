/* Good Boy Bobo – animated aerial celebration; no emblem or persistent flat burst. */
(function(g){
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3);
function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
const palette=[['#ff9d0c','#ffdf5a','#fff5b7'],['#00bde6','#53f8ff','#e8ffff']];
function make(seed,count){const rand=rng(seed);return Array.from({length:count},(_,i)=>({a:i*2*Math.PI/count+(rand()-.5)*.16,v:.63+rand()*.43,life:.81+rand()*.42,sz:.65+rand()*.70,c:i%3===1?1:0,bend:(rand()-.5)*.27,dot:rand(),split:rand()>.39}))}
const sets=[make(761,36),make(225,24),make(990,22)];
function point(p,t,r){const q=1-Math.exp(-2.65*Math.max(0,t)),a=p.a+p.bend*t;return [Math.cos(a)*r*p.v*q,Math.sin(a)*r*p.v*q+r*.18*t*t]}
function dot(ctx,x,y,r,c,alpha){if(r<.1||alpha<=0)return;ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore()}
const caches=new WeakMap();
function prepare(atlas,createSurface){if(!atlas)return null;if(caches.has(atlas))return caches.get(atlas);const make=createSurface||(typeof OffscreenCanvas!=='undefined'?((w,h)=>new OffscreenCanvas(w,h)):typeof document!=='undefined'?((w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;}):null);if(!make)return null;const m={};for(const rect of [[1111,300,345,337],[548,295,441,355],[55,290,440,357]]){const [a,b,w,h]=rect,c=make(w,h),p=c.getContext('2d');p.drawImage(atlas,a,b,w,h,0,0,w,h);p.globalCompositeOperation='destination-in';for(const axis of [0,1]){const gr=p.createLinearGradient(0,0,axis?0:w,axis?h:0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.13,'black');gr.addColorStop(.87,'black');gr.addColorStop(1,'rgba(0,0,0,0)');p.fillStyle=gr;p.fillRect(0,0,w,h);}m[rect[0]]=c;}caches.set(atlas,m);return m;}
function sprite(ctx,atlas,rect,x,y,d,a){if(!atlas||a<=0||d<1)return;const m=caches.get(atlas),im=m&&m[rect[0]];if(!im)return;ctx.save();ctx.globalAlpha*=clamp(a);ctx.drawImage(im,x-d/2,y-d/2,d,d);ctx.restore()}
function burst(ctx,atlas,px,py,r,t,particles,kind){
 if(t<0||t>1.45)return;
 const cloud=clamp(t/.075)*clamp((.78-t)/.44), bloom=r*(.35+1.55*ease(t/.70));
 if(cloud>0){sprite(ctx,atlas,kind===1?[548,295,441,355]:[55,290,440,357],px,py,bloom,cloud*.97);}
 const flash=clamp(1-t/.21);if(flash>0){const z=r*(.26+.5*ease(t/.2));sprite(ctx,atlas,[1111,300,345,337],px,py,z,flash*.94);const glow=ctx.createRadialGradient(px,py,0,px,py,r*.46);glow.addColorStop(0,'rgba(255,255,232,'+(.8*flash)+')');glow.addColorStop(.33,'rgba(255,205,87,'+(.35*flash)+')');glow.addColorStop(1,'rgba(255,205,87,0)');ctx.fillStyle=glow;ctx.fillRect(px-r*.46,py-r*.46,r*.92,r*.92);}
 for(let p of particles){
  const col=palette[kind===1?1-p.c:p.c];const alpha=clamp(t/.045)*clamp((p.life-t)/.34);if(alpha<=0)continue;
  const q=point(p,t,r),trail=Math.min(.20,t),start=point(p,t-trail,r);
  const points=Array.from({length:7},(_,j)=>point(p,t-trail*(1-j/6),r));
  for(let j=1;j<points.length;j++){const a=points[j-1],b=points[j],f=j/6;ctx.save();ctx.globalAlpha*=alpha*f*f*.92;ctx.lineCap='round';ctx.strokeStyle=col[0];ctx.lineWidth=Math.max(.75,r*.025*p.sz*f);ctx.beginPath();ctx.moveTo(px+a[0],py+a[1]);ctx.lineTo(px+b[0],py+b[1]);ctx.stroke();ctx.strokeStyle=col[2];ctx.lineWidth=Math.max(.45,ctx.lineWidth*.42);ctx.stroke();ctx.restore();}
  const x=px+q[0],y=py+q[1];dot(ctx,x,y,r*.022*p.sz,col[1],alpha*.87);dot(ctx,x,y,r*.012*p.sz,col[2],alpha);
  if(p.dot>.65&&t>.13&&t<.68)sprite(ctx,atlas,[1111,300,345,337],x,y,r*.10*p.sz,alpha*.65);
  // Split into short-lived moving fragments as the main comets burn out.
  if(p.split&&t>.29){const u=t-.29,origin=point(p,.29,r);for(let k=0;k<2;k++){const a=p.a+(k===0?-.28:.28),d=r*(.62*u),sx=px+origin[0]+Math.cos(a)*d,sy=py+origin[1]+Math.sin(a)*d+r*.43*u*u;dot(ctx,sx,sy,r*.013*p.sz,col[1],clamp(1-u/.57)*.90);}}
 }
}
function draw(ctx,atlas,opt,settled){
 const {x=0,y=0,width,height,elapsed=0,reduceMotion=false,starCount=1}=opt;
 const sky=settled.y-y,t=elapsed/1000;if(sky<34||reduceMotion)return;
 prepare(atlas,opt.createSurface);
 const cx=x+width*.5,cy=y+sky*.52,r=Math.min(width*.31,sky*.45);
 ctx.save();ctx.beginPath();ctx.rect(x,y,width,Math.max(0,sky-4));ctx.clip();
 // Three distinct, actual explosions, growing through radial travel rather than scaling an image.
 burst(ctx,atlas,cx,cy,r,t-.32,sets[0],0);
 burst(ctx,atlas,cx-r*.55,cy-r*.18,r*.53,t-.89,sets[1],1);
 burst(ctx,atlas,cx+r*.57,cy+r*.02,r*.56,t-1.22,sets[2],0);
 // On high-star wins, a compact final shower fires once; no hanging emblem.
 if(starCount===3)burst(ctx,atlas,cx,cy-r*.12,r*.51,t-1.78,sets[1],1);
 ctx.restore();
}
g.BoboVictorySky={draw};
})(typeof window!=='undefined'?window:globalThis);
