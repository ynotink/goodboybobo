/* Good Boy Bobo — screen tester (for Antonio): open any moment screen straight from a level, no playing needed.
   Open it: tap the top-left corner of the gameplay screen 5 times quickly. A small "Screens" button appears;
   tap it for the list. Nothing here changes lives, bones or progress. */
(function(){
let taps=[],ui=null,list=null;
const css=document.createElement('style');css.textContent=`
#mt{position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:600;font:800 15px/1.2 system-ui,sans-serif}
#mt .tg{background:#173a1a;color:#fff;border:0;border-radius:999px;padding:12px 16px;box-shadow:0 4px 12px rgba(0,0,0,.35)}
#mt .ls{position:absolute;right:0;bottom:52px;display:none;flex-direction:column;gap:6px;background:rgba(255,255,255,.97);padding:10px;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.35);width:200px}
#mt.open .ls{display:flex}
#mt .ls button{background:#f3efe2;color:#173a1a;border:0;border-radius:12px;padding:11px 12px;text-align:left;font:inherit}
#mt .ls .x{background:#173a1a;color:#fff;text-align:center}`;
document.head.appendChild(css);
const reset=()=>{try{window.GM&&GM.close()}catch(e){}const w=document.getElementById('wfs');if(w&&w.classList.contains('on')){sessionStorage.setItem('gbb_mtest','1');location.reload();return false}
 try{S.over=false;S.busy=false}catch(e){}return true};
const go=f=>()=>{ui.classList.remove('open');const w=document.getElementById('wfs');if(w&&w.classList.contains('on')){sessionStorage.setItem('gbb_mtest','1');location.reload();return}try{S.over=false;S.busy=false}catch(e){}f()};   // straight from one screen to the next, like the game does
const T=[['Ready',()=>showIntro()],['Paused',()=>g2pause()],['So Close',()=>showFail()],['Out of Moves',()=>lose(1)],
 ['Win',()=>wfsTest(3,30)],['Out of Lives',()=>gpNoLives()],['Get a Booster',()=>gpBuy(1)],['Need Bones',()=>needBones(500,()=>{})]];
function build(){if(ui)return;window.GBB_MTEST=1;ui=document.createElement('div');ui.id='mt';
 ui.innerHTML='<div class="ls"></div><button class="tg">Screens</button>';list=ui.querySelector('.ls');
 T.forEach(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.onclick=e=>{e.stopPropagation();go(f)()};list.appendChild(b)});
 const x=document.createElement('button');x.className='x';x.textContent='Close tester';x.onclick=e=>{e.stopPropagation();reset();sessionStorage.removeItem('gbb_mtest');ui.remove();ui=null;window.GBB_MTEST=0};list.appendChild(x);
 ui.querySelector('.tg').onclick=e=>{e.stopPropagation();ui.classList.toggle('open')};document.body.appendChild(ui)}
addEventListener('pointerdown',e=>{if(e.clientX>70||e.clientY>110)return;const n=performance.now();taps=taps.filter(t=>n-t<2500);taps.push(n);if(taps.length>=5){taps=[];build();ui.classList.add('open')}},true);
if(sessionStorage.getItem('gbb_mtest')||/[?&]mtest=1/.test(location.search))addEventListener('load',()=>setTimeout(build,800));
})();
