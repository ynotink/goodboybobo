const {chromium}=require("playwright");
const fs=require("fs"), path=require("path"), assert=require("assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true, ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1200,height:1100},deviceScaleFactor:2});
 const results=[],errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("file://"+path.join(__dirname,"index.html"));
 await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
 const check=async(name,fn)=>{await fn();results.push({name,status:"pass"})};
 await check("All five Home art layers loaded",async()=>assert.equal(await page.locator("#stage .full-layer").count(),5));
 await check("All nine Home target buttons exist",async()=>assert.equal(await page.locator(".hit-target").count(),9));
 for(const size of ["393x852","430x932","375x667","320x568"]){
  await check("Uniform fit "+size,async()=>{await page.selectOption("#device",size);await page.waitForTimeout(60);
   const f=await page.locator("#phone").boundingBox(),s=await page.locator("#stage").boundingBox();
   assert(s.width<=f.width+1 && s.height<=f.height+1);
   assert(Math.abs(s.width/s.height-1414/3072)<.001);
  });
 }
 await page.selectOption("#device","393x852");
 for(const [life,bone] of [["0","0"],["1","330"],["5","1244"],["10","9999"],["10","10000"],["5","999999"],["5","1,000,000"]]){
  await check("Live glyph bounds "+life+" / "+bone,async()=>{
   await page.fill("#lives",life);await page.fill("#bones",bone);
   assert.deepEqual(await page.locator(".live-slot").evaluateAll(v=>v.map(e=>e.dataset.value)),[life,bone]);
   const within=await page.locator(".live-slot").evaluateAll(v=>v.every(parent=>{
    const r=parent.getBoundingClientRect();return [...parent.querySelectorAll(".painted-glyph")].every(g=>{const b=g.getBoundingClientRect();return b.left>=r.left-.5&&b.right<=r.right+.5&&b.top>=r.top-.5&&b.bottom<=r.bottom+.5;});
   }));assert(within);
  });
 }
 for(const price of ["$0.99","$1.99","$2.99","$19.99","$49.99","$999.99"]){
  await check("Painted price "+price,async()=>{
   await page.fill("#price",price);assert.equal(await page.locator("#components .jewel-button").first().getAttribute("aria-label"),price);
   assert.equal(await page.locator("#components .jewel-button").first().locator("[data-value]").getAttribute("data-value"),price);
  });
 }
 for(const key of ["shop","toyBox","home","friends","map"]){
  await check("Navigation hit target "+key,async()=>{
   await page.locator("[data-action='"+key+"']").click();
   assert.equal(await page.locator(".full-layer").last().getAttribute("data-selected"),key);
  });
 }
 for(const key of ["addLives","addBones","settings","play"]){
  await check("Action hit target "+key,async()=>{
   await page.locator("[data-action='"+key+"']").click();assert.match(await page.locator("#events").innerText(),new RegExp(key));
  });
 }
 await check("Reusable Send button fires preview action",async()=>{await page.getByRole("button",{name:"Send",exact:true}).click();assert.match(await page.locator("#events").innerText(),/send life/);});
 await check("Missing currency is reported instead of substituted",async()=>{await page.fill("#price","€1.99");assert.match(await page.locator("#events").innerText(),/Missing painted glyph/);});
 await page.click("#reset");await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
 await check("Reset restores approved Home values",async()=>assert.deepEqual(await page.locator(".live-slot").evaluateAll(v=>v.map(e=>e.dataset.value)),["5","1244"]));
 await check("No browser JavaScript errors",async()=>assert.deepEqual(errors,[]));
 fs.mkdirSync(path.join(__dirname,"qa"),{recursive:true});
 await page.locator("#phone").screenshot({path:path.join(__dirname,"qa/Home_Staged_Proof.png")});
 await page.locator("#components").screenshot({path:path.join(__dirname,"qa/Shared_Buttons_Proof.png")});
 fs.writeFileSync(path.join(__dirname,"qa/Validation_Report.json"),JSON.stringify({scope:"Chromium standalone visual and interaction harness, not live game/device or engine test",passed:results.length,failed:0,results},null,2)+"\n");
 console.log("PASS: "+results.length+" checks; no browser errors.");await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
