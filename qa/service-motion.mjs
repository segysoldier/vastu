import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:"chrome",headless:true});
try {
 for(const width of [1440,768,375]){
  const page=await browser.newPage({viewport:{width,height:width===375?812:1024},hasTouch:width===375});
  page.setDefaultTimeout(4500);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4176/#services',{waitUntil:'networkidle'});
  await page.evaluate(()=>{document.documentElement.style.scrollBehavior="auto";document.querySelector("#services").scrollIntoView()});
  assert.equal(await page.locator(".dial, .zodiac").count(),0);
  const buttons=page.locator(".service-toggle");
  if(width>740){
   for(const i of [0,1,3,4,5,6,7,8,2]){
    await buttons.nth(i).hover();
    await page.waitForSelector('article:nth-of-type('+(i+1)+')[data-active=true]');
    assert.equal(await page.locator(".scenes [data-current=true]").getAttribute('src'),'/services/'+i+'.webp');
   }
   await page.waitForTimeout(1100);
   await page.screenshot({path:'qa/services-'+width+'.png'});
   await page.keyboard.press("Escape");
   assert.equal(await page.locator('article[data-active=true]').count(),0);
   await page.mouse.move(1,1);
   await page.keyboard.press("Tab");await buttons.first().focus();
   await page.waitForSelector('article:first-of-type[data-active=true]');
   await page.keyboard.press("Enter");await page.waitForSelector('.detail');
   await page.keyboard.press("Escape");assert.equal(await page.locator('.detail').count(),0);
  } else {
   await page.screenshot({path:'qa/services-375.png'});
   for(let i=0;i<9;i++){
    await buttons.nth(i).tap();assert.equal(await buttons.nth(i).getAttribute('aria-expanded'),'true');
    await buttons.nth(i).tap();
   }
  }
  const heroLink=page.locator('.hero-links a[href="#webinar"]');
  assert.match(await heroLink.innerText(),/Upcoming webinar/);
  assert(!/weekly/i.test(await page.locator('body').innerText()));
  await heroLink.click();
  assert.equal(new URL(page.url()).hash,'#webinar');
  const rooms=page.locator('.room');
  await page.locator('.diagram').evaluate(e=>e.scrollIntoView({block:'center'}));
  assert.equal(await rooms.count(),6);
  for(const i of [0,1,2,3,4,5]){
    const button=rooms.nth(i);
    assert.equal(await button.innerText(),"");
    if(width===375){
      const name=await button.getAttribute('aria-label');
      await button.tap();
      await page.waitForSelector('.room-example');
      assert((await page.locator('.room-example b').innerText()).startsWith(name));
      await page.getByRole('button',{name:'All rooms'}).tap();
      continue;
    }
    await button.hover();
    await page.waitForSelector('.room-tip');
    assert.equal(await page.locator('.room-tip b').innerText(),await button.getAttribute('aria-label'));
    await page.waitForTimeout(275);
    const tip=await page.locator('.room-tip').boundingBox();
    const home=await page.locator('.home-view').boundingBox();
    assert(tip.x>=home.x && tip.y>=home.y && tip.x+tip.width<=home.x+home.width && tip.y+tip.height<=home.y+home.height);
    if(i===3){
      await page.waitForTimeout(320);
      await page.locator('.diagram').screenshot({path:'qa/room-tip-'+width+'.png'});
    }
  }
  await page.keyboard.press("Escape");
  assert.equal(await page.locator('.room-tip').count(),0);
  await page.mouse.move(0,0);
  await page.locator('.tip-controls button').focus();
  await page.keyboard.press('Tab');
  await page.waitForSelector('.room-tip');
  assert.match(await page.locator('.room-tip b').innerText(),/Bedroom/);
  await page.keyboard.press('Escape');
  for(let i=0;i<6;i++){
    await page.locator('.tip-controls button').last().click();
    assert((await page.locator('.room-example b').innerText()).startsWith(['Bedroom','Bathroom','Pooja room','Kitchen','Living room','Study'][i]));
  }
  await page.locator('.tip-controls button').last().click();
  assert.equal(await page.locator('.room-tip').count(),0);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.locator('#plan').evaluate(e=>e.scrollIntoView());
  await page.waitForTimeout(200);
  for(const i of [0,1,2]){
    await page.locator(".steps button").nth(i).click();
    assert.equal(await page.locator('.home-view').getAttribute('data-step'),String(i));
    assert.equal(await page.locator('.diagram').getAttribute('data-renderer'),'3d');
  }
  await page.locator('.diagram').screenshot({path:'qa/home-'+width+'.png'});
  const webinar=page.locator('#webinar');
  await webinar.screenshot({path:'qa/webinar-'+width+'.png'});
  for(const btn of await webinar.locator('button').all()){
    await btn.click();
    assert.equal(await btn.getAttribute("aria-expanded"),"true");
  }
  await webinar.locator('a[href="#contact"]').click();
  assert.equal(await page.locator('[name=interest]').inputValue(),'Webinar');
  assert.deepEqual(errors,[]);
  console.log(width,'walkthrough, webinar, service previews, reduced motion PASS');
  await page.close();
 }
} finally{await browser.close()}
