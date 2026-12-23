import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const base=resolve("out");
const types={".css":"text/css",".js":"text/javascript",".html":"text/html; charset=utf-8",".woff2":"font/woff2",".webp":"image/webp",".txt":"text/plain"};
createServer(async(req,res)=>{
 try {
  const path=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
  const file=resolve(base,"."+path+(path.endsWith("/")?"index.html":""));
  if(!file.startsWith(base+sep))throw Error();
  const body=await readFile(file);
  res.writeHead(200,{"Content-Type":types[extname(file)]||"application/octet-stream"});res.end(body)
 }catch{res.writeHead(404);res.end("Not found")}
}).listen(4176,"127.0.0.1",()=>console.log("http://localhost:4176"));
