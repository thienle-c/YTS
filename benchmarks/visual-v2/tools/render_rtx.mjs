import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {base,config,frames,shots} from './fixture.mjs'
import {dir,save,withRTX,decode,frameName} from './rtx_session.mjs'

if(fs.existsSync(dir))throw Error('Refusing existing output '+dir)
await withRTX(async({page,env,errors,warnings,verify})=>{
  const pid=env.processes.find(p=>p.type==='GPU').id
  const ids=[process.pid,...env.processes.map(p=>p.id)]
  const watch=spawn('powershell.exe',['-NoProfile','-NonInteractive','-File',path.join(base,'tools/system_watch.ps1'),
    String(pid),ids.join(','),env.gpu.counter],{windowsHide:true,stdio:['ignore','pipe','inherit']})
  const samples=[],rows=[]
  createInterface({input:watch.stdout}).on('line',s=>samples.push(JSON.parse(s)))
  try{
    await page.evaluate(()=>{
      const {renderer,scene,cards,camera}=probe,gl=renderer.getContext()
      renderer.info.autoReset=false
      window.capture=f=>{
        const versions=cards.map(c=>c.t.version)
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
        const redraws=cards.filter((c,i)=>c.t.version!==versions[i]&&c.mesh.visible).length
        const characters=[1,1,1,2,1,1,30,1,2,3][Math.floor(f/60)]
        if(active!==characters+Number(f>=240&&f<=299||f>=325&&f<=345))throw Error('Card count '+f)
        return {data,stats:{f,shot:1+Math.floor(f/60),submit,readEncode,glError,active,characters,redraws,
          calls:render.calls,triangles:render.triangles,textures:memory.textures,geometries:memory.geometries}}
      }
    })
    env.warmup=shots.flatMap((s,i)=>[0,30,59].map(t=>i*60+t))
    for(const f of env.warmup)await page.evaluate(n=>{window.capture(n)},f)
    await verify()
    if(samples.length<2||errors.length)throw Error('Telemetry/Chrome '+samples.length+' '+errors)
    console.log('Warmup complete',samples.length,samples.at(-1),warnings)
    fs.mkdirSync(dir)
    for(const name of ['frames','out','stills'])fs.mkdirSync(path.join(dir,name))
    save('environment',env)
    const start=performance.now()
    let warningIndex=warnings.length
    for(let f=0;f<600;f++){
      const t=performance.now(),time=Date.now()
      const {data,stats}=await page.evaluate(n=>window.capture(n),f)
      if(errors.length||stats.f!==f)throw Error('Frame '+f+errors.join())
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
      if(f%30===29)console.log(f+1,'/600',((performance.now()-start)/1000).toFixed(2),'s',stats.calls,'calls',stats.redraws,'redraws')
    }
    const totalMs=performance.now()-start
    await verify()
    save('render',{totalMs,rows,samples,warnings,errors,config,frames,shots})
    console.log('Render done',totalMs,warnings.length,errors.length)
  }finally{watch.kill()}
})
