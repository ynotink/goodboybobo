/* Good Boy Bobo original V5 VFX candidate: artwork atlas + deterministic renderer.
   All input coordinates, tile sizes and event times are supplied by the game.
   No gameplay, save, reward or networking code. */
(function(global){
'use strict';
const R={
red_ball:[[22,387,188,151],[216,404,96,137],[22,543,150,144],[174,520,120,135],[231,628,51,45]],
blue_rope:[[342,387,188,145],[505,408,128,151],[335,530,172,151],[525,557,78,74]],
green_tennis:[[677,382,185,148],[638,498,109,130],[793,465,120,141],[685,557,173,129],[854,604,55,55]],
gold_paw:[[936,457,91,96],[1003,383,94,116],[1090,400,100,127],[1130,493,96,91],[963,532,205,151],[1163,597,54,54]],
purple_bone:[[1221,387,159,150],[1378,390,154,151],[1246,521,162,140],[1397,575,74,71]]
};
const E={streak:[0,720,350,304],ring:[352,701,316,323],impact:[668,703,249,321],rainbow:[918,704,340,320],combo:[1258,700,278,324]};
const colors={red_ball:'#ff5c3d',blue_rope:'#29caff',green_tennis:'#cbff46',gold_paw:'#ffcf37',purple_bone:'#da65ff'};
const clamp=(x)=>Math.max(0,Math.min(1,x)), ease=x=>1-Math.pow(1-clamp(x),3);
const seeded=n=>{let x=(n+1)*2654435761>>>0;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}};
function create(atlas){
 if(!atlas)throw new Error('Load assets/bobo_fx_atlas.png first');
 let q=[], seq=0;
 function put(kind, args){q.push({kind,...args,id:seq++});}
 function sprite(ctx,r,x,y,w,h,a=0,alpha=1){
  if(alpha<=0||w<=0||h<=0)return;
  ctx.save();ctx.globalAlpha*=clamp(alpha);ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(atlas,...r,-w/2,-h/2,w,h);ctx.restore();
 }
 function spark(ctx,x,y,sz,col,alpha){
  ctx.save();ctx.globalAlpha*=clamp(alpha);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y-sz);ctx.lineTo(x+sz*.25,y-sz*.24);ctx.lineTo(x+sz,y);ctx.lineTo(x+sz*.25,y+sz*.24);ctx.lineTo(x,y+sz);ctx.lineTo(x-sz*.25,y+sz*.24);ctx.lineTo(x-sz,y);ctx.lineTo(x-sz*.25,y-sz*.24);ctx.closePath();ctx.fill();ctx.restore();
 }
 function burst({x,y,tile,type,at=performance.now(),power=1}){
  if(!R[type])return;put('burst',{x,y,tile,type,at,power,duration:330});
 }
 function streak({x,y,toX,toY,tile,at=performance.now(),hits=[]}){
  const distance=Math.hypot(toX-x,toY-y),duration=Math.max(100,Math.min(300,distance/tile*42));
  put('streak',{x,y,toX,toY,tile,at,duration:duration+100,travel:duration});
  const ordered=hits.slice().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
  for(const hit of ordered){let d=Math.hypot(hit.x-x,hit.y-y);burst({...hit,tile,at:at+duration*clamp(d/Math.max(distance,1)),power:.9});}
 }
 function bomb({x,y,tile,at=performance.now(),hits=[],radius=2.35}){
  put('bomb',{x,y,tile,at,radius,duration:430});
  for(const h of hits)burst({...h,tile,at:at+45+Math.hypot(h.x-x,h.y-y)/tile*44,power:1.2});
 }
 function link({x,y,toX,toY,tile,at=performance.now(),type}){
  put('link',{x,y,toX,toY,tile,at,duration:280});
  if(type)burst({x:toX,y:toY,tile,type,at:at+185,power:1});
 }
 function flyer({x,y,toX,toY,tile,at=performance.now(),type}){
  put('flyer',{x,y,toX,toY,tile,at,duration:420});
  if(type)burst({x:toX,y:toY,tile,type,at:at+310,power:1.15});
 }
 function combo({x,y,tile,at=performance.now()}){put('combo',{x,y,tile,at,duration:400});}
 function victory({x,y,tile,at=performance.now()}){put('victory',{x,y,tile,at,duration:650});}
 function render(ctx,now=performance.now()){
  q=q.filter(e=>now-e.at<=e.duration);
  ctx.save();
  for(const e of q){
   let age=now-e.at;if(age<0)continue;
   let t=clamp(age/e.duration),u=ease(t),s=e.tile, fade=1-clamp((t-.43)/.57);
   if(e.kind==='burst'){
    const rand=seeded(e.id),rs=R[e.type],p=e.power;
    let pulse=Math.sin(Math.PI*clamp(age/120));
    if(age<120)sprite(ctx,E.impact,e.x,e.y,s*.68*p,s*.76*p,0,pulse*.84);
    for(let i=0;i<rs.length;i++){
     let r=rs[i],a=i*Math.PI*2/rs.length+rand()*.5-.25;
     let v=s*(.23+rand()*.55)*p,dist=v*(.12+.88*u);
     let fg=i===0||i===2,scale=(i===rs.length-1?.25:.43)*s*(fg?1+.35*Math.sin(t*Math.PI):1);
     let h=scale*r[3]/r[2],rot=a*(.08)+t*(rand()-.5)*3.7;
     sprite(ctx,r,e.x+Math.cos(a)*dist,e.y+Math.sin(a)*dist+s*.30*t*t,scale,h,rot,fade);
    }
    for(let i=0;i<5;i++){let a=rand()*Math.PI*2,d=s*(.4+rand()*.45)*u; spark(ctx,e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,s*(.025+rand()*.035),i%2?'#fff5cf':colors[e.type],fade*.9);}
   }else if(e.kind==='streak'){
    let f=clamp(age/e.travel),a=Math.atan2(e.toY-e.y,e.toX-e.x),x=e.x+(e.toX-e.x)*f,y=e.y+(e.toY-e.y)*f;
    sprite(ctx,E.streak,x-Math.cos(a)*s*.42,y-Math.sin(a)*s*.42,s*1.7,s*.52,a,age<e.travel?1:fade);
    const dx=x-e.x,dy=y-e.y;
    ctx.save();ctx.globalAlpha=.36*(1-clamp((age-e.travel)/100));ctx.strokeStyle='#4df5ff';ctx.lineWidth=s*.12;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(e.x+dx*.25,e.y+dy*.25);ctx.lineTo(x,y);ctx.stroke();ctx.restore();
   }else if(e.kind==='bomb'){
    let p=clamp(age/330),d=s*(.48+e.radius*2*ease(p));sprite(ctx,E.ring,e.x,e.y,d,d,age*.0008,1-p);
    if(age<180)sprite(ctx,E.combo,e.x,e.y,s*1.9,s*1.9,0,1-age/180);
   }else if(e.kind==='link'||e.kind==='flyer'){
    let travel=e.kind==='flyer'?310:185,p=clamp(age/travel),dx=e.toX-e.x,dy=e.toY-e.y,a=Math.atan2(dy,dx);
    let offset=Math.sin(p*Math.PI)*s*.55,x=e.x+dx*p-Math.sin(a)*offset,y=e.y+dy*p+Math.cos(a)*offset;
    let angle=Math.atan2(dy+Math.cos(a)*s*.55*Math.PI*Math.cos(p*Math.PI),dx-Math.sin(a)*s*.55*Math.PI*Math.cos(p*Math.PI));
    if(age<travel)sprite(ctx,e.kind==='link'?E.rainbow:E.streak,x-Math.cos(angle)*s*.27,y-Math.sin(angle)*s*.27,s*(e.kind==='link'?1.1:1.5),s*.5,angle,1);
    else sprite(ctx,E.impact,e.toX,e.toY,s*.85,s*.85,0,1-(age-travel)/(e.duration-travel));
   }else if(e.kind==='combo'){
    sprite(ctx,E.combo,e.x,e.y,s*(.7+2.2*u),s*(.7+2.2*u),t*.6,1-t);sprite(ctx,E.ring,e.x,e.y,s*(.7+3.6*u),s*(.7+3.6*u),0,(1-t)*.72);
   }else if(e.kind==='victory'){
    sprite(ctx,E.ring,e.x,e.y,s*(1+6.2*u),s*(1+6.2*u),t*.35,1-t);
    sprite(ctx,E.combo,e.x,e.y,s*(1+3*u),s*(1+3*u),-t*.25,(1-t)*.85);
    let rand=seeded(e.id);
    for(let i=0;i<22;i++){let a=rand()*Math.PI*2,d=s*(1+rand()*2.5)*u; spark(ctx,e.x+Math.cos(a)*d,e.y+Math.sin(a)*d+s*.7*t*t,s*(.025+rand()*.065),i%2?'#ffdf55':'#61e8ff',fade);}
   }
  }
  ctx.restore();
 }
 return {burst,streak,bomb,link,flyer,combo,victory,render,clear:()=>q=[],get active(){return q.length>0}};
}
global.BoboFX={create,fragments:R,effects:E,colors};
})(typeof window!=='undefined'?window:globalThis);
