import {chromium} from "playwright";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const {photos,videos,channel}=JSON.parse(await readFile("app/media.json","utf8"));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 for(const width of [375,768,1440]){
 const page=await browser.newPage({viewport:{width,height:width===375?812:960},hasTouch:width===375,reducedMotion:width===768?'reduce':'no-preference'});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
 page.on("request",r=>{if(r.url().startsWith("https:"))errors.push(r.url())});
 page.setDefaultTimeout(5000);
 await page.goto('http://127.0.0.1:4176/',{waitUntil:"networkidle"});
 const el=s=>page.locator(s);
 const tap=async node=>width===375?node.tap():node.click();
 await page.evaluate(()=>{document.documentElement.style.scrollBehavior="auto"});
 for(const topic of ['Home','Family','Business']){
  await tap(el('.quick-topics button').getByText(topic,{exact:true}));
  assert.match(await el('.hero .outline').getAttribute('href'),new RegExp(topic));
  assert.equal(await el('.topics [aria-pressed=true]').innerText(),topic);
 }
 await page.waitForTimeout(300);
 await page.screenshot({path:'qa/personal-'+width+'.png'});
 await tap(el('.hero .btn').first());
 assert.equal(await el('select[name=interest]').inputValue(),'Business');
 assert.match(await el('#contact p').first().innerText(),/counter/);
 assert.match(await el('#contact a').first().getAttribute("href"),/Business/);
 await el('select[name=interest]').selectOption('Education');
 assert.match(await el('#contact p').first().innerText(),/desk/);
 await page.screenshot({path:'qa/call-'+width+'.png'});
 await el('[name=name]').fill('Test Guest');
 await el('[name=phone]').fill('0000000000');
 await el('[name=time]').selectOption('Evening');
 await tap(el('form button'));
 const draft=new URL(await el('.draft-link').getAttribute('href')).searchParams.get('text');
 assert.match(draft,/Education.*evening/);
 assert.doesNotMatch(draft,/Test Guest|0000000000/);
 await el('[name=time]').selectOption('Morning');
 assert.equal(await el('.draft-link').count(),0);
 await el('#media').evaluate(e=>e.scrollIntoView());
 await page.waitForFunction(()=>[...document.querySelectorAll('#media .media-columns img')].every(img=>img.naturalWidth>0));
 await el('#media').screenshot({path:'qa/media-'+width+'.png'});
 for(let i=0;i<4;i++){
  await tap(el(".album-grid button").nth(i));
  assert.equal(await el('.album-modal img').getAttribute('src'),'/media/'+photos[i].id+'.webp');
  await page.keyboard.press('Escape');
 }
 await tap(el('#media .under').first());
 for(const {id} of photos){
  await page.waitForFunction(id=>{const img=document.querySelector('.album-modal img');return img.src.endsWith('/'+id+'.webp')&&img.complete&&img.naturalWidth>0},id);
  await tap(el('[aria-label="Next photo"]'));
 }
 await page.keyboard.press('ArrowLeft');
 assert.equal(await el('.album-modal img').getAttribute('src'),'/media/'+photos.at(-1).id+'.webp');
 await page.keyboard.press('ArrowRight');await tap(el('[aria-label="Previous photo"]'));await tap(el('[aria-label="Close photos"]'));
 assert.equal(await el('.media-more a').getAttribute('href'),channel);
 await tap(el('.media-more button'));
 const urls=await el('.video-modal a').evaluateAll(links=>links.map(a=>a.href));
 assert.deepEqual(urls,videos.map(v=>'https://www.youtube.com/watch?v='+v.id));
 for(const item of await el('.media-filters button').all()){
  await tap(item);
  const group=await item.innerText();
  assert.equal(await el('.video-modal .recording').count(),videos.filter(v=>group==='All'||v.group===group).length);
  assert(await el('.video-modal').evaluate(d=>d.scrollWidth<=d.clientWidth));
 }
 await tap(el('[aria-label="Close videos"]'));
 assert.equal(await el("dialog[open]").count(),0);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
 console.log(width,"PASS gallery, video links, topics, callback and privacy");
 await page.close();
 }
}finally{await browser.close()}
