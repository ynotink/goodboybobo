/* Good Boy Bobo - approved pop-ups (PREVIEW ONLY). Each pop-up is Antonio's approved ChatGPT pop-up, split into layers
   (masters: popups_design + the 6 layer folders). This file stacks the layers back on the 1122x1402 canvas, adds the live
   painted numbers, and wires the buttons to the same game actions the old preview pop-ups used. */
(function(){
const PP='bovo11/rd/pop/',M={"01_Ready":{"L":{"01_Panel":[17,368,1104,1401],"02_Title_Level":[211,431,674,598],"03_Rambo":[323,0,785,439],"04_Crate":[182,630,387,829],"05_Red_Ball":[446,632,657,833],"06_Blue_Rope":[706,629,928,831],"07_Moves_Pill":[312,934,801,1055],"08_Button_PLAY":[212,1052,905,1271],"09_Button_Back_to_Map":[296,1266,805,1397]},"slots":{"level":[672,428,242,178],"crate_goal":[230,830,112,104],"ball_goal":[472,828,158,108],"rope_goal":[742,830,160,106],"moves":[370,960,150,66]}},"02_Paused":{"L":{"01_Panel":[20,84,1101,1384],"02_Title_Paused":[213,145,906,342],"03_Button_RESUME":[120,380,995,649],"04_Button_RESTART":[206,656,909,827],"05_Button_QUIT_TO_MAP":[196,826,919,997],"06_Music_Row":[200,1008,911,1155],"07_Sound_Row":[200,1156,911,1303],"08_Music_OFF_Switch":[606,1034,863,1133],"08_Music_ON_Switch":[606,1034,863,1133],"09_Sound_OFF_Switch":[606,1180,863,1279],"09_Sound_ON_Switch":[606,1180,863,1279]},"slots":{}},"03_Level_Clear":{"L":{"01_Panel":[25,465,1093,1398],"02_Title_Level_Clear":[167,521,970,690],"03_Rambo":[217,1,827,505],"04_Empty_Star_Left":[195,713,418,925],"04_Star_Left":[194,713,418,925],"05_Empty_Star_Center":[422,677,696,935],"05_Star_Center":[422,677,696,935],"06_Empty_Star_Right":[703,714,930,926],"06_Star_Right":[703,714,930,926],"07_Bone_Icon":[217,945,401,1085],"08_Reward_Plus":[406,972,464,1054],"09_Reward_Bones_Label":[605,959,904,1064],"10_Button_CONTINUE":[170,1088,951,1317]},"slots":{"bone_reward":[458,950,154,122]}},"04_Out_of_Moves":{"L":{"01_Panel":[16,368,1105,1401],"02_Title_Out_of_Moves":[171,439,960,583],"03_Rambo":[310,1,780,442],"04_Goals_Left_Label":[390,603,732,671],"05_Crate":[212,674,393,845],"06_Red_Ball":[458,672,645,849],"07_Blue_Rope":[712,671,911,851],"08_Button_Extra_Moves":[166,950,949,1247],"09_Price_Bone_Icon":[405,1097,554,1199],"10_Button_Give_Up":[290,1248,821,1383],"11_Word_Moves":[480,986,817,1096]},"slots":{"crate_remaining":[252,848,106,100],"ball_remaining":[502,848,102,100],"rope_remaining":[762,848,102,100],"price":[552,1104,138,94],"extra":[305,988,165,108]}},"05_No_Lives":{"L":{"01_Panel":[15,353,1105,1393],"02_Title_No_Lives_Left":[169,419,964,577],"03_Rambo":[204,0,851,432],"04_Heart":[401,597,716,831],"05_Next_Life_In_Label":[350,819,771,898],"06_Button_Refill_Lives":[202,998,911,1263],"07_Price_Bone_Icon":[397,1126,536,1214],"08_Button_Back_to_Map":[292,1256,813,1387]},"slots":{"timer":[366,896,388,106],"price":[538,1130,166,84]}},"06_Get_Booster":{"L":{"01_Panel":[0,24,1122,1392],"02_Title_Get_a_Booster":[131,107,928,254],"03_Close_X":[922,54,1108,245],"04_Paw_Tap_Sticker":[284,284,837,829],"04_Sticker_0":[284,284,837,829],"04_Sticker_1":[284,284,837,829],"04_Sticker_2":[284,284,837,829],"04_Sticker_3":[284,284,837,829],"05_Get_Label":[169,832,377,943],"06_Paw_Taps_Label":[464,834,953,957],"06_Word_0":[464,834,953,957],"06_Word_1":[464,834,953,957],"06_Word_2":[464,834,816,957],"06_Word_3":[464,834,894,957],"07_Button_BUY":[140,958,975,1317],"08_Price_Bone_Icon":[350,1168,530,1264]},"slots":{"quantity_in_label":[370,830,94,114],"quantity_badge":[668,644,118,130],"price":[550,1166,225,98]}},"07_So_Close":{"L":{"01_Panel":[15,353,1105,1393],"02_Title_So_Close":[234,417,889,587],"03_Rambo_Sad":[310,1,780,442],"04_Heart":[401,597,716,831],"05_Minus_1_Life":[384,850,739,970],"06_Button_Try_Again":[200,1004,921,1220],"07_Button_Back_to_Map":[301,1255,821,1386]},"slots":{}},"08_Need_Bones":{"L":{"01_Panel":[17,368,1104,1401],"02_Title_Need_More_Bones":[116,425,1006,601],"03_Rambo":[323,0,785,439],"04_You_Have_Label":[163,665,563,770],"05_Need_Label":[163,835,413,940],"06_You_Have_Bone":[600,661,743,771],"07_Need_Bone":[600,831,743,941],"08_Button_Go_to_Shop":[206,1005,916,1230],"09_Button_Not_Now":[301,1254,821,1386]},"slots":{"you_have":[755,665,222,105],"need":[755,835,222,105]}}};
const W=372,K=W/1122,HT=1402*K;          // pop-up drawn 372 px wide in the 390 design space
const css=document.createElement('style');css.textContent=`
#g3pop{position:absolute;left:0;top:0;width:390px;height:100%;z-index:600;display:none}
#g3pop.on{display:block}
#g3pop .dim{position:absolute;inset:0;background:rgba(4,22,60,.55);opacity:0;transition:opacity .18s}
#g3pop.on .dim{opacity:1}
#g3pop .card{position:absolute;left:${(390-W)/2}px;width:${W}px;height:${HT}px;transform:scale(.82);opacity:0;transition:transform .26s cubic-bezier(.3,1.5,.5,1),opacity .15s}
#g3pop.on .card{transform:none;opacity:1}#g3pop.out .card{transform:scale(.9);opacity:0;transition:transform .12s,opacity .12s}
#g3pop .ly{position:absolute;display:block;pointer-events:none;-webkit-user-drag:none}
#g3pop .hit{position:absolute;pointer-events:auto;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#g3pop .ly.dn{transform:scale(.94)}#g3pop .ly{transition:transform .08s}
#g3pop .nm{position:absolute;display:flex;align-items:center;justify-content:center;pointer-events:none}
#g3pop .pn{display:inline-flex;align-items:flex-end;white-space:nowrap;transform-origin:50% 60%}
#g3pop .pn img{position:static;display:block;flex:none}
#g3pop .gi{position:absolute;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,20,60,.35))}`;
document.head.appendChild(css);
let root=null,card=null,busy=false,kind=null;
const app=()=>document.getElementById('app');
const tap=()=>{try{window.BA&&BA.play&&BA.play('tap',{gap:60})}catch(e){}};
function open(name,top){if(!root){root=document.createElement('div');root.id='g3pop';app().appendChild(root)}
 root.className='';root.innerHTML='<div class="dim"></div><div class="card"></div>';card=root.lastChild;kind=name;busy=false;
 card.style.top=((window.G2OFF||0)+(top!=null?top:(845-HT)/2))+'px';void root.offsetWidth;root.classList.add('on');
 const old=document.getElementById('v2pop');if(old){old.className='';old.innerHTML=''}
 try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}return card}
function close(){if(root){root.className='';root.innerHTML=''}kind=null;busy=false}
function shut(fn){if(busy)return;busy=true;tap();root.classList.add('out');setTimeout(()=>{close();fn&&fn()},130)}
const L=(name,f)=>{const b=M[name].L[f];if(!b)console.warn('missing layer',name,f);return [f,...b]};
function lay(name,f,hide){const l=L(name,f);const i=new Image();i.className='ly';i.src=PP+name+'/'+f+'.webp';i.alt='';
 Object.assign(i.style,{left:l[1]*K+'px',top:l[2]*K+'px',width:(l[3]-l[1])*K+'px',height:(l[4]-l[2])*K+'px',transformOrigin:'50% 50%'});if(hide)i.style.visibility='hidden';card.appendChild(i);return i}
function btn(name,f,label,fn){const i=lay(name,f),l=L(name,f);const h=document.createElement('div');h.className='hit';h.setAttribute('role','button');h.setAttribute('aria-label',label);
 Object.assign(h.style,{left:l[1]*K+'px',top:l[2]*K+'px',width:(l[3]-l[1])*K+'px',height:(l[4]-l[2])*K+'px'});
 h.addEventListener('pointerdown',()=>i.classList.add('dn'));['pointerup','pointerleave','pointercancel'].forEach(e=>h.addEventListener(e,()=>i.classList.remove('dn')));
 h.addEventListener('click',()=>{if(!busy)fn()});card.appendChild(h);return i}
// live painted number centred in a ChatGPT slot box [x,y,w,h] (canvas px); hScale = digit height as part of the box
function num(box,v,st,hScale,al){const d=document.createElement('div');d.className='nm';const [x,y,w,h]=box;
 Object.assign(d.style,{left:x*K+'px',top:y*K+'px',width:w*K+'px',height:h*K+'px',justifyContent:al==='l'?'flex-start':al==='r'?'flex-end':'center'});
 d.innerHTML=G3.pn(v,st,h*K*(hScale||.8),st==='navy'?-.03:.08);card.appendChild(d);
 requestAnimationFrame(()=>{const s=d.firstChild;if(!s)return;const ww=s.offsetWidth,lim=w*K*1.35;if(ww>lim)s.style.transform='scale('+(lim/ww)+')'});return d}
// the level's real goal pieces in the painted icon spots (1-3 goals)
function goals(name,icons,slots,list,key){const boxes=icons.map(f=>L(name,f));
 const n=list.length,pick=n===1?[1]:n===2?[0,2]:[0,1,2];
 list.forEach((g,i)=>{const b=boxes[pick[i]],cx=(b[1]+b[3])/2,cy=(b[2]+b[4])/2,sz=Math.max(b[3]-b[1],b[4]-b[2])*1.02;
  const im=new Image();im.className='gi';im.src='a/'+goalImg(g)+'.webp';im.alt='';Object.assign(im.style,{left:(cx-sz/2)*K+'px',top:(cy-sz/2)*K+'px',width:sz*K+'px',height:sz*K+'px'});card.appendChild(im);
  const v=g[key]!=null?g[key]:g.n;num(slots[pick[i]],v,'white',.82)})}
const goMap=()=>{S.over=true;window.BA&&BA.nav?BA.nav('map.html'):location.href='map.html'};
// ---------- READY ----------
const N1='01_Ready';
window.showIntro=function(){if(window.Eco&&Eco.hearts()<1&&!window.GBB_REVIEW_FREE)return gpNoLives();
 if(typeof S==='undefined'||!S||S.over)return;document.documentElement.classList.remove('gmwait');
 open(N1);['01_Panel','02_Title_Level','03_Rambo','07_Moves_Pill'].forEach(f=>lay(N1,f));const sl=M[N1].slots;
 num(sl.level,S.li+1,'white',.86,'l');
 goals(N1,['04_Crate','05_Red_Ball','06_Blue_Rope'],[sl.crate_goal,sl.ball_goal,sl.rope_goal],S.goals,'n');
 num(sl.moves,S.moves,'navy',.72);
 btn(N1,'08_Button_PLAY','Play',()=>shut(()=>{window.say&&say('You got this!');window.hintArm&&hintArm()}));
 btn(N1,'09_Button_Back_to_Map','Back to Map',()=>shut(goMap))};
// ---------- PAUSED ----------
const N2='02_Paused';
const STG=()=>{try{return Object.assign({music:70,sounds:80},JSON.parse(localStorage.getItem('gbb_settings')||'{}'))}catch(e){return{music:70,sounds:80}}};
window.g2pause=function(){if(typeof S==='undefined'||!S||S.over)return;const st=STG();open(N2);
 ['01_Panel','02_Title_Paused','06_Music_Row','07_Sound_Row'].forEach(f=>lay(N2,f));
 [['music','08_Music_ON_Switch','08_Music_OFF_Switch'],['sounds','09_Sound_ON_Switch','09_Sound_OFF_Switch']].forEach(([key,fon,foff])=>{const off=lay(N2,foff);const sw=btn(N2,fon,key==='music'?'Music':'Sound',()=>{
   const v=!(st[key]>0);if(!v){st['_'+key]=st[key];st[key]=0}else st[key]=st['_'+key]||(key=='music'?70:80);try{localStorage.setItem('gbb_settings',JSON.stringify(st))}catch(_){}window.BA&&BA.apply&&BA.apply();paint();tap()});
  const paint=()=>{const on=st[key]>0;sw.style.visibility=on?'visible':'hidden';off.style.visibility=on?'hidden':'visible'};paint()});
 btn(N2,'03_Button_RESUME','Resume',()=>shut());
 btn(N2,'04_Button_RESTART','Restart, uses one life',()=>shut(()=>{window.Eco&&Eco.loseHeart();if(window.Eco&&Eco.hearts()<1)return gpNoLives();startLevel(S.li)}));
 btn(N2,'05_Button_QUIT_TO_MAP','Quit to map, uses one life',()=>shut(()=>{window.Eco&&Eco.loseHeart();goMap()}))};
// ---------- OUT OF MOVES ----------
const N4='04_Out_of_Moves';
window.lose=function(again){S.over=true;if(!again)window.fx&&window.fx('lose');try{G3.setMood('sad')}catch(e){}
 const PM=window.Eco?Eco.movesPrice(S.buys||0):90,MV=window.Eco&&Eco.movesGive?Eco.movesGive(S.buys||0):5;open(N4);const sl=M[N4].slots;
 ['01_Panel','02_Title_Out_of_Moves','03_Rambo','04_Goals_Left_Label'].forEach(f=>lay(N4,f));
 goals(N4,['05_Crate','06_Red_Ball','07_Blue_Rope'],[sl.crate_remaining,sl.ball_remaining,sl.rope_remaining],S.goals.filter(x=>x.left>0),'left');
 btn(N4,'08_Button_Extra_Moves','Get '+MV+' more moves for '+PM+' bones',()=>{if(window.Eco&&!Eco.spend(PM)){shut(()=>needBones(PM,()=>lose(1)));return}shut(()=>{S.buys=(S.buys||0)+1;moreMoves(MV)})});
 lay(N4,'11_Word_Moves');num(sl.extra,'+'+MV,'white',.78,'r');
 lay(N4,'09_Price_Bone_Icon');num(sl.price,PM,'white',.8,'l');
 btn(N4,'10_Button_Give_Up','Give up, costs one life',()=>shut(()=>{window.Eco&&Eco.loseHeart();showFail()}))};
// ---------- NO LIVES ----------
const N5='05_No_Lives';let lvT=0;
window.gpNoLives=function(){if(typeof S!=='undefined'&&S)S.over=true;const PL=window.Eco?Eco.PRICE.lives:300;open(N5);const sl=M[N5].slots;
 ['01_Panel','02_Title_No_Lives_Left','03_Rambo','04_Heart','05_Next_Life_In_Label'].forEach(f=>lay(N5,f));
 const tbox=document.createElement('div');card.appendChild(tbox);let last='';
 const tick=()=>{if(kind!==N5||!window.Eco)return;if(Eco.hearts()>0&&!window.GBB_MTEST){close();if(S)S.over=false;showIntro();return}
  const t=Eco.fmt(Eco.nextIn());if(t!==last){last=t;const c=card;tbox.innerHTML='';const keep=card;card=tbox;num(sl.timer,t,'yellow',.86);card=keep}clearTimeout(lvT);lvT=setTimeout(tick,1000)};tick();if(kind!==N5)return;
 btn(N5,'06_Button_Refill_Lives','Refill lives for '+PL+' bones',()=>{if(!Eco.spend(PL)){shut(()=>needBones(PL,()=>gpNoLives()));return}shut(()=>{Eco.refillHearts();if(S)S.over=false;showIntro()})});
 lay(N5,'07_Price_Bone_Icon');num(sl.price,PL,'white',.82,'l');
 btn(N5,'08_Button_Back_to_Map','Back to Map',()=>shut(goMap))};
// ---------- GET A BOOSTER (approved art is the Paw Tap card) ----------
const N6='06_Get_Booster';
window.gpBuy=function(bk){const P=window.Eco?Eco.PRICE.boost[bk]:50,Q=3;/* approved design: one purchase = 3 boosters */open(N6);const sl=M[N6].slots;
 ['01_Panel','02_Title_Get_a_Booster','04_Sticker_'+bk,'05_Get_Label','06_Word_'+bk].forEach(f=>lay(N6,f));
 num(sl.booster_badge||sl.quantity_badge,Q,'white',.72);num(sl.quantity_in_label,Q,'white',.8);
 btn(N6,'03_Close_X','Close',()=>shut());
 btn(N6,'07_Button_BUY','Buy for '+P+' bones',()=>{if(!Eco.spend(P)){shut(()=>needBones(P,()=>gpBuy(bk)));return}
  shut(()=>{if(typeof SAVE!=='undefined'&&SAVE.boost){SAVE.boost[bk]=(SAVE.boost[bk]||0)+Q;typeof save==='function'&&save()}else Eco.addBoost(bk,Q);window.drawBoosters&&drawBoosters()})});
 lay(N6,'08_Price_Bone_Icon');num(sl.price,P,'white',.95,'l')};
// ---------- LEVEL CLEAR (runs after the bonus animation; replaces the old results card) ----------
const N3='03_Level_Clear';const _res=window.g2results;
window.g2results=async function(stars,bones){const r=_res?await _res.apply(this,arguments):null;
 open(N3);const sl=M[N3].slots;['01_Panel','02_Title_Level_Clear','03_Rambo'].forEach(f=>lay(N3,f));
 ['Star_Left','Star_Center','Star_Right'].forEach((f,i)=>{const s=lay(N3,'0'+(4+i)+'_'+(i<stars?'':'Empty_')+f);s.style.transform='scale(0)';s.style.transition='transform 420ms cubic-bezier(.3,1.6,.5,1)';
  setTimeout(()=>{s.style.transform='none';if(i<stars){try{BA.play('starland'+i)}catch(e){}}},450+i*300)});
 ['07_Bone_Icon','08_Reward_Plus','09_Reward_Bones_Label'].forEach(f=>lay(N3,f));
 const nb=document.createElement('div');card.appendChild(nb);const put=n=>{const keep=card;card=nb;nb.innerHTML='';num(sl.bone_reward,n,'white',.8);card=keep};put(0);
 setTimeout(()=>{try{BA.play('buy')}catch(e){}let n=0;const st=Math.max(1,Math.round(bones/14));const iv=setInterval(()=>{n=Math.min(bones,n+st);put(n);if(n>=bones)clearInterval(iv)},45)},900);
 btn(N3,'10_Button_CONTINUE','Continue',()=>shut(()=>window.BA&&BA.nav?BA.nav('map.html'):location.href='map.html'));return r};
// ---------- SO CLOSE (after Give Up) ----------
const N7='07_So_Close';
window.showFail=function(){if(typeof S!=='undefined'&&S)S.over=true;open(N7);
 ['01_Panel','02_Title_So_Close','03_Rambo_Sad','04_Heart','05_Minus_1_Life'].forEach(f=>lay(N7,f));
 btn(N7,'06_Button_Try_Again','Try again',()=>shut(()=>{if(window.Eco&&Eco.hearts()<1)return gpNoLives();startLevel(S.li)}));
 btn(N7,'07_Button_Back_to_Map','Back to Map',()=>shut(goMap))};
// ---------- NEED MORE BONES ----------
const N8='08_Need_Bones';
window.needBones=function(need,back){const have=window.Eco?Eco.bones():0;open(N8);const sl=M[N8].slots;
 ['01_Panel','02_Title_Need_More_Bones','03_Rambo','04_You_Have_Label','05_Need_Label','06_You_Have_Bone','07_Need_Bone'].forEach(f=>lay(N8,f));
 const fmt=n=>Number(n).toLocaleString('en-US');num(sl.you_have,fmt(have),'white',.8,'l');num(sl.need,fmt(need),'white',.8,'l');
 btn(N8,'08_Button_Go_to_Shop','Go to shop',()=>shut(()=>BA.nav('bovo11/shop.html')));
 btn(N8,'09_Button_Not_Now','Not now',()=>shut(()=>back&&back()))};
})();