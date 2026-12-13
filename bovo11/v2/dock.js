/* Shared bottom menu built from ChatGPT-painted pieces (bar, divider, 5 icons, 5 words).
   Frame units: 1320 x 408, same as the approved Navigation_Layout.json. */
(function(){
const ICON={shop:[448,377,176],toys:[445,359,172],home:[512,479,200],friends:[445,366,178],map:[366,449,214]};
const WORD={shop:[426,206],toys:[378,218],home:[466,182],friends:[565,182],map:[365,212]};
const HITS={
 shop:{shop:[0,340],toys:[340,245],home:[585,245],friends:[830,245],map:[1075,245]},
 toys:{shop:[0,245],toys:[245,340],home:[585,245],friends:[830,245],map:[1075,245]},
 home:{shop:[0,243],toys:[243,247],home:[490,340],friends:[830,247],map:[1077,243]},
 friends:{shop:[0,245],toys:[245,245],home:[490,245],friends:[735,340],map:[1075,245]},
 map:{shop:[0,245],toys:[245,245],home:[490,245],friends:[735,245],map:[980,340]},
 none:{shop:[0,264],toys:[264,264],home:[528,264],friends:[792,264],map:[1056,264]}};
window.GBBDock=function(sel,put,hit,base){base=base||'v2/dock/';const H=HITS[sel]||HITS.none;
 put(base+'bar.webp?v=1',0,75,1320,333,[-3,6,.4]);
 const ks=['shop','toys','home','friends','map'];
 ks.slice(1).forEach(k=>put(base+'div.webp?v=1',H[k][0]-5,75,10,333));
 ks.forEach(k=>{const [x,w]=H[k];const [iw,ih,th]=ICON[k];const s=k===sel?1.12:1;const h=th*s,ww=h*iw/ih,cx=x+w/2,cy=k===sel?148:228;
  put(base+'ic_'+k+'.webp?v=1',cx-ww/2,cy-h/2,ww,h,[3,4,.45]);
  if(k===sel){const [a,b]=WORD[k];const lh=72,lw=lh*a/b;put(base+'w_'+k+'.webp?v=1',cx-lw/2,300-lh/2,lw,lh,[2,2,.4])}
  hit&&hit(k,x,0,w,408)})};
})();
