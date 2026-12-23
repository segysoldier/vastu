import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:"chrome",headless:true});
try{
 for(const [width,height] of [[375,812],[1536,674]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500});
  await page.goto('http://127.0.0.1:4176/visit/',{waitUntil:'networkidle'});
  await page.waitForSelector('[data-renderer="3d"]',{timeout:10000});
  const room=page.locator('.room').nth(2);
  if(width<500)await room.tap();else await room.click();
  await page.waitForTimeout(2700);
  const box=await page.locator('.diagram').boundingBox();
  await page.screenshot({path:'qa/selected-room-'+width+'.png'});
  console.log(width,box);
  assert(box.y>=0 && box.y+box.height<=height);
  await page.close();
 }
}finally{await browser.close()}
