/* Good Boy Bobo — Jewel Impact. Ordinary matches only. No game-state mutation.
   Uses RC12's approved fragment atlas and existing hit/settle timing. */
(function(g){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>1-(1-clamp(x))**3;
const rgb=(h,a)=>'rgba('+parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)+','+clamp(a)+')';
const rng=seed=>{let s=(seed+1)*2654435761>>>0;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}};
const SPEC=Object.freeze({chargeMs:55,compression:.86,expansion:1.12,flashMs:95,pulseMs:140,fragmentCount:[6,8],fragmentScale:[.28,.44],travelCells:[.65,1.1],lifeMs:[260,350],fadeMs:90,glints:5,cascadeStep:.12,cascadeCap:1.36});
function pose(age){let p=clamp(age/55),s=p<.55?1-.14*ease(p/.55):.86+.26*ease((p-.55)/.45);return {sx:s,sy:s};}
function create(atlas,{reducedMotion=false,fragments=g.BoboImpactFX?.fragments,colors=g.BoboImpactFX?.colors}={}){
 if(!atlas||!fragments||!colors)throw new Error('Load the approved BoboImpactFX atlas and mappings');
 let q=[],seq=0;
 function match({hits,groups=[],tile,at=performance.now(),cascade=0}){
  const unique=new Map;for(const h of hits||[]){if(fragments[h.type])unique.set(h.x+','+h.y,h);}
  if(!unique.size)return;
  const power=Math.min(1.36,1+Math.max(0,cascade)*.12);
  for(const h of unique.values())q.push({kind:'tile',...h,tile,at,power,id:seq++,duration:350});
  const seen=new Set;
  for(const raw of groups){
   const line=raw.map(h=>unique.get(h.x+','+h.y)).filter(Boolean);
   if(line.length<3)continue;
   for(let i=0;i<line.length-1;i++){let a=line[i],b=line[i+1],d=Math.hypot(a.x-b.x,a.y-b.y),k=[a.x+','+a.y,b.x+','+b.y].sort().join('|');
    if(a.type!==b.type||d>tile*1.05||d<tile*.9||seen.has(k))continue;seen.add(k);
    q.push({kind:'link',a,b,tile,at,power,id:seq++,duration:65});}
  }
 }
 function glow(ctx,x,y,r,c,a){
   if(a<=0||r<=0)return;let gr=ctx.createRadialGradient(x,y,0,x,y,r);
   gr.addColorStop(0,rgb('#fffef3',a*.96));gr.addColorStop(.17,rgb(c,a*.95));gr.addColorStop(.42,rgb(c,a*.35));gr.addColorStop(1,rgb(c,0));
   ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 function diamond(ctx,x,y,s,c,a,ang){if(a<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.globalAlpha*=a;let gr=ctx.createLinearGradient(-s,-s,s,s);gr.addColorStop(0,c);gr.addColorStop(.48,'#fffef2');gr.addColorStop(1,c);ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(0,-s*1.7);ctx.lineTo(s*.26,-s*.28);ctx.lineTo(s,0);ctx.lineTo(s*.25,s*.26);ctx.lineTo(0,s*1.7);ctx.lineTo(-s*.25,s*.26);ctx.lineTo(-s,0);ctx.lineTo(-s*.26,-s*.28);ctx.closePath();ctx.fill();ctx.restore();}
 function render(ctx,t=performance.now()){
 q=q.filter(e=>t-e.at<=e.duration);
 ctx.save();
 for(const e of q){
  let age=t-e.at,s=e.tile,p=e.power;
  if(age < -55)continue;
  if(e.kind==='link'){
   if(age<0||reducedMotion)continue;
   const a=(1-clamp(age/65))**.65,color=colors[e.a.type];let dx=e.b.x-e.a.x,dy=e.b.y-e.a.y;
   ctx.save();ctx.translate(e.a.x,e.a.y);ctx.rotate(Math.atan2(dy,dx));ctx.globalCompositeOperation='lighter';
   const gr=ctx.createLinearGradient(0,0,s,0);gr.addColorStop(0,rgb(color,0));gr.addColorStop(.2,rgb(color,.72*a));gr.addColorStop(.5,rgb('#fffef6',.87*a));gr.addColorStop(.8,rgb(color,.72*a));gr.addColorStop(1,rgb(color,0));
   ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(s*.5,-s*.14,s,0);ctx.quadraticCurveTo(s*.5,s*.14,0,0);ctx.fill();ctx.restore();continue;
  }
  const c=colors[e.type],x=e.x,y=e.y,rs=fragments[e.type],r=rng(e.id);
  if(age<0){ctx.save();ctx.globalCompositeOperation='lighter';glow(ctx,x,y,s*.51,c,.46*(1+age/55));ctx.restore();continue;}
  // compact, contact-bright flash and diffused expanding pulse; no hard ring.
  ctx.save();ctx.globalCompositeOperation='lighter';
  if(age<95){let f=(1-age/95)**.65;glow(ctx,x,y,s*.61*Math.min(1.12,p),c,Math.min(.98,p*.93)*f);diamond(ctx,x,y,s*.22,c,f*.95,Math.PI*.25);}
  if(age<140){let u=ease(age/140),rad=s*(.125+.30*u),w=s*.12;let gr=ctx.createRadialGradient(x,y,Math.max(0,rad-w),x,y,rad+w);gr.addColorStop(0,rgb(c,0));gr.addColorStop(.45,rgb(c,.65*(1-u)));gr.addColorStop(.67,rgb('#fffef0',.30*(1-u)));gr.addColorStop(1,rgb(c,0));ctx.fillStyle=gr;ctx.fillRect(x-rad-w,y-rad-w,(rad+w)*2,(rad+w)*2);}
  ctx.restore();
  const n=reducedMotion?5:6+Math.floor(r()*3),offset=r()*Math.PI*2;
  for(let i=0;i<n;i++){
   let z=r(),ang=offset+Math.PI*2*i/n+(r()-.5)*.38,life=260+r()*90,size=s*(.28+r()*.16),dist=s*(.65+z*.45),rot=(r()-.5)*5;
   if(age>life)continue;
   let u=clamp(age/life),v=1-(1-u)**2.5,alpha=clamp((life-age)/90),d=dist*v*p,px=x+Math.cos(ang)*d,py=y+Math.sin(ang)*d+s*.27*u*u,width=size*(1+.32*Math.sin(Math.PI*u))*(1-.24*u),rect=rs[i%rs.length];
   if(!reducedMotion&&u<.7){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=rgb(c,.62*alpha);ctx.lineWidth=s*.037;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(px-Math.cos(ang)*s*.36*(1-u),py-Math.sin(ang)*s*.36*(1-u));ctx.lineTo(px,py);ctx.stroke();ctx.restore();}
   ctx.save();ctx.globalAlpha*=alpha;ctx.translate(px,py);ctx.rotate(rot*u);let h=width*rect[3]/rect[2];ctx.drawImage(atlas,...rect,-width/2,-h/2,width,h);ctx.restore();
  }
  for(let i=0;i<(reducedMotion?2:5);i++){let a=offset+(i+.5)*Math.PI/2+r()*.35,d=s*(.25+.66*ease(age/260))*p,alpha=clamp(1-age/260),sz=s*(.045+r()*.035);diamond(ctx,x+Math.cos(a)*d,y+Math.sin(a)*d,sz,c,alpha,a);}
 }
 ctx.restore();
 }
 return {match,render,clear:()=>q=[],get active(){return q.length>0}};
}
g.BoboJewelImpact={version:'1.0',SPEC,pose,create};
})(typeof window!=='undefined'?window:globalThis);
