import fs from 'node:fs'
const candidate='final'
if(candidate!=='final')throw Error('Invalid candidate')
import path from 'node:path'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {base,config,frames,shots,sha} from './fixture.mjs'
import {decode,frameName} from './rtx_session.mjs'

import {options} from '../engine-v2/profiles/options.mjs'
const [, , ,version='final',trial='']=process.argv
if(!['rc3','rc4','final'].includes(version)||!['','1','2','3'].includes(trial))throw Error('version trial')
const {session}=await import(version==='rc3'?'./v2_fixture.mjs':version==='rc4'?'./final_control.mjs':'./final_fixture.mjs')
const mode=process.argv[2]
if(!['locked','cinematic','quality'].includes(mode))throw Error('use locked, quality or cinematic')
const dir=path.join(base,'versions/v2.9-integrated',candidate,trial?'runtime/'+version+'-'+mode+'-'+trial:mode)
const save=(name,data)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(data,null,2)+'\n',{flag:'wx'})
const chosen=options(9,{cameraV2:mode!=='locked',quality:mode==='quality'?'Quality':'Balanced'})
if(fs.existsSync(dir))throw Error('Refusing existing output '+dir)
await session(async({page,env,errors,warnings,verify})=>{
  const pid=env.processes.find(p=>p.type==='GPU').id
  const ids=[process.pid,...env.processes.map(p=>p.id)]
  const watch=spawn('powershell.exe',['-NoProfile','-NonInteractive','-File',path.join(base,'tools/system_watch.ps1'),
    String(pid),ids.join(','),env.gpu.counter],{windowsHide:true,stdio:['ignore','pipe','inherit']})
  const samples=[],rows=[]
  createInterface({input:watch.stdout}).on('line',s=>samples.push(JSON.parse(s)))
  try{
    await page.evaluate(async opt=>{
      Object.assign(probe.opt,opt)
      const {diagnose}=await import("./engine-v2/camera/director.mjs")
      const {renderer,scene,cards,camera}=probe,gl=renderer.getContext()
      renderer.info.autoReset=false
      window.capture=f=>{

        renderer.info.reset()
        const start=performance.now()
        window.renderFrame(f)
        const submit=performance.now()-start
        const {render,memory}=renderer.info
        const tick=performance.now()
        const data=gl.canvas.toDataURL('image/jpeg',.96)
        const readEncode=performance.now()-tick
        const glError=gl.getError()
        if(glError||gl.isContextLost()||!render.calls||!data.startsWith('data:image/jpeg;base64,'))throw Error('GL '+glError+' frame '+f)
        scene.traverseVisible(o=>{
          if(!o.matrixWorld.elements.every(Number.isFinite)||o.isMesh&&(!o.geometry||!o.material))throw Error('Invalid object '+f)
        })
        if(!camera.projectionMatrix.elements.every(Number.isFinite))throw Error('Camera '+f)
        const active=cards.filter(c=>c.mesh.visible).length
        const redraws=cards.filter((c,i)=>c.changed&&c.mesh.visible).length
        const characters=[1,1,1,2,1,1,30,1,2,3][Math.floor(f/60)]
        if(active!==characters+Number(f>=240&&f<=299||f>=325&&f<=345))throw Error('Card count '+f)
        const view=diagnose(probe.T3,camera,probe.runtime.last)
        const lod=cards.filter(c=>c.mesh.visible).map(c=>c.c.height)
        const stage=probe.runtime.last[0]
        const prop=probe.world?.getObjectByName('lift-prop')
        const diag={chains:probe.runtime.chains,crate:prop?.visible?prop.matrixWorld.elements:null,yaw:cards[0].mesh.rotation.y,actor:[stage.x,stage.y,stage.z],view,lod,rig:stage.pose,anchor:stage.actor?.o.grip,camera:camera.matrixWorld.elements,projection:camera.projectionMatrix.elements,focus:probe.focus.value}
        return {data,diag,stats:{f,shot:1+Math.floor(f/60),submit,readEncode,glError,active,characters,redraws,
          calls:render.calls,triangles:render.triangles,textures:memory.textures,geometries:memory.geometries}}
      }
    },chosen)
    env.options=chosen
    env.warmup=shots.flatMap((s,i)=>[0,30,59].map(t=>i*60+t))
    const warmStart=performance.now()
    for(const f of env.warmup)await page.evaluate(n=>{window.capture(n)},f)
    env.warmupMs=performance.now()-warmStart
    await verify()
    if(samples.length<2||errors.length)throw Error('Telemetry/Chrome '+samples.length+' '+errors)
    console.log('Warmup complete',samples.length,warnings.length)
    fs.mkdirSync(dir,{recursive:true})
    for(const name of ['frames','out','stills'])fs.mkdirSync(path.join(dir,name))
    save('environment',env)
    const diagnostics=[]
    const start=performance.now()
    let warningIndex=warnings.length
    for(let f=0;f<600;f++){
      const t=performance.now(),time=Date.now()
      const {data,diag,stats}=await page.evaluate(n=>window.capture(n),f)
      if(errors.length||stats.f!==f)throw Error('Frame '+f+errors.join())
      diagnostics.push(diag)
      const jpg=decode(data),name=frameName(f)
      const disk=performance.now()
      fs.writeFileSync(path.join(dir,'frames',name+'.jpg'),jpg,{flag:'wx'})
      const diskMs=performance.now()-disk,ms=performance.now()-t
      if(frames.includes(f)){
        const png=await page.evaluate(()=>probe.renderer.domElement.toDataURL())
        fs.writeFileSync(path.join(dir,'stills',name+'.png'),decode(png),{flag:'wx'})
        fs.writeFileSync(path.join(dir,'stills',name+'.jpg'),jpg,{flag:'wx'})
      }
      const row={...stats,time,ms,diskMs,bytes:jpg.length,nodeRSS:process.memoryUsage().rss,
        shaderWarnings:warnings.slice(warningIndex).filter(w=>/shader|WebGLProgram/i.test(w)).length}
      warningIndex=warnings.length
      row.wall=performance.now()-t
      rows.push(row)
      if(f%120===119)console.log(f+1,'/600',((performance.now()-start)/1000).toFixed(2),'s',stats.calls,'calls',stats.redraws,'redraws')
    }
    const totalMs=performance.now()-start
    await verify()
    save('render',{totalMs,rows,samples,warnings,errors,config,frames,shots})
    console.log('Render done',totalMs,warnings.length,errors.length)
    save('out/diagnostics',diagnostics)
  }finally{watch.kill()}

  if(!trial)await repeat(page,errors,false)
})
if(!trial){
const second=await import("./rtx_session.mjs")
const {files}=await import("./fixture.mjs")
await second.withRTX(async({page,errors})=>{await page.evaluate(o=>Object.assign(probe.opt,o),chosen);await repeat(page,errors,true)},files["/main.js"])
 }
