// Backup for painted numbers: any character that has no painted glyph art (e.g. an "M" or a currency sign)
// is drawn once in the Bobo bubble font with the same look (white fill + navy outline, or plain navy) and
// handed to the page's normal painted-number code, so a number can never show up blank.
(function(){
'use strict';
const FAM='BoboBubble',BASE=(document.currentScript&&document.currentScript.src)||location.href;
let ready=false;const cache={},SETS=new Set();
try{if(document.fonts&&document.fonts.check('100px '+FAM))ready=true}catch(e){}
if(!ready){try{const f=new FontFace(FAM,'url('+new URL('toy3/BoboBubble-Review2.woff',BASE).href+')');document.fonts.add(f);
 f.load().then(()=>{ready=true;for(const k in cache)delete cache[k];for(const st of SETS)for(const k in st)if(st[k]&&st[k].fb)delete st[k];try{dispatchEvent(new Event('gbfb-ready'))}catch(e){}}).catch(()=>{})}catch(e){}}
function make(c,fam){
 const navy=fam==='navy',fs=400,pad=navy?6:fs*.085,cv=document.createElement('canvas'),x=cv.getContext('2d');
 const font=fs+'px '+FAM+', "Arial Rounded MT Bold", Arial, sans-serif';x.font=font;
 const m=x.measureText(c),z=x.measureText('0'),zH=z.actualBoundingBoxAscent+z.actualBoundingBoxDescent;
 let L=m.actualBoundingBoxLeft||0,R=m.actualBoundingBoxRight||m.width,A=m.actualBoundingBoxAscent||0,D=Math.max(0,m.actualBoundingBoxDescent||0);
 if(!c.trim()){L=0;R=fs*.28;A=0;D=0}
 const W=Math.ceil(L+R+2*pad),top=Math.max(A,0),H=Math.ceil(top+D+2*pad);cv.width=Math.max(2,W);cv.height=Math.max(2,H);
 x.font=font;x.textBaseline='alphabetic';x.lineJoin='round';const bx=pad+L,by=pad+top;
 if(c.trim()){if(!navy){x.strokeStyle='#092957';x.lineWidth=pad*2;x.strokeText(c,bx,by)}x.fillStyle=navy?'#0b2a5b':'#fff';x.fillText(c,bx,by)}
 // rect ends at the baseline (painted digits sit on their bottom edge); a descender simply hangs below it
 const rh=Math.max(1,by+pad*(navy?0:.6)),h=rh/(zH+2*pad);
 return{url:cv.toDataURL('image/png')+'#',W:cv.width,H:cv.height,rect:[0,0,cv.width,Math.min(cv.height,Math.round(rh))],h};
}
function glyph(c,fam){const k=fam+'|'+c;if(!cache[k]){const g=make(c,fam);if(!ready)return g;cache[k]=g}return cache[k]}
// fill(set, chars, schema, fam): adds a backup glyph for each missing character, in the set's own format
function fill(set,chars,schema,fam){if(!set)return;SETS.add(set);for(const c of chars){if(set[c])continue;const g=glyph(c,fam||'white');
 set[c]=schema==='sri'?{s:g.url,r:g.rect,i:[g.W,g.H],h:g.h,fb:1}:{src:g.url,rect:g.rect,imageSize:[g.W,g.H],heightRatio:g.h,fb:1}}}
window.GBFB={fill,glyph};
})();
