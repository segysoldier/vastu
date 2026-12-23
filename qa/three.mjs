import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:980},reducedMotion:'reduce'});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
const el=s=>page.locator(s);
const capture=async n=>{
 await page.waitForTimeout(90);
 return el('.home-view').screenshot({path:'qa/'+n+'.png'});
};
try{
 await page.goto('http://127.0.0.1:4176/visit/',{waitUntil:'networkidle'});
 console.log('renderer',await el('.diagram').getAttribute('data-renderer'),errors);
 await page.waitForSelector('[data-renderer="3d"]',{timeout:9000});
 await capture('house');
 if(process.env.SAVE_EXAMPLES)await mkdir('public/examples',{recursive:true});
 await page.addStyleTag({content:'.spin,.north{visibility:hidden!important}'});
 for(let i=0;i<6;i++){
  await el('.room').nth(i).click();
  const after=await capture('after-'+i);
  await page.getByRole('button',{name:'Before',exact:true}).click();
  const before=await capture('before-'+i);
  await page.addStyleTag({content:'.spin,.north{visibility:visible!important}'});
  assert(!before.equals(after),'No movement in '+i);
  if(process.env.SAVE_EXAMPLES){
    await sharp(before).webp({quality:90}).toFile('public/examples/'+i+'-before.webp');
    await sharp(after).webp({quality:90}).toFile('public/examples/'+i+'-after.webp');
  }
  await page.getByRole('button',{name:'Rotate view right'}).click();
  const rotated=await capture('rotated-'+i);
  assert(!rotated.equals(before));
  await page.keyboard.press('Escape');
  assert.equal(await el('.room').count(),6);
  if(i!==5)await page.addStyleTag({content:'.spin,.north{visibility:hidden!important}'});
 }
 await page.emulateMedia({reducedMotion:'no-preference'});
 await el('.room').last().click();
 await page.waitForTimeout(2700);
 await el('.diagram').screenshot({path:'qa/study.png'});
 await page.getByRole('button',{name:'Replay'}).click({timeout:3500});
 await page.waitForTimeout(1150);
 const first=await capture('study-reset');
 await page.waitForTimeout(1550);
 const last=await capture('study-final');
 assert(!first.equals(last));
 console.log('Six rooms, camera rotation, before/after and replay passed');
 assert.deepEqual(errors,[]);
}finally{console.log(errors.slice(0,3));await browser.close()}