async function repeat(page,errors,fresh){
  const asc=[...shots.flatMap((s,i)=>[0,30,59].map(t=>i*60+t)),322,325,327,332,345,525].sort((a,b)=>a-b)
  const shuffled=asc.slice()
  let seed=config.seed
  for(let i=shuffled.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=seed%(i+1)
    ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
  }
  const orders=[asc,asc.slice().reverse(),shuffled]
  const records=[]
  orders.push(asc)
  for(const [i,order] of orders.entries()){
    if((i===3)!==fresh)continue
    const folder=path.join(dir,'.cache','repeat',String(i))
    fs.mkdirSync(folder,{recursive:true})
    for(const f of order){
      const {png,state}=await page.evaluate(f=>{
        const {renderer,camera,scene,cards,runtime}=probe
        window.renderFrame(f)
        const world=[],materials=[]
        scene.traverseVisible(o=>{
          world.push(o.matrixWorld.elements)
          if(o.isMesh)materials.push([o.material.type,o.geometry.type,o.material.map?.image?.width,o.material.color?.getHex(),o.material.opacity])
        })
        const pose=cards.filter(c=>c.mesh.visible).map(c=>[c.key,c.c.height])
        const animation=[probe.camAt(f),probe.worldAt(f),probe.dofAt(f),runtime.last.map(a=>[a.x,a.y,a.z,a.pose])]
        if(renderer.getContext().getError())throw Error('repeat GL')
        return {png:renderer.domElement.toDataURL(),state:{world,materials,pose,animation,camera:camera.matrixWorld.elements,projection:camera.projectionMatrix.elements}}
      },f)
      fs.writeFileSync(path.join(folder,f+'.png'),decode(png),{flag:'wx'})
      records.push({i,f,hashes:Object.fromEntries(Object.entries(state).map(([k,v])=>[k,sha(JSON.stringify(v))]))})
    }
  }
  save(fresh?'fresh':'repeat',{orders,records,errors})
}
