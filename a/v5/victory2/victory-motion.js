/* Good Boy Bobo – original victory motion overlay. Rendering only; no game state. */
(function(g){
const W=899,H=1750,clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const A={teal:[18,9,485,275],gold:[523,15,487,270],fireGold:[55,290,440,357],fireTeal:[548,295,441,355],glint:[1111,300,345,337],halo:[0,651,502,373],comet:[514,654,506,362],dust:[1108,659,380,342],confetti:[[1140,30,111,108],[1350,50,117,99],[1090,153,116,89],[1230,123,112,109],[1367,171,100,87]]};
function rand(seed){let n=seed;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function create({garden,hero,rest,atlas,createSurface}){
const surfaces={};
const make=createSurface||(typeof OffscreenCanvas!=='undefined'?((w,h)=>new OffscreenCanvas(w,h)):typeof document!=='undefined'?((w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c;}):null);
if(make)for(const key of ['fireGold','fireTeal','glint','halo','comet','dust']){
 const a=A[key],w=a[2],h=a[3],c=make(w,h),p=c.getContext('2d');p.drawImage(atlas,...a,0,0,w,h);p.globalCompositeOperation='destination-in';
 for(const axis of [0,1]){const gr=p.createLinearGradient(0,0,axis?0:w,axis?h:0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.13,'black');gr.addColorStop(.87,'black');gr.addColorStop(1,'rgba(0,0,0,0)');p.fillStyle=gr;p.fillRect(0,0,w,h);}
 surfaces[key]=c;
}
const r=rand(149),bits=Array.from({length:64},(_,i)=>({x:r()*W,y:r()*500-450,v:75+r()*125,s:13+r()*26,rot:r()*6.28,spin:(r()-.5)*3,phase:r()*6.28,index:i%5,front:i%3===0,delay:r()*1.4}));
function sprite(ctx,key,x,y,width,height,alpha=1,angle=0){if(alpha<=0||width<=0||height<=0)return;let a=Array.isArray(key)?key:A[key];ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=clamp(alpha);if(surfaces[key])ctx.drawImage(surfaces[key],-width/2,-height/2,width,height);else ctx.drawImage(atlas,...a,-width/2,-height/2,width,height);ctx.restore();}
function fire(ctx,kind,x,y,t,offset,size){let p=(t-offset)/1.05;if(p<=0||p>=1)return;let f=p<.13?p/.13:1-smooth((p-.28)/.72);let d=size*(.22+.78*smooth(p));sprite(ctx,kind,x,y,d,d*.83,f,0);}
function confetti(ctx,t,front){for(let b of bits){if(b.front!==front)continue;let p=t-b.delay;if(p<0)continue;let x=b.x+Math.sin(p*2.4+b.phase)*38,y=b.y+b.v*p+33*p*p;
if(y>H+80)continue;
if(front && (x>155 && x<744 && y>190 && y<1460))continue;
let a=clamp(p/.12)*clamp((4.6-p)/.65),w=b.s*(front?1.6:.9)*(.35+.65*Math.abs(Math.cos(p*4+b.phase)));
sprite(ctx,A.confetti[b.index],x,y,w,b.s*.7,a*(front?.92:.78),b.rot+b.spin*p);}}
function restPose(ctx,t,anchorY,reduceMotion){
 const im=rest||hero, settle=reduceMotion?1:smooth((t-.82)/.36), idle=reduceMotion?0:Math.sin((t-1.18)*2.05)*1.6*settle;
 const bounce=reduceMotion?0:Math.sin(Math.PI*clamp((t-.82)/.45))*13;
 const h=725*(.98+.02*settle),w=h*im.width/im.height;
 // Paws meet the top ridge; no independent warps, no simultaneous character.
 ctx.save();ctx.translate(450,anchorY+42+(1-settle)*65-bounce+idle);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();
}
function draw(ctx,{x=0,y=0,width,height,elapsed=0,starCount=1,reduceMotion=false,dim=0,cardVisible=false,cardTopY}){
const t=Math.max(0,elapsed/1000),scale=Math.max(width/W,height/H),ox=x+(width-W*scale)*.46,oy=y+(height-H*scale)*.5;
const anchor=Number.isFinite(cardTopY)?(cardTopY-oy)/scale:985;
ctx.save();ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip();ctx.translate(ox,oy);ctx.scale(scale,scale);
ctx.drawImage(garden,0,0,W,H);
if(!reduceMotion){
 const halo=Math.sin(Math.PI*clamp((t-.06)/.95));sprite(ctx,'halo',450,480,720,610,halo*.65);
 fire(ctx,'fireGold',140,245,t,.12,470);fire(ctx,'fireTeal',760,290,t,.33,440);
 fire(ctx,'fireGold',782,515,t,.92,320);fire(ctx,'fireTeal',112,510,t,1.16,310);
 if(starCount===3){fire(ctx,'fireGold',770,235,t,1.64,350);fire(ctx,'fireTeal',135,275,t,1.83,340);}
 confetti(ctx,t,false);
 // Leap in, then descend behind card. Change pose only once, at the landing beat.
 if(!rest || t<.82){
  let u=smooth(t/.43),down=smooth((t-.43)/.39),z=.78+.20*u-.10*down,dy=175*(1-u)-68*Math.sin(Math.PI*clamp(t/.72))+181*down;
  if(!rest && t>=.82){dy=181+3*Math.sin((t-.82)*2);z=.88;}
  ctx.save();ctx.translate(450,540+dy);ctx.scale(z,z);ctx.drawImage(hero,-450,-540,W,H);ctx.restore();
 }else restPose(ctx,t,anchor,false);
 let rp=smooth(t/.64),ra=clamp((4.2-t)/.85);
 sprite(ctx,'teal',-120+215*rp,1610-150*rp,390,220,ra,-.4+rp*.3);
 sprite(ctx,'gold',1030-235*rp,180+35*rp,375,212,ra,-.15+rp*.2);
 confetti(ctx,t,true);
 // A small lower-edge sparkle hides the single pose cut, never on face or lettering.
 if(t>.70&&t<1.03){let q=(t-.70)/.33;sprite(ctx,'dust',450,anchor-30,490,140,Math.sin(Math.PI*q)*.83);}
}else if(rest){restPose(ctx,2,anchor,true);}else{ctx.drawImage(hero,0,0,W,H);}
ctx.restore();
if(dim>0){ctx.save();ctx.fillStyle='rgba(8,22,57,'+clamp(dim)+')';ctx.fillRect(x,y,width,height);ctx.restore();}
}
function starImpact(ctx,{x,y,size,elapsed,reduceMotion=false}){if(reduceMotion)return;let p=elapsed/530;if(p<0||p>=1)return;let a=1-smooth(p),d=size*(.60+1.05*smooth(p));sprite(ctx,'glint',x,y,d,d,a*.94);sprite(ctx,'dust',x,y,d*1.27,d*.88,a*.68);let r=size*(.48+.55*smooth(p));for(let i=0;i<7;i++){let q=i*Math.PI*2/7-.6;sprite(ctx,A.confetti[i%5],x+Math.cos(q)*r,y+Math.sin(q)*r,size*.11,size*.08,a*.83,q+p*2);}}
return {draw,starImpact};
}
g.BoboVictoryMotion={create,atlas:A,width:W,height:H};
})(typeof window!=='undefined'?window:globalThis);
