/* Original Good Boy Bobo integrated character+card layout. Pure presentation. */
(function(g){
const NATIVE_W=1024,NATIVE_H=1536,clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const anchors={leftStar:{x:.247,y:.699,w:.188},centerStar:{x:.5,y:.689,w:.213},rightStar:{x:.753,y:.699,w:.188},reward:{x:.5,y:.798,w:.71},button:{x:.5,y:.897,w:.67}};
function layout({x=0,y=0,width,height,elapsed=0,reduceMotion=false}){
 const w0=Math.min(.918*width,.77*height*NATIVE_W/NATIVE_H),h0=w0*NATIVE_H/NATIVE_W,p=reduceMotion?1:smooth((elapsed-90)/480);
 const bounce=reduceMotion?0:Math.sin(Math.PI*clamp((elapsed-360)/290))*.024;
 const k=.90+.10*p+bounce,w=w0*k,h=h0*k,baseBottom=y+height*.88;
 const bx=x+(width-w)/2,by=baseBottom-h+(1-p)*height*.055;
 let points={};for(let [id,a] of Object.entries(anchors))points[id]={x:bx+w*a.x,y:by+h*a.y,width:w*a.w};
 return {x:bx,y:by,width:w,height:h,alpha:reduceMotion?1:clamp((elapsed-80)/190),points};
}
function draw(ctx,image,opt){const r=layout(opt);ctx.save();ctx.globalAlpha*=r.alpha;ctx.drawImage(image,r.x,r.y,r.width,r.height);ctx.restore();return r;}
g.BoboVictoryGrip={layout,draw,anchors,nativeWidth:NATIVE_W,nativeHeight:NATIVE_H};
})(typeof window!=='undefined'?window:globalThis);
