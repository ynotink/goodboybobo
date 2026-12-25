// Cleanup pass (Pass 13) checks
const fs=require('fs');const c=require('/home/claude/v5work/simv5.js');const E=c.__E;
const idx=n=>E.LEVELS.findIndex(l=>l.n===n);const L=n=>E.LEVELS[idx(n)];const load=n=>{E.S=E.newState(idx(n));E.buildBoard();E.initialFill();return E.S};
const out=[];const ok=(name,cond,info='')=>out.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
const pre=(()=>{const s=fs.readFileSync('/tmp/campaign_v5_pre13.js','utf8');const i=s.indexOf('levels:')+7;let d=0,j=i;for(;j<s.length;j++){if(s[j]==='[')d++;else if(s[j]===']'){d--;if(!d)break}}return JSON.parse(s.slice(i,j+1))})();
const has=(l,k,r,c)=>(k==='ice'?l.ice:l.floor).some(x=>x[0]===r&&x[1]===c);
const mv={25:22,226:26,285:33,441:36,454:35,484:36};ok('Moves: '+JSON.stringify(mv),Object.entries(mv).every(([n,m])=>L(+n).moves===m));
{const l=L(25);ok('L25 mud [6,0] HP1; [6,2] [7,1] [6,1] removed, toys kept; gate and goals unchanged',l.floor.find(x=>x[0]===6&&x[1]===0)[2]===1&&![[6,2],[7,1],[6,1]].some(([r,c])=>has(l,'mud',r,c))&&[[6,2],[7,1],[6,1]].every(([r,c])=>/\d/.test(l.grid[r][c]))&&JSON.stringify(l.goals)===JSON.stringify(pre[24].goals)&&JSON.stringify(l.regions)===JSON.stringify(pre[24].regions))}
{const l=L(226);ok('L226 ice [0,0] [2,0] removed, ice goal 5 = overlays; [3,0] worn; 12 cushions',!has(l,'ice',0,0)&&!has(l,'ice',2,0)&&l.goals.find(g=>g.k==='ice').n===5&&l.ice.length===5&&l.rows[3][0]==='v'&&l.rows.join('').replace(/[^Uuv]/g,'').length===12)}
{const l=L(285);ok('L285 mud [6,5] [6,7] removed, mud goal 9 = overlays; objects and portals unchanged',!has(l,'mud',6,5)&&!has(l,'mud',6,7)&&l.goals.find(g=>g.k==='mud').n===9&&l.floor.length===9&&JSON.stringify(l.portals)===JSON.stringify(pre[284].portals)&&JSON.stringify(l.objs)===JSON.stringify(pre[284].objs))}
{const l=L(441);ok('L441 ice [6,7] [4,7] removed, ice goal 16 = overlays',!has(l,'ice',6,7)&&!has(l,'ice',4,7)&&l.goals.find(g=>g.k==='ice').n===16&&l.ice.length===16)}
{const l=L(454);ok('L454 mud [6,7] removed, mud goal 8 = overlays; portal and objects unchanged',!has(l,'mud',6,7)&&l.goals.find(g=>g.k==='mud').n===8&&l.floor.length===8&&JSON.stringify(l.portals)===JSON.stringify(pre[453].portals)&&JSON.stringify(l.objs)===JSON.stringify(pre[453].objs))}
{const l=L(484);ok('L484 ice [6,7] [5,7] [1,7] [2,7] removed, ice goal 15 = overlays; toy chest and 9 rosettes kept',[[6,7],[5,7],[1,7],[2,7]].every(([r,c])=>!has(l,'ice',r,c))&&l.goals.find(g=>g.k==='ice').n===15&&l.ice.length===15&&l.objs.filter(o=>o[0]==='paw_rosette').length===9&&l.objs.some(o=>o[0]==='toy_chest'))}
{const b=[];for(const n of [25,226,285,441,454,484]){load(n);if(E.findGroups().length||!E.findMove())b.push(n)}ok('6 adjusted levels: zero starting matches and a legal opening move',!b.length,b.join(','))}
{let d=0;for(let n=1;n<=500;n++)if(n!==25&&n!==226&&n!==285&&n!==441&&n!==454&&n!==484&&JSON.stringify(L(n))!==JSON.stringify(pre[n-1]))d++;ok('All other 494 levels byte-identical to before the cleanup',d===0,d+' changed')}
console.log(out.join('\n'));console.log(out.filter(x=>x.startsWith('PASS')).length+'/'+out.length+' pass');
