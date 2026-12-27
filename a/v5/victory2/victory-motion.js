/* Good Boy Bobo – original victory motion overlay. Rendering only; no game state. */
(function(g){
const W=899,H=1750,clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const A={teal:[18,9,485,275],gold:[523,15,487,270],fireGold:[55,290,440,357],fireTeal:[548,295,441,355],glint:[1111,300,345,337],halo:[0,651,502,373],comet:[514,654,506,362],dust:[1108,659,380,342],confetti:[[1140,30,111,108],[1350,50,117,99],[1090,153,116,89],[1230,123,112,109],[1367,171,100,87]]};
function rand(seed){let n=seed;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function create({garden,hero,atlas,createSurface}){
const surfaces={};
const make=createSurface||(typeof OffscreenCanvas!=='undefined'?((w,h)=>new OffscreenCanvas(w,h)):typeof document!=='undefined'?((w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c;}):null);
if(make)for(const key of ['fireGold','fireTeal','glint','halo','comet','dust']){
 const a=A[key],w=a[2],h=a[3],c=make(w,h),p=c.getContext('2d');p.drawImage(atlas,...a,0,0,w,h);p.globalCompositeOperation='destination-in';
 for(const axis of [0,1]){const gr=p.createLinearGradient(0,0,axis?0:w,axis?h:0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.13,'black');gr.addColorStop(.87,'black');gr.addColorStop(1,'rgba(0,0,0,0)');p.fillStyle=gr;p.fillRect(0,0,w,h);}
 surfaces[key]=c;
}
const r=rand(149),bits=Array.from({length:42},(_,i)=>({x:r()*W,y:r()*400-360,v:90+r()*175,s:13+r()*26,rot:r()*6.28,spin:(r()-.5)*3,phase:r()*6.28,index:i%5,front:i%3===0,delay:r()*.35}));
function sprite(ctx,key,x,y,width,height,alpha=1,angle=0){if(alpha<=0||width<=0||height<=0)return;let a=Array.isArray(key)?key:A[key];ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=clamp(alpha);if(surfaces[key])ctx.drawImage(surfaces[key],-width/2,-height/2,width,height);else ctx.drawImage(atlas,...a,-width/2,-height/2,width,height);ctx.restore();}
function fire(ctx,kind,x,y,t,offset,size){let p=(t-offset)/.8;if(p<=0||p>=1)return;let f=p<.15?p/.15:1-smooth((p-.22)/.78);let d=size*(.25+.75*smooth(p));sprite(ctx,kind,x,y,d,d*.83,f,0);}
function confetti(ctx,t,front){for(let b of bits){if(b.front!==front)continue;let p=t-b.delay;if(p<0)continue;let x=b.x+Math.sin(p*2.7+b.phase)*42,y=b.y+b.v*p+48*p*p; if(y>H+80)continue;let a=clamp(p/.15)*clamp((3.0-p)/.6);let w=b.s*(front?1.85:.8)*(0.35+0.65*Math.abs(Math.cos(p*4+b.phase)));sprite(ctx,A.confetti[b.index],x,y,w,b.s*.7,a*(front?.92:.67),b.rot+b.spin*p);}}
function draw(ctx,{x=0,y=0,width,height,elapsed=0,starCount=1,reduceMotion=false,dim=0,cardVisible=false}){
const t=Math.max(0,elapsed/1000),scale=Math.max(width/W,height/H),ox=x+(width-W*scale)*.46,oy=y+(height-H*scale)*.5;
ctx.save();ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip();ctx.translate(ox,oy);ctx.scale(scale,scale);
ctx.drawImage(garden,0,0,W,H);
if(!reduceMotion){
const halo=Math.sin(Math.PI*clamp((t-.10)/1.0));sprite(ctx,'halo',455,490,690,650,halo*.66);
fire(ctx,'fireGold',160,280,t,.20,380);fire(ctx,'fireTeal',745,325,t,.36,355);
if(starCount===3){fire(ctx,'fireGold',760,650,t,.69,300);fire(ctx,'fireTeal',120,620,t,.83,260);}
confetti(ctx,t,false);
let u=smooth((t-.03)/.48),over=Math.sin(Math.PI*clamp((t-.25)/.60))*0.009;let z=.85+.11*u+over,dy=(1-u)*145-36*Math.sin(Math.PI*clamp((t-.15)/.65));
ctx.save();ctx.translate(450,540+dy);ctx.scale(z,z);ctx.drawImage(hero,-450,-540,W,H);ctx.restore();
let rp=smooth(t/.72),ra=clamp((3.1-t)/.7);
sprite(ctx,'teal',-105+240*rp,1510-150*rp,410,240,ra,-.38+rp*.26);
sprite(ctx,'gold',1030-250*rp,180+35*rp,360,205,ra,-.15+rp*.2);
confetti(ctx,t,true);
if(t>.2&&t<.8)sprite(ctx,'comet',450,930,600,340,Math.sin(Math.PI*(t-.2)/.6)*.78,-.05);
}else{ctx.drawImage(hero,0,0,W,H);}
ctx.restore();
if(dim>0){ctx.save();ctx.fillStyle='rgba(8,22,57,'+clamp(dim)+')';ctx.fillRect(x,y,width,height);ctx.restore();}
}
function starImpact(ctx,{x,y,size,elapsed}){let p=elapsed/330;if(p<0||p>=1)return;let a=1-smooth(p),d=size*(.65+1.3*smooth(p));sprite(ctx,'glint',x,y,d,d,a*.92);sprite(ctx,'dust',x,y,d*1.25,d*.9,a*.6);}
return {draw,starImpact};
}
g.BoboVictoryMotion={create,atlas:A,width:W,height:H};
})(typeof window!=='undefined'?window:globalThis);
