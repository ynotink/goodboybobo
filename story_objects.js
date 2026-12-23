// Story objects + treat blocker for the redesigned campaign (loaded only with the gbb_newlevels test switch).
// Art comes from ChatGPT as a/story/<token>_<state>.webp and a/story/treat_blocker.webp.
// Until a picture exists, a plain "ART PENDING" label is shown so testing can go on; it is never shipped.
(function(){
'use strict';
const ART='a/story/',have={};
const css=document.createElement('style');
css.textContent='.pc.obj{display:flex;align-items:center;justify-content:center;z-index:2}.pc.obj img{width:100%;height:100%;object-fit:contain}'+
 '.artpend{box-sizing:border-box;width:92%;height:92%;border:2px dashed rgba(255,255,255,.9);border-radius:12px;background:rgba(30,40,60,.55);color:#fff;font:800 9px/1.15 system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2px;text-transform:uppercase;word-break:break-word}'+
 '.artpend b{font-size:10px}.artpend i{font-style:normal;opacity:.75;font-size:8px;margin-top:2px}.pc.obj.gone{transition:opacity .3s,transform .3s;opacity:0}';
document.head.appendChild(css);
function pic(src,label,sub){return `<img src="${src}" onerror="this.outerHTML='<div class=artpend><b>${label}</b><i>${sub}</i><i>art pending</i></div>'">`}
const nice=t=>t.replace(/_/g,' ');
function html(o){const st=o.states[o.stage];return pic(ART+o.tok+'_'+st+'.webp',nice(o.tok),nice(st))}
window.GBObj={
 draw(o){const el=document.createElement('div');el.className='pc obj';el.style.width=(o.w*CS)+'px';el.style.height=(o.h*CS)+'px';
  el.innerHTML=html(o);o.el=el;pcsEl.appendChild(el);const x=o.c*CS,y=o.r*CS;el.style.transform=`translate(${x}px,${y}px)`},
 stage(o){if(!o.el)return;o.el.innerHTML=html(o);if(!FAST){o.el.classList.remove('hit');void o.el.offsetWidth;o.el.classList.add('hit')}},
 remove(o){if(!o.el)return;const el=o.el;o.el=null;if(FAST){el.remove();return}el.classList.add('gone');setTimeout(()=>el.remove(),320)}
};
// treat blocker + goal icons for treats and story objects, layered over whichever skin is loaded
addEventListener('DOMContentLoaded',()=>{
 const dp=window.drawPiece;
 if(dp)window.drawPiece=drawPiece=function(p){if(p.blk&&p.blk.k=='treat'){p.el.className='pc blk';p.el.innerHTML=pic(ART+'treat_blocker.webp','treat','blocker');return}return dp(p)};
 const gi=window.goalImg;
 window.goalImg=goalImg=function(g){if(g.k=='treat')return'story/treat_blocker';if(g.k=='obj'){const L=(S&&S.lv.objs||[]).find(o=>o[0]==g.tok);return'story/'+g.tok+'_'+(L?L[6][0]:'ready')}return gi(g)};
});
})();
