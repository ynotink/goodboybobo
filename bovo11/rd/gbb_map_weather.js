/* Good Boy Bobo V5 — Map atmosphere. Standalone, no dependencies. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GBBMapWeather=api;
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const smooth=(a,b,v)=>{const q=clamp((v-a)/(b-a),0,1);return q*q*(3-2*q);};
  const mod=(x,n)=>((x%n)+n)%n;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const luminance=(r,g,b)=>.2126*r+.7152*g+.0722*b;
  function rng(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
  function makeRain(seed=20261227){
    const rand=rng(seed), drops=[];
    // Three distinct depths; dimensions are CSS-phone px at 430px wide.
    const configs=[
      {n:34,speed:[72,125],length:[5,12],width:[.42,.75],opacity:[.08,.16],depth:0},
      {n:24,speed:[170,260],length:[10,21],width:[.65,1.2],opacity:[.14,.27],depth:1},
      {n:8,speed:[300,410],length:[17,32],width:[1.0,1.8],opacity:[.10,.22],depth:2}
    ];
    for(const c of configs)for(let i=0;i<c.n;i++){
      const range=a=>lerp(a[0],a[1],rand());
      drops.push({x:rand(),phase:rand(),v:range(c.speed),len:range(c.length),width:range(c.width),alpha:range(c.opacity),depth:c.depth,wind:lerp(.14,.24,rand()),sway:rand()*Math.PI*2});
    }
    return drops;
  }
  const defaultDrops=makeRain();
  // Protect baked character silhouettes softly, not with visible rectangular holes.
  const faces=[[.22,.69,.12,.10],[.49,.66,.13,.11],[.77,.59,.13,.10],[.885,.51,.09,.07]];
  function faceAttenuation(x,y){
    let f=1;
    for(const [cx,cy,rx,ry] of faces){
      let q=Math.hypot((x-cx)/rx,(y-cy)/ry);
      f=Math.min(f,lerp(.08,1,smooth(.55,1.45,q)));
    }
    return f;
  }
  function renderRain(ctx,w,h,time,{drops=defaultDrops,intensity=1,clear=true,fade=1}={}){
    // time in milliseconds from requestAnimationFrame. Each drop wraps outside
    // canvas; no crossfade, no visible seam, no reset when a clip ends.
    if(clear)ctx.clearRect(0,0,w,h);
    if(!w||!h||fade<=0||intensity<=0)return;
    const scale=w/430,t=time/1000,H=h/scale,margin=50;
    ctx.save();ctx.scale(scale,scale);
    for(const d of drops){
      const y=mod(d.phase*(H+2*margin)+t*d.v,H+2*margin)-margin;
      const drift=(y+margin)*d.wind+Math.sin(t*.45+d.sway)*1.5;
      const x=mod(d.x*(430+2*margin)-drift,430+2*margin)-margin;
      const fn=faceAttenuation(x/430,y/H);
      const edge=1-smooth(.72,1,Math.abs(x-215)/265);
      // Keep title/level and Play readable. HUD lives above this canvas.
      const lettering=1-.55*(1-smooth(.06,.16,Math.abs(y/H-.18)))*(1-smooth(.22,.46,Math.abs(x/430-.5)));
      const a=d.alpha*intensity*fade*fn*edge*lettering;
      if(a<.005)continue;
      const dx=d.len*d.wind,dy=d.len;
      const g=ctx.createLinearGradient(x+dx,y-dy,x,y);
      g.addColorStop(0,'rgba(170,211,238,0)');
      g.addColorStop(.55,'rgba(178,218,245,'+(a*.65)+')');
      g.addColorStop(.88,'rgba(218,239,252,'+a+')');
      g.addColorStop(1,'rgba(236,249,255,'+(a*.28)+')');
      ctx.beginPath();ctx.moveTo(x+dx,y-dy);ctx.lineTo(x,y);
      ctx.strokeStyle=g;ctx.lineWidth=d.width;ctx.lineCap='round';ctx.stroke();
      // A few close raindrops have tiny refracted heads, not sparkles.
      if(d.depth===2&&fn>.45){
        const r=d.width*.88;
        const hg=ctx.createRadialGradient(x,y-dy*.10,0,x,y-dy*.10,r*2.2);
        hg.addColorStop(0,'rgba(215,238,250,'+(a*.46)+')');
        hg.addColorStop(1,'rgba(170,208,234,0)');
        ctx.fillStyle=hg;ctx.fillRect(x-r*2.2,y-dy*.10-r*2.2,r*4.4,r*4.4);
      }
    }
    ctx.restore();
  }
  // OPTIONAL ripple overlay only when the actual puddle's local ellipse is known.
  // Separate canvas above island artwork, below UI; do not draw on other chapters.
  function renderPuddle(ctx,time,{cx,cy,rx,ry,opacity=1}){
    if(![cx,cy,rx,ry].every(Number.isFinite)||rx<=0||ry<=0)return;
    const t=time/1000;
    ctx.save();ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,2*Math.PI);ctx.clip();
    for(let i=0;i<3;i++){
      const phase=mod(t*.82+i*.371,1);
      const a=Math.sin(Math.PI*phase)*.28*opacity;
      const px=cx+rx*.37*Math.sin(i*2.2+1),py=cy+ry*.18*Math.cos(i*2.1);
      ctx.beginPath();ctx.ellipse(px,py,rx*(.06+.34*phase),ry*(.04+.35*phase),0,0,2*Math.PI);
      ctx.strokeStyle='rgba(203,238,254,'+a+')';ctx.lineWidth=Math.max(1,rx*.008);ctx.stroke();
    }ctx.restore();
  }
  // Dawn/sunset selective grade. Operates on *existing registered* day and sunset
  // baked map pictures. Does not redraw, invent, resize or move any character.
  // Restore natural warm-neutral cream/gray chroma while preserving sunset luminance.
  function gradeMapPixels(sunset,day,w,h,mode="sunset"){
    if(mode!=="sunset" && mode!=="dawn")throw Error("Only dawn and sunset grades are supported");
    if(sunset.length!==w*h*4||day.length!==sunset.length)throw Error('Registered RGBA plates required');
    const out=new Uint8ClampedArray(sunset), examples=[
      // Bunny, Rambo, Buck: internal broad windows with smooth feather.
      [.225,.744,.20,.135],[.493,.736,.21,.15],[.765,.673,.19,.19]
    ];
    let changed=0,skyChanged=0;
    // Restrained sky-only palette correction: daylight reference identifies sky,
    // not red feathers, character fur or landscape. Preserve the source's lighting.
    for(let y=0;y<Math.ceil(h*.60);y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h,i=(y*w+x)*4;
      const r=sunset[i],g=sunset[i+1],b=sunset[i+2],dr=day[i],dg=day[i+1],db=day[i+2];
      const blue=smooth(6,45,db-dr)*smooth(5,28,dg-dr);
      const cloud=(1-smooth(16,48,Math.max(dr,dg,db)-Math.min(dr,dg,db)))*smooth(145,210,luminance(dr,dg,db))*(1-smooth(.37,.52,v));
      const sky=Math.max(blue,cloud)*(1-smooth(.49,.60,v))*faceAttenuation(u,v);
      if(sky<.025)continue;
      const purple=smooth(2,24,Math.min(r,b)-g);
      const pink=smooth(5,30,r-g)*smooth(0,16,b-g);
      if(mode==="dawn"){
        // Blue morning air; the warm clouds keep soft peach rather than lilac.
        const pale=smooth(100,175,luminance(r,g,b));
        const m=sky*Math.max(purple,pink)*pale;
        if(m<.015)continue;
        const blueBias=smooth(-8,20,b-r);
        out[i]=clamp(r-m*(5+9*blueBias),0,255);
        out[i+1]=clamp(g+m*(11+9*blueBias),0,255);
        out[i+2]=clamp(b-m*(13*(1-blueBias)+3*blueBias),0,255);
        skyChanged++;
      }else{
        // Deep twilight remains dark blue. Shift only the magenta horizon
        // lightly toward amber-peach, without turning sunset into daytime.
        const m=sky*pink*smooth(.16,.39,v)*smooth(75,155,luminance(r,g,b));
        if(m<.015)continue;
        out[i]=clamp(r+m*2,0,255);
        out[i+1]=clamp(g+m*20,0,255);
        out[i+2]=clamp(b-m*16,0,255);
        skyChanged++;
      }
    }
    for(let y=Math.floor(h*.52);y<Math.ceil(h*.88);y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h,i=(y*w+x)*4;
      let m=0;
      for(const [cx,cy,rx,ry] of examples){
        const d=Math.hypot((u-cx)/rx,(v-cy)/ry);
        m=Math.max(m,1-smooth(.65,1.0,d));
      }
      if(m<=0)continue;
      const r=sunset[i],g=sunset[i+1],b=sunset[i+2],dr=day[i],dg=day[i+1],db=day[i+2];
      const y0=luminance(r,g,b),yd=luminance(dr,dg,db);
      // Reference protects saturated red bandana, Cardinal, grass, blue sky, eyes.
      // No global red removal; only warm near-neutral coat/antler pixels.
      const refChroma=Math.max(dr,dg,db)-Math.min(dr,dg,db);
      const neutral=(1-smooth(48,105,refChroma))*smooth(65,125,yd);
      const barePink=smooth(3,28,(r-g)-Math.max(0,dr-dg)*.60);
      const match=1-smooth(38,92,Math.abs(y0-yd));
      const washed=mode==="dawn"?smooth(5,24,Math.abs(y0-yd))*.28:0;
      const amount=(mode==="dawn"?.84:.78)*m*neutral*Math.max(barePink,washed)*match;
      if(amount<.02)continue;
      // Golden cream, never blue-white. Preserve original brightness.
      const tone=mode==="dawn"?y0+clamp((yd-y0)*.22,-8,7):y0;
      const tr=tone+(dr-yd)*.92+1.5,tg=tone+(dg-yd)*.92+1,tb=tone+(db-yd)*.92-2;
      out[i]=clamp(lerp(r,tr,amount),0,255);
      out[i+1]=clamp(lerp(g,tg,amount),0,255);
      out[i+2]=clamp(lerp(b,tb,amount),0,255);
      changed++;
    }
    return {data:out,changed,skyChanged};
  }
  function gradeMap(sunset,day,mode="sunset"){
    const w=sunset.naturalWidth||sunset.width,h=sunset.naturalHeight||sunset.height;
    if(w!==(day.naturalWidth||day.width)||h!==(day.naturalHeight||day.height))throw Error('Day and sunset must have identical dimensions; no rescale');
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(day,0,0);const d=ctx.getImageData(0,0,w,h);
    ctx.clearRect(0,0,w,h);ctx.drawImage(sunset,0,0);const s=ctx.getImageData(0,0,w,h);
    const result=gradeMapPixels(s.data,d.data,w,h,mode);
    s.data.set(result.data);ctx.putImageData(s,0,0);
    return {canvas:c,changed:result.changed,skyChanged:result.skyChanged};
  }
  const gradeSunsetPixels=(s,d,w,h)=>gradeMapPixels(s,d,w,h,"sunset");
  const gradeSunset=(s,d)=>gradeMap(s,d,"sunset");
  return {makeRain,renderRain,renderPuddle,gradeSunsetPixels,gradeSunset,gradeMapPixels,gradeMap,faceAttenuation};
});
