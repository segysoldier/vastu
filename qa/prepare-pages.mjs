import {cpSync, readFileSync, writeFileSync, mkdirSync, readdirSync} from "node:fs";
import {join} from "node:path";
const base="/vastu/preview";
const dest=".preview-build";
mkdirSync(dest,{recursive:true});
for (const file of ["app","public","tsconfig.json","package.json"]) cpSync(file,join(dest,file),{recursive:true});
writeFileSync(join(dest,"next.config.mjs"),'export default '+JSON.stringify({output:"export",basePath:base,trailingSlash:true,devIndicators:false}));
const app=join(dest,"app");
mkdirSync(join(app,"founders"),{recursive:true});
writeFileSync(join(app,"founders/page.tsx"), readFileSync("app/page.tsx","utf8").replace("./practice","../practice"));
cpSync("qa/chooser.tsx.template",join(app,"page.tsx"));
cpSync("qa/chooser.css",join(app,"chooser.css"));
for (const path of readdirSync(app,{recursive:true}).filter(p=>/\.(ts|tsx|css)$/.test(p))){
 const file=join(app,path);
 const code=readFileSync(file,'utf8')
  .replace(/(["'])\/(?=services\/|media\/|examples\/|[\w-]+\.webp)/g, '$1'+base+'/')
  .replace('http://localhost:4176','https://segysoldier.github.io')
  .replace('export const routes=[["/"','export const routes=[["'+base+'/founders/"')
  .replace('["/visit/"','["'+base+'/visit/"').replace('["/explore/"','["'+base+'/explore/"')
  .replace('<small>Local prototype · Compare versions</small>', '<a href="'+base+'/">All prototypes</a>')
  .replace('<nav className={open?', '<nav className={open?')
  .replace('id="navigation">{links','id="navigation"><a href="'+base+'/" style={{color:"var(--wine)",fontWeight:700}}>All versions</a>{links')
  .replace('gap:clamp(16px,2.5vw,44px)','gap:clamp(12px,1.65vw,30px)')
  .replace('.navbar nav{gap:12px}', '.navbar nav{gap:9px;font-size:12px}');
 writeFileSync(file,code);
}
