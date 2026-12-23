import {chromium} from 'playwright-core';
import fs from 'node:fs';
const b=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await b.newPage({viewport:{width:1080,height:540}});
const src='const M={back:x=>x},ramp=()=>1;'+'\n'+fs.readFileSync('web/toon.js','utf8').replaceAll('export ','')+'\n'+fs.readFileSync('web/story.js','utf8').split('function art')[1].split('const places')[0].replace(/^/,'function art')+fs.readFileSync('work/cast-demo.js','utf8');
await page.evaluate(src=>Function(src.replaceAll('export ',''))(),src);
await page.screenshot({path:'work/cast.png'});
}finally{await b.close()}