import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({channel:"chrome",args:["--disable-webgl"]});
try{
 const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true});
 await page.goto("http://127.0.0.1:4176/visit/",{waitUntil:"networkidle"});
 await page.waitForSelector('[data-renderer="photo"]',{timeout:5000});
 for(let i=0;i<6;i++){
   await page.locator(".room").nth(i).tap();
   for(const state of ["Before","After"]){
     await page.getByRole("button",{name:state,exact:true}).tap();
     const still=page.locator(".still");
     await still.evaluate(img=>img.decode());
     assert.equal(await still.getAttribute("src"),"/examples/"+i+"-"+state.toLowerCase()+".webp");
   }
   await page.getByRole("button",{name:"All rooms"}).tap();
 }
 console.log('Fallback comparisons passed on all six rooms');
}finally{await browser.close()}
