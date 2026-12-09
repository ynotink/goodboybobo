/* Good Boy Bobo — instant button buzz (Dec 8 2026, Antonio: "quick to the touch, not lagging").
   One shared handler: the moment a finger lands on any button, the phone taps right away.
   Uses the app's own haptic engine (same one as the board) when it's there; plain vibrate elsewhere. */
(function(){
if(window.__gbbTapHap)return;window.__gbbTapHap=1;
const BTN='.k-pr,.k-btn,.tap,.imgbtn,.bimg,.bt,.it,.buy,.restore,.cl-btn,.qb,.btn,.lvb,.pc .buy,button,[role=button],a[href]';
const on=()=>{try{return JSON.parse(localStorage.getItem('gbb_settings')||'{}').vib!==0}catch(e){return true}};
let last=0;
function tap(){const now=performance.now();if(now-last<60)return;last=now;if(!on())return;
 try{if(window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.haptic2){webkit.messageHandlers.haptic2.postMessage({t:'impact',style:'medium'});return}}catch(e){}
 try{navigator.vibrate&&navigator.vibrate(16)}catch(e){}}
function isBtn(t){if(!t||!t.closest)return false;if(t.closest('.off,[disabled]'))return false;if(t.closest(BTN))return true;
 for(let e=t,i=0;e&&e!==document.body&&i<4;e=e.parentElement,i++){if(e.onclick||getComputedStyle(e).cursor==='pointer')return true}return false}
document.addEventListener('pointerdown',e=>{if(e.isPrimary!==false&&isBtn(e.target))tap()},{capture:true,passive:true});
window.gbbTapHap=tap;
})();
