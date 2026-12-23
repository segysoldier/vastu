import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:"chrome",headless:true});
const results=[];
async function test(width,variant){
 const height=width===375?812:width===768?1024:930;
 const page=await browser.newPage({viewport:{width,height}});
 page.setDefaultTimeout(3500);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await page.addInitScript(()=>{
  window.metrics={lcp:0,cls:0,interaction:0};
  new PerformanceObserver(l=>{for(const e of l.getEntries())window.metrics.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
  new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.metrics.cls+=e.value}).observe({type:'layout-shift',buffered:true});
  new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.interactionId)window.metrics.interaction=Math.max(window.metrics.interaction,e.duration)}).observe({type:'event',durationThreshold:16,buffered:true});
 });
 try{
 const url="http://127.0.0.1:4176/"+variant;
 await page.goto(url,{waitUntil:"networkidle"});
 await page.evaluate(()=>document.fonts.ready);
 const name=(variant.split('/')[0]||'founders')+'-'+width;
 await page.screenshot({path:"qa/"+name+".png"});
 const el=s=>page.locator(s);
 const click=async s=>el(s).click();
 const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow "+name);
 await fits();
 await page.evaluate(()=>{document.documentElement.style.scrollBehavior="auto"});
 for(const fraction of [.45,.66,.9]){
  await el("#plan").evaluate((e,f)=>scrollTo(0,scrollY+e.getBoundingClientRect().top+e.offsetHeight*f-Math.min(innerHeight*.55,e.offsetHeight*.45)),fraction);
  await page.waitForTimeout(180);
  const expected=fraction<.57?"Keep":fraction<.78?"Check":"Try";
  assert((await el(".steps [aria-pressed=true]").innerText()).includes(expected),"scroll step "+expected);
 }
 await page.evaluate(()=>{document.documentElement.style.scrollBehavior=""});
 if(width===375){await click(".menu");assert(await el("nav").isVisible());await page.keyboard.press("Escape");assert(!await el("nav").isVisible());await click(".menu");await click("nav a:first-child")}
 await page.emulateMedia({reducedMotion:"reduce"});
 assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto');
 await page.evaluate(()=>window.scrollTo(0,0));
 for(const link of await el('a[href^="#"]:not(.skip):visible').all()){
  const href=await link.getAttribute("href");
  await link.click();
  assert.equal(new URL(page.url()).hash,href);
 }
 for(let i=0;i<9;i++){
  const b=el("article button").nth(i);
  await b.click();
  assert.equal(await b.getAttribute("aria-expanded"),"true");
  assert.equal(await el(".detail p").count(),3);
  await fits();
  await click(".detail a");
  assert.equal(await el('[name=interest]').inputValue(),await b.getAttribute('aria-label'));
  await b.click();
  assert.equal(await b.getAttribute("aria-expanded"),"false");
 }
 for(let i=0;i<9;i++){
  const b=el('.topics button').nth(i);await b.click();
  await click(".prompt a");
  assert.equal(await el('[name=interest]').inputValue(),await b.innerText());
 }
 await el(".steps").evaluate(e=>e.scrollIntoView({block:'center'}));
 await page.waitForTimeout(120);
 for(let i of [0,1,2,0]){
  const b=el('.steps button').nth(i);await b.click();
  assert.equal(await b.getAttribute("aria-pressed"),"true");
 }
 const quote=await el("blockquote").innerText();
 await click('[aria-label="Next review"]');assert.notEqual(await el("blockquote").innerText(),quote);
 await click('[aria-label="Previous review"]');assert.equal(await el("blockquote").innerText(),quote);
 const links=await page.evaluate(()=>Array.from(document.links,l=>l.getAttribute("href")));
 for(const link of links){
  if(link.startsWith("#"))assert.equal(await el(link).count(),1);
  else assert(/^https:\/\/wa.me\/919643653294\?|^tel:\+919643653294$|^\/(visit\/|explore\/)?$|^https:\/\/www\.youtube\.com\/(watch\?v=[\w-]{11}|channel\/UCk7uViD9PjmpydBXKuBDyoQ)$/.test(link), link)
 }
 await el('form').evaluate(e=>e.reset());
 await click("form button");assert(await el('input:invalid').count()>0);
 await el('[name=name]').fill('Demo Visitor');await el('[name=phone]').fill('123');
 await el('[name=interest]').selectOption('Home');await el('[name=time]').selectOption('Morning');
 await click("form button");assert(await el('[name=phone]').evaluate(e=>!e.validity.valid));
 await el('[name=phone]').fill('0000000000');
 await click('form button');assert.match(await el('[role=status]').innerText(),/Nothing was sent/);
 await el('article button').first().focus();await page.keyboard.press('Enter');
 assert.equal(await el('.detail').count(),1);
 await fits();
 assert.deepEqual(errors,[]);
 results.push({name,metrics:await page.evaluate(()=>window.metrics),passed:true});
 console.log(name,"PASS");
 }catch(e){console.log(width,variant,e.message.slice(0,320),errors.slice(0,2));results.push({width,variant,passed:false,error:e.message,errors});process.exitCode=1}
 finally{await page.close()}
}
try{for(const variant of ["","visit/","explore/"])await Promise.all([1440,768,375].map(w=>test(w,variant)))}finally{await browser.close();await fs.writeFile("qa/results.json",JSON.stringify(results,null,2))}

