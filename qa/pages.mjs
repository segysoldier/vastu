import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {join} from 'node:path';
const live=process.argv.includes('--live');
const root='https://segysoldier.github.io/vastu/preview/';
const browser=await chromium.launch({channel:"chrome",headless:true});
try{
 const page=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 page.setDefaultTimeout(12000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
 if(!live)await page.route('**/*',route=>{
  const url=route.request().url().split('?')[0];
  if(!url.startsWith(root)){errors.push(url);return route.abort()}
  const file=url.slice(root.length)+(url.endsWith('/')?'index.html':'');
  return route.fulfill({path:join('.preview-build/out',file)});
 });
 const response=await page.goto(root,{waitUntil:'networkidle',timeout:45000});
 assert.equal(response.status(),200);
 await page.screenshot({path:'qa/compare-phone.png'});
 assert.equal(await page.locator('.compare a').count(),3);
 for(const slug of ['founders','visit','explore']){
  await page.locator('.compare a[href$="/'+slug+'/"]').tap();
  await page.waitForURL(root+slug+'/');
  await page.waitForLoadState('networkidle');
  assert.equal(await page.locator('main.'+slug).count(),1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert(await page.locator('.brand img').evaluate(el=>el.naturalWidth>0));
  if(slug==='visit'){
    await page.locator('.room').first().tap();
    await page.waitForSelector('.room-example');
    await page.getByRole('button',{name:'All rooms'}).tap();
  }else{
   await page.locator(slug==='founders'?'.quick-topics button':'.topics button').nth(1).tap();
   assert.equal(await page.locator('select[name=interest]').inputValue(),'Business');
  }
  await page.locator('.menu').tap();
  await page.locator('nav a').first().tap();
  await page.waitForURL(root);
  console.log(slug,'PASS');
 }
 assert.deepEqual(errors,[]);
 console.log(live?'Public':'Staged','mobile preview passed');
}finally{await browser.close()}
