// Preview only. No range argument, video mode, production writes or network server.
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright-core'

import {base,root,config,shots,frames,fixture,hashes,sha,gpuArgs,openFixture} from './fixture.mjs'
const version=process.argv[2]||'v1.1'
if(!/^[a-z0-9][a-z0-9.-]*$/i.test(version)||process.argv.length>3) throw Error('Expected a version label only')
const dest=path.join(base,version==='v1.1'?'baseline':'versions',version)
if(fs.existsSync(dest)) throw Error('Output exists. Supply an unused version label.')
fixture('tools/run_benchmark.mjs')
fixture('tools/make_sheet.py')
const channel=fs.existsSync(chromium.executablePath())?undefined:'chrome'
const browser=await chromium.launch({channel,args:gpuArgs})
try{
  const {page,errors}=await openFixture(browser)
  const env=await page.evaluate(()=>{
    const gl=probe.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
    return {three:probe.revision,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown'}
  })
  console.log(env)
  if(env.three!==config.three) throw Error('Unexpected Three.js version')
  fs.mkdirSync(path.join(dest,'stills'),{recursive:true})
  fs.mkdirSync(path.join(dest,'out'))
  function save(name,data){
    const bytes=Buffer.from(data.split(',')[1],'base64')
    fs.writeFileSync(path.join(dest,'stills',name),bytes,{flag:'wx'})
  }
  const ref=await page.evaluate(async()=>{
    const {paintActor}=await import('./story.js'),T=await import('./toon.js')
    const {config}=await import('./config.js')
    const result=[]
    for(let id=0;id<3;id++){
      const poses=[{}, {expr:'grin'}, {expr:'stern'}, {expr:'shock'}, {expr:'nervous'}, {blink:1},
        {step:.25},{profile:id===0,phase:.12,step:.2,tilt:9,R:'hip'},{R:'reach'},{L:'belly',R:'belly'}]
      for(const [index,o] of poses.entries()){
        const c=document.createElement('canvas');c.width=1200;c.height=2000
        const g=c.getContext('2d');g.scale(2,2)
        const p=new T.Pen(g)
        paintActor(p,T,id,{seed:config.cast[id].seed,...o})
        if(index===9){
          p.rot=null
          p.poly([[212,477],[388,477],[388,605],[212,605]],'#ac7646',10)
          for(const x of [228,372])p.stroke([[x,482],[x,600]],14,'#64412c')
        }
        result.push(c.toDataURL())
      }
    }
    return result
  })
  ref.forEach((data,i)=>save('pose'+i+'.png',data))
  const counts=[]
  for(const f of [...frames,'golden','twist','mono']){
    const result=await page.evaluate(async({f,config})=>{
      const still=typeof f==='number',n=still?f:30
      window.previewLight=still?null:f
      window.renderFrame(n)
      const {scene,renderer,cards}=probe,gl=renderer.getContext(),canvas=renderer.domElement
      if(gl.isContextLost()||gl.getError()||canvas.width!==config.width||canvas.height!==config.height)
        throw Error('WebGL error '+f)
      scene.traverse(m=>{if(!m.matrixWorld.elements.every(Number.isFinite))throw Error('Nonfinite matrix')})
      const story=await import('./story.js')
      const actors=story.actorsAt(n,await import('./toon.js')).length
      if(actors!==[1,1,1,2,1,1,30,1,2,3][Math.floor(n/60)]||
         !cards.slice(0,actors).every(c=>c.mesh.visible))throw Error('Missing card '+f)
      return {actors,png:canvas.toDataURL(),jpeg:still?canvas.toDataURL('image/jpeg',config.jpeg):null}
    },{f,config})
    if(errors.length) throw Error(errors.join())
    const name=typeof f==='number'?'f'+String(f).padStart(4,'0'):f
    save(name+'.png',result.png)
    if(result.jpeg){save(name+'.jpg',result.jpeg);counts.push(result.actors)}
    console.log(name,result.actors)
  }
  const manifest={stage:'preview',version,created:new Date().toISOString(),commit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),
    config,shots,frames,counts,hashes,env:{...env,chrome:browser.version(),node:process.version},errors}
  const writeManifest=()=>fs.writeFileSync(path.join(dest,'manifest.json'),JSON.stringify(manifest,null,2)+'\n')
  writeManifest()
  execFileSync(process.env.YTS_PYTHON||path.join(root,process.platform==='win32'?'.venv/Scripts/python.exe':'.venv/bin/python'),
    [path.join(base,'tools/make_sheet.py'),dest],{stdio:'inherit'})
  manifest.outputs={}
  for(const folder of ['stills','out']){
    for(const file of fs.readdirSync(path.join(dest,folder))){
      manifest.outputs[folder+'/'+file]=sha(fs.readFileSync(path.join(dest,folder,file)))
    }
  }
  writeManifest()
}finally{await browser.close()}
