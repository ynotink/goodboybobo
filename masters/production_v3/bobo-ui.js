/* Independent visual renderer. No game economy, store calls, or save-state writes. */
(() => {
  "use strict";
  const M = window.BOBO_MANIFEST;
  const e = (tag,cls) => { const x=document.createElement(tag); if(cls)x.className=cls; return x; };
  function box(parent,x,y,w,h,cls=""){
    const v=e("div",cls); Object.assign(v.style,{position:"absolute",left:x+"px",top:y+"px",width:w+"px",height:h+"px"});parent.append(v);return v;
  }
  function sprite(parent,p,x,y,w,h,cls=""){
    const frame=box(parent,x,y,w,h,cls);frame.style.overflow="hidden";frame.setAttribute("aria-hidden","true");
    const [a,b,rw,rh]=p.rect,[iw,ih]=p.imageSize;
    const image=e("img");image.alt="";image.draggable=false;image.src=p.src;
    Object.assign(image.style,{position:"absolute",maxWidth:"none",width:iw*w/rw+"px",height:ih*h/rh+"px",left:-a*w/rw+"px",top:-b*h/rh+"px",pointerEvents:"none"});
    frame.append(image);return frame;
  }
  function painted(container,value,width,height,opts={}){
    const raw=String(value),family=M.glyphs[opts.family||"white"],chars=[...raw];
    if(!chars.length||chars.some(ch=>!family[ch])) {
      container.replaceChildren();
      throw new Error("Missing painted glyph for "+JSON.stringify(raw)+" — request exact asset instead of substituting.");
    }
    const fixed=chars.map(ch=>({p:family[ch],h:family[ch].heightRatio||1}));
    const tallest=Math.max(...fixed.map(g=>g.h));
    const widths=fixed.map(g=>g.h*g.p.rect[2]/g.p.rect[3]),gapRatio=opts.gapRatio??.025;
    const units=widths.reduce((a,b)=>a+b,0)+gapRatio*(fixed.length-1);
    const scale=Math.min((height*(opts.fillHeight??.97))/tallest,width/units);
    const groupW=units*scale,bottom=(height+tallest*scale)/2;
    container.replaceChildren();container.setAttribute("role","img");container.setAttribute("aria-label",raw);container.dataset.value=raw;
    let x=(width-groupW)/2;
    fixed.forEach((g,i)=>{
      const glyphH=g.h*scale,glyphW=widths[i]*scale;
      sprite(container,g.p,x,bottom-glyphH,glyphW,glyphH,"painted-glyph");
      x+=glyphW+gapRatio*scale;
    });
    return {width:groupW,height:tallest*scale};
  }
  function jewel(parent,x,y,w,h,{label,price,onClick,disabled=false}){
    const btn=e("button","jewel-button");btn.type="button";btn.disabled=disabled;
    btn.setAttribute("aria-label",price??label);Object.assign(btn.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px"});
    sprite(btn,M.sprites.jewel,0,0,w,h);
    if(price!==undefined){
      const numerals=box(btn,w*.12,h*.08,w*.76,h*.80);
      painted(numerals,price,w*.76,h*.80,{fillHeight:.91});
    }else if(label==="Send"){
      const wh=h*.56,ww=Math.min(w*.78,wh*M.sprites.send.rect[2]/M.sprites.send.rect[3]);
      const hh=ww*M.sprites.send.rect[3]/M.sprites.send.rect[2];
      sprite(btn,M.sprites.send,(w-ww)/2,(h-hh)/2-1,ww,hh);
    }else throw new Error("No approved painted word asset for "+label);
    if(onClick)btn.addEventListener("click",onClick);
    parent.append(btn);return btn;
  }
  function createHome(stage,onAction){
    const {home,tabs}=M;const layerOrder=home.stackBackToFront;
    stage.replaceChildren();
    const layerEls=[];
    layerOrder.forEach((name,i)=>{
      const img=e("img","full-layer");img.alt="";img.draggable=false;img.src="assets/"+name;img.dataset.layer=name;stage.append(img);layerEls.push(img);
    });
    const nav=layerEls.at(-1);
    const live={};
    Object.entries(home.liveNumberSlots).forEach(([key,r])=>live[key]=box(stage,r.x,r.y,r.width,r.height,"live-slot"));
    Object.entries(home.hitRegions).forEach(([key,r])=>{
      const b=e("button","hit-target");b.type="button";b.dataset.action=key;b.setAttribute("aria-label",({addLives:"Add lives",addBones:"Add bones",toyBox:"Toy Box",play:"Play",settings:"Settings"})[key]||key);
      Object.assign(b.style,{left:r.x+"px",top:r.y+"px",width:r.width+"px",height:r.height+"px"});
      b.addEventListener("click",()=>onAction?.(key));
      if(key==="play"){
        const down=()=>layerEls[2].classList.add("pressed-play");
        const up=()=>layerEls[2].classList.remove("pressed-play");
        b.addEventListener("pointerdown",down);
        ["pointerup","pointercancel","pointerleave","blur"].forEach(ev=>b.addEventListener(ev,up));
      }
      stage.append(b);
    });
    function update(values){
      for(const [key,value] of Object.entries(values)){
        const r=home.liveNumberSlots[key];if(!r)throw Error("Unknown live slot: "+key);
        painted(live[key],String(value),r.width,r.height,{fillHeight:key==="bones"?.93:.98});
      }
    }
    function setSelectedTab(key){if(!tabs[key])throw Error("Unknown tab "+key);nav.src="assets/Navigation_States/Nav_"+tabs[key]+"_Selected.png";nav.dataset.selected=key;}
    return {update,setSelectedTab};
  }
  function fitStage(stage,container,width,height){
    const scale=Math.min(container.clientWidth/width,container.clientHeight/height);
    stage.style.width=width+"px";stage.style.height=height+"px";
    stage.style.transform="translate(-50%,-50%) scale("+scale+")";return scale;
  }
  window.BoboUI={painted,jewel,createHome,fitStage,sprite};
})();
