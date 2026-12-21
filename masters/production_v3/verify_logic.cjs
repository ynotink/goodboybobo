const fs=require("fs"),path=require("path"),vm=require("vm"),assert=require("assert/strict");
const root=__dirname,manifest=JSON.parse(fs.readFileSync(path.join(root,"UI_Manifest.json")));
class Element{
 constructor(tag){this.tagName=tag;this.style={};this.dataset={};this.children=[];this.attrs={};this.handlers={};this.classList={add:()=>{},remove:()=>{}}}
 append(...c){this.children.push(...c)} replaceChildren(...c){this.children=[...c]}
 setAttribute(k,v){this.attrs[k]=String(v)} addEventListener(k,f){this.handlers[k]=f}
}
const context={window:{BOBO_MANIFEST:manifest},document:{createElement:t=>new Element(t)},console};
vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,"bobo-ui.js"),'utf8'),context);
const UI=context.window.BoboUI,passed=[];
function check(name,f){f();passed.push(name)}
const num=x=>parseFloat(x);
for(const family of Object.values(manifest.glyphs))for(const glyph of Object.values(family)){
 check("Glyph file and crop "+glyph.src+" "+glyph.rect.join(","),()=>{
  assert(fs.existsSync(path.join(root,glyph.src)));const [x,y,w,h]=glyph.rect,[iw,ih]=glyph.imageSize;
  assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=iw&&y+h<=ih);
 });
}
const h=manifest.home;
for(const [key,slot] of Object.entries(h.liveNumberSlots)){
 for(const val of ["0","5","10","1244","9999","10000","999999","1,000,000"]){
  check(key+" "+val,()=>{
   const container=new Element("div"),r=UI.painted(container,val,slot.width,slot.height);
   assert(r.width<=slot.width+.001&&r.height<=slot.height+.001);
   assert(container.dataset.value===val);assert(container.children.length===val.length);
   for(const g of container.children)assert(num(g.style.left)>=-.001&&num(g.style.top)>=-.001&&num(g.style.left)+num(g.style.width)<=slot.width+.001&&num(g.style.top)+num(g.style.height)<=slot.height+.001);
  });
 }
}
for(const val of ["$0.99","$1.99","$2.99","$19.99","$49.99","$999.99"]){
 check("Price "+val,()=>{const c=new Element("div"),r=UI.painted(c,val,573*.76,147*.8);assert(r.width<=573*.76+.001&&r.height<=147*.8+.001);assert(c.children.length===val.length)});
}
check("Missing currency glyph fails explicitly",()=>assert.throws(()=>UI.painted(new Element("div"),"€1.99",200,50),/Missing painted glyph/));
for(const [w,h] of [[393,852],[430,932],[375,667],[320,568]]){
 check("Uniform logical fit "+w+"x"+h,()=>{const stage=new Element("div"),s=UI.fitStage(stage,{clientWidth:w,clientHeight:h},1414,3072);assert(1414*s<=w+.001&&3072*s<=h+.001);});
}
let action=null;const stage=new Element("div"),home=UI.createHome(stage,key=>action=key);
check("Home stack contains five layers, two live slots, nine hit targets",()=>{assert(stage.children.length===16)});
home.update({lives:"5",bones:"1244"});
for(const [key,val] of Object.entries(manifest.tabs)){check("Tab state "+key,()=>{home.setSelectedTab(key);assert(stage.children[4].src.endsWith("Nav_"+val+"_Selected.png"));assert(fs.existsSync(path.join(root,stage.children[4].src)))})}
for(const b of stage.children.filter(x=>x.dataset.action)){
 check("Action callback "+b.dataset.action,()=>{b.handlers.click();assert(action===b.dataset.action)})
}
check("Send component",()=>{const p=new Element("div"),b=UI.jewel(p,0,0,224,94,{label:"Send",onClick:()=>action="send"});assert(b.children.length===2);b.handlers.click();assert(action==="send")});
check("Price component",()=>{const p=new Element("div"),b=UI.jewel(p,0,0,573,147,{price:"$1.99"});assert(b.children.length===2)});
fs.mkdirSync(path.join(root,"qa"),{recursive:true});
fs.writeFileSync(path.join(root,"qa/Logic_Validation_Report.json"),JSON.stringify({scope:"Node read-only geometry/asset reference and callback checks using a minimal DOM test object. Not real browser rendering or device execution.",passed:passed.length,failed:0,checks:passed,browser:"NOT RUN — workspace Chromium binary unavailable. Run verify_preview.cjs in Claude development environment."},null,2)+"\n");
console.log("Passed "+passed.length+" logic checks");
