// Build a self-contained kit example. The generated project never imports the benchmark.
import {assemble} from './rc4_fixture.mjs'
import {base,files} from './fixture.mjs'
import fs from 'node:fs'
import path from 'node:path'
assemble()
const dest=path.resolve(base,'../../Stickman Skill/kit/v2/scene')
fs.mkdirSync(dest,{recursive:true})
for(const file of ['story.js','main.js','config.js','benchmark.js','presets.js']){
 let src=files['/'+file]
 if(file==='main.js')src+="\nimport {options} from './engine-v2/profiles/options.mjs'; import {quality} from './quality.js';Object.assign(opt,options(9,{quality,cameraV2:true}));"
 fs.writeFileSync(path.join(dest,file),src.replace(/^[ \t]+$/gm,""))
}
