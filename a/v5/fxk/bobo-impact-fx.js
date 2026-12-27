/* Good Boy Bobo — kinetic FX system. Visual only. All coords and hit events come from the game.
 Original toy-fragment atlas + procedural layered light, directional shockfronts and trails. */
(function(g){
'use strict';
const C={red_ball:'#ff5534',blue_rope:'#23baff',green_tennis:'#b6ff39',gold_paw:'#ffce36',purple_bone:'#c978ff'};
const R={red_ball:[[22,387,188,151],[216,404,96,137],[22,543,150,144],[174,520,120,135],[231,628,51,45]],blue_rope:[[342,387,188,145],[505,408,128,151],[335,530,172,151],[525,557,78,74]],green_tennis:[[677,382,185,148],[638,498,109,130],[793,465,120,141],[685,557,173,129],[854,604,55,55]],gold_paw:[[936,457,91,96],[1003,383,94,116],[1090,400,100,127],[1130,493,96,91],[963,532,205,151],[1163,597,54,54]],purple_bone:[[1221,387,159,150],[1378,390,154,151],[1246,521,162,140],[1397,575,74,71]]};
const E={streak:[0,720,350,304],ring:[352,701,316,323],impact:[668,703,249,321],rainbow:[918,704,340,320],combo:[1258,700,278,324]};
const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>1-(1-clamp(x))**3, mix=(a,b,t)=>a+(b-a)*t, now=()=>performance.now();
const randfn=n=>{let x=(n+1)*2654435761>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}};
const col=(hex,a)=>{let h=hex.slice(1);return 'rgba('+parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16)+','+clamp(a)+')'};
const point=(x,y)=>({x,y});
function create(atlas,opts={}){
 if(!atlas)throw Error('Load original fragment atlas first');
 let q=[],seq=0; const reduced=!!opts.reducedMotion; 
 const add=(kind,args)=>{q.push({kind,...args,id:seq++});};
 function sprite(ctx,r,x,y,w,h,a=0,alpha=1){if(alpha<=0||w<=0||h<=0)return;ctx.save();ctx.globalAlpha*=clamp(alpha);ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(atlas,...r,-w/2,-h/2,w,h);ctx.restore();}
 function glow(ctx,x,y,r,color,a=1){if(r<1||a<=0)return;ctx.save();let f=ctx.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col('#ffffff',a*.80));f.addColorStop(.17,col(color,a*.85));f.addColorStop(.48,col(color,a*.28));f.addColorStop(1,col(color,0));ctx.fillStyle=f;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();}
 function line(ctx,ps,width,color,a=1){if(ps.length<2||a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(ps[0].x,ps[0].y);for(const p of ps.slice(1))ctx.lineTo(p.x,p.y);ctx.stroke();ctx.restore();}
 function beam(ctx,ps,s,color,a=1){if(ps.length<2||a<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';line(ctx,ps,s*.70,color,a*.10);line(ctx,ps,s*.43,color,a*.30);line(ctx,ps,s*.24,color,a*.85);line(ctx,ps,s*.085,'#fffdee',a);ctx.restore();}
 function jewel(ctx,x,y,s,angle,color,a=1){if(a<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=clamp(a);let f=ctx.createLinearGradient(-s,0,s,0);f.addColorStop(0,color);f.addColorStop(.48,'#fffef0');f.addColorStop(1,color);ctx.fillStyle=f;ctx.beginPath();ctx.moveTo(0,-s*1.4);ctx.lineTo(s*.45,-s*.28);ctx.lineTo(s,0);ctx.lineTo(s*.4,s*.3);ctx.lineTo(0,s*1.4);ctx.lineTo(-s*.38,s*.28);ctx.lineTo(-s,0);ctx.lineTo(-s*.38,-s*.31);ctx.closePath();ctx.fill();ctx.restore();}
 function ring(ctx,x,y,r,s,color,alpha){if(alpha<=0||r<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';for(const [w,a,c] of [[s*.42,.12,color],[s*.20,.23,color],[s*.075,.87,color],[s*.024,.95,'#fffbe8']]){ctx.globalAlpha=clamp(alpha*a);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();}ctx.restore();}
 function lightning(ctx,from,to,s,color,seed,a){let d=Math.hypot(to.x-from.x,to.y-from.y),ang=Math.atan2(to.y-from.y,to.x-from.x),r=randfn(seed),n=Math.max(3,Math.min(18,Math.floor(d/s*3))),p=[from];for(let i=1;i<n;i++){let f=i/n,off=(r()-.5)*s*.31*Math.sin(Math.PI*f);p.push(point(mix(from.x,to.x,f)-Math.sin(ang)*off,mix(from.y,to.y,f)+Math.cos(ang)*off));}p.push(to);beam(ctx,p,s*.62,color,a);for(let i=2;i<p.length-1;i+=4){let v=r()-.5,sg=v<0?-1:1,len=s*(.35+Math.abs(v)*.9),b=point(p[i].x+Math.cos(ang)*len*.5-Math.sin(ang)*len*sg,p[i].y+Math.sin(ang)*len*.5+Math.cos(ang)*len*sg);beam(ctx,[p[i],point((p[i].x+b.x)/2+sg*s*.08,(p[i].y+b.y)/2),b],s*.18,color,a*.7);}}
 function burst({x,y,tile,type,at=now(),power=1,direction}){if(!R[type])return;add('burst',{x,y,tile,type,at,power,direction,duration:490});}
 function charge({x,y,tile,at=now(),color='#ffcb46',duration=180}){add('charge',{x,y,tile,at,color,duration});}
 function streak({x,y,toX,toY,tile,at=now(),hits=[],type='blue_rope',travel}){const d=Math.hypot(toX-x,toY-y);const span=travel??Math.min(420,Math.max(130,d/tile*55));add('streak',{x,y,toX,toY,tile,at,travel:span,duration:span+190,color:C[type]??'#35eaff'});let used=new Set;for(const h of hits){const k=h.x+','+h.y;if(used.has(k))continue;used.add(k);const f=clamp(Math.hypot(h.x-x,h.y-y)/Math.max(1,d));burst({...h,tile,at:at+span*f,power:1.13,direction:Math.atan2(toY-y,toX-x)});}return span;}
 function bomb({x,y,tile,at=now(),hits=[],radius=2.35}){add('bomb',{x,y,tile,at,radius,duration:650});let used=new Set;for(const h of hits){const k=h.x+','+h.y;if(used.has(k))continue;used.add(k);burst({...h,tile,at:at+Math.hypot(h.x-x,h.y-y)/tile*65,power:1.2,direction:Math.atan2(h.y-y,h.x-x)});}}
 function link({x,y,toX,toY,tile,at=now(),type,travel=235}){add('link',{x,y,toX,toY,tile,at,travel,duration:travel+170,color:C[type]??'#ffcc44'});if(type)burst({x:toX,y:toY,tile,type,at:at+travel,power:1.22});}
 function flyerPath({x,y,toX,toY,tile},f){let dx=toX-x,dy=toY-y,a=Math.atan2(dy,dx),u=clamp(f),o=Math.sin(u*Math.PI)*tile*1.0;return point(x+dx*u-Math.sin(a)*o,y+dy*u+Math.cos(a)*o);}
 function flyer({x,y,toX,toY,tile,at=now(),type,travel=390,drawFlyer}){add('flyer',{x,y,toX,toY,tile,at,travel,duration:travel+240,color:'#ffce41',drawFlyer});if(type)burst({x:toX,y:toY,tile,type,at:at+travel,power:1.35});}
 function combo({x,y,tile,at=now()}){add('combo',{x,y,tile,at,duration:530});}
 function victory({x,y,tile,at=now()}){add('victory',{x,y,tile,at,duration:720});}
 function render(ctx,t=now()){
 q=q.filter(e=>t-e.at<=e.duration);ctx.save();
 for(const e of q){let age=t-e.at;if(age<0)continue;let p=clamp(age/e.duration),s=e.tile,x=e.x,y=e.y,r=randfn(e.id),f=1-clamp((p-.42)/.58),u=ease(p);
 if(e.kind==='charge'){let a=Math.sin(Math.PI*p);glow(ctx,x,y,s*(.55+.26*p),e.color,a*.62);ring(ctx,x,y,s*(1-.52*p),s,e.color,a*.75);for(let i=0;i<5;i++){let k=i*Math.PI*2/5+p*2.2; jewel(ctx,x+Math.cos(k)*s*(.86-.4*p),y+Math.sin(k)*s*(.86-.4*p),s*.065,k,e.color,a);}}
 else if(e.kind==='burst'){
 let color=C[e.type],power=e.power,pre=1-clamp(age/95);if(age<95){glow(ctx,x,y,s*.73*power,color,pre*.68);sprite(ctx,E.impact,x,y,s*.91*power,s*.98*power,0,pre*.8);}
 if(age<105)glow(ctx,x,y,s*.45*power,color,(1-age/105)*.64);
 const rs=R[e.type],n=rs.length;
 for(let i=0;i<n;i++){let z=r(),a=(e.direction??0)+Math.PI*2*i/n+(r()-.5)*.55,dist=s*power*(.34+z*.68)*(1-Math.exp(-p*4.2)),v=s*(.34+z*.18)*(1+.31*Math.sin(Math.PI*clamp(p*1.4))),rot=(r()-.5)*4.7*p;let px=x+Math.cos(a)*dist,py=y+Math.sin(a)*dist+s*.74*p*p;
 if(!reduced){let tail=point(px-Math.cos(a)*s*.24*(1-p),py-Math.sin(a)*s*.24*(1-p));line(ctx,[tail,point(px,py)],s*.05,color,f*.56);}
 sprite(ctx,rs[i],px,py,v,v*rs[i][3]/rs[i][2],rot,f);}
 for(let i=0;i<(reduced?5:13);i++){let a=r()*Math.PI*2,dist=s*(.5+r()*.9)*power*u,sz=s*(.025+r()*.035);jewel(ctx,x+Math.cos(a)*dist,y+Math.sin(a)*dist+s*.34*p*p,sz,a,color,f*.92);}
 }else if(e.kind==='streak'){
 let k=clamp(age/e.travel),a=Math.atan2(e.toY-y,e.toX-x),head=point(mix(x,e.toX,k),mix(y,e.toY,k)),fade=1-clamp((age-e.travel)/190),start=point(x,y);
 if(k>.01){let ps=[start,head];beam(ctx,ps,s*.85,e.color,fade);if(!reduced&&k>.25){const b=point(mix(x,head.x,.65),mix(y,head.y,.65));line(ctx,[b,head],s*.045,'#ffffff',fade*.7);}
 let tail=point(head.x-Math.cos(a)*s*.85,head.y-Math.sin(a)*s*.85);sprite(ctx,E.streak,tail.x,tail.y,s*2.35,s*.82,a,fade*.92);glow(ctx,head.x,head.y,s*.70,e.color,fade*.88);ctx.save();ctx.translate(head.x,head.y);ctx.rotate(a);let tip=ctx.createLinearGradient(-s*1.15,0,s*.31,0);tip.addColorStop(0,col(e.color,0));tip.addColorStop(.45,col(e.color,fade*.92));tip.addColorStop(.85,col('#ffffff',fade));tip.addColorStop(1,col('#fffbed',fade));ctx.fillStyle=tip;ctx.beginPath();ctx.moveTo(-s*1.18,0);ctx.quadraticCurveTo(-s*.22,-s*.26,s*.32,0);ctx.quadraticCurveTo(-s*.22,s*.26,-s*1.18,0);ctx.fill();ctx.restore();
 for(let i=0;i<7;i++){let b=r()*k,side=(r()-.5)*s*.8;jewel(ctx,mix(x,e.toX,b)-Math.sin(a)*side,mix(y,e.toY,b)+Math.cos(a)*side,s*(.025+r()*.053),a,e.color,fade*.85);}
 }if(age<160)glow(ctx,x,y,s*.73,e.color,1-age/160);
 }else if(e.kind==='bomb'||e.kind==='combo'||e.kind==='victory'){
 const big=e.kind==='bomb'?e.radius:e.kind==='victory'?3.4:1.65, color=e.kind==='combo'?'#9e7bff':'#ffb32c';
 let flash=1-clamp(age/175);glow(ctx,x,y,s*(1.3+big*.2),color,flash*.8);
 if(age<180)sprite(ctx,E.combo,x,y,s*(1+2.6*ease(age/180)),s*(1+2.6*ease(age/180)),p,flash*.95);
 ring(ctx,x,y,s*(.3+big*ease(age/370)),s*1.15,color,1-clamp(age/440));if(age>70&&e.kind!=='combo')ring(ctx,x,y,s*(.2+big*ease((age-70)/380)),s*.85,'#54ecff',.52*(1-clamp((age-70)/465)));
 if(!reduced)for(let i=0;i<18;i++){let a=i*Math.PI*2/18+r()*.25,d=s*(.8+r()*big)*u;let xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d;line(ctx,[point(xx-Math.cos(a)*s*.45*f,yy-Math.sin(a)*s*.45*f),point(xx,yy)],s*.045,i%3?'#ffc94b':'#4aeaff',f*.83);jewel(ctx,xx,yy,s*(.047+r()*.045),a,i%3?'#ffca4e':'#5cf0ff',f);}
 }else if(e.kind==='link'||e.kind==='flyer'){
 let k=clamp(age/e.travel),fade=1-clamp((age-e.travel)/(e.duration-e.travel)),head=e.kind==='flyer'?flyerPath(e,k):point(mix(x,e.toX,k),mix(y,e.toY,k));
 if(age<e.travel+60){if(e.kind==='link'){lightning(ctx,point(x,y),head,s,e.color,e.id*43+Math.floor(age/40),fade);glow(ctx,x,y,s*.53,'#e79fff',fade*.6);}else{let ps=[];for(let i=0;i<=12;i++)ps.push(flyerPath(e,Math.max(0,k-i*.035)));beam(ctx,ps,s*.75,e.color,fade);const prev=flyerPath(e,Math.max(0,k-.05));let a=Math.atan2(head.y-prev.y,head.x-prev.x);sprite(ctx,E.streak,head.x-Math.cos(a)*s*.45,head.y-Math.sin(a)*s*.45,s*1.6,s*.60,a,fade);if(age<e.travel&&e.drawFlyer)e.drawFlyer(ctx,head,a,k);for(let i=0;i<8;i++){let v=flyerPath(e,Math.max(0,k-i*.055));jewel(ctx,v.x+(r()-.5)*s*.27,v.y+(r()-.5)*s*.27,s*.04,a,e.color,fade);}}glow(ctx,head.x,head.y,s*.43,e.color,fade*.8);}
 if(age>=e.travel){let t2=(age-e.travel)/(e.duration-e.travel);ring(ctx,e.toX,e.toY,s*(.18+1.15*ease(t2)),s*.55,e.color,1-t2);glow(ctx,e.toX,e.toY,s*.83,e.color,(1-t2)**2);}
 }
 }ctx.restore();
 }
 return {burst,charge,streak,bomb,link,flyer,combo,victory,render,flyerPath,clear:()=>q=[],get active(){return q.length>0}};
}
g.BoboImpactFX={create,fragments:R,effects:E,colors:C,version:'2.0'};
})(typeof window!=='undefined'?window:globalThis);
