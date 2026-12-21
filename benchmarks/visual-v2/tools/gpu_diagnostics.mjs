// Fixed diagnostics only. Never invoke the preview or video export paths.
import fs from 'node:fs'
import path from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {createInterface} from 'node:readline'
import {chromium} from 'playwright-core'
import {base,files,config,hashes,gpuArgs,openFixture} from './fixture.mjs'

const output=path.join(base,'diagnostics/gpu')
const label=process.argv[2]||'run-01'
if(!/^[a-z0-9][a-z0-9-]*$/i.test(label))throw Error('Expected run name')
const dir=path.join(output,label)
fs.mkdirSync(output,{recursive:true})
fs.mkdirSync(dir)
const save=(name,x)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(x,null,2)+'\n')
const bundled=chromium.executablePath()
const local=path.join(process.env.PROGRAMFILES,'Google/Chrome/Application/chrome.exe')
const primary=fs.existsSync(bundled)?bundled:local
const other=primary===local?bundled:local
const modes=[
  ['A','default',[]],
  ['B','high-performance',[]],
  ['C','high-performance',['--force_high_performance_gpu','--force-high-performance-gpu']]
]
if(fs.existsSync(other))modes.push(['D','high-performance',[],other])
const passive=process.argv[3]==='--passive'
const isolate=passive||process.argv[3]==='--isolate'
const pair=isolate||process.argv[3]==='--pair'
const python=process.env.YTS_PYTHON||path.resolve(base,'../../.venv/Scripts/python.exe')
const adapters=JSON.parse(execFileSync(python,[path.join(base,'tools/list_adapters.py')],{encoding:'utf8'}))
if(pair){
  modes.length=0
  for(const [name,vendor] of [['Intel','0x8086'],['RTX','0x10de']]){
    const gpu=adapters.find(g=>g.vendor===vendor)
    if(!gpu)throw Error('Missing adapter '+name)
    modes.push([name,'default',['--use-adapter-luid='+gpu.luid]])
  }
}
const warm=[0,15,360,375,420,435,540,555,30,390]
const measured=[0,360,420,540].flatMap(start=>config.offsets.map(t=>start+t))
const targets=[30,90,150,210,270,325,390,450,510,570]
const shuffled=[...targets]
let state=config.seed
for(let i=shuffled.length-1;i>0;i--){
  state=(Math.imul(state,1664525)+1013904223)>>>0
  const j=Math.floor((i+1)*state/4294967296)
  ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
}
const orders=[targets,[...targets].reverse(),shuffled]
const smiArgs=['--query-gpu=name,driver_version,memory.total,memory.free,memory.used,utilization.gpu','--format=csv,noheader,nounits']
const hw={passive,adapters,node:process.version,bundled,hasBundled:fs.existsSync(bundled),local,hashes,config,
  playwright:JSON.parse(fs.readFileSync(path.join(base,'node_modules/playwright-core/package.json'))).version,
  args:gpuArgs,orders,warm,measured}
try{hw.before=execFileSync('nvidia-smi',smiArgs,{encoding:'utf8',windowsHide:true}).trim()}
catch{hw.before='N/A'}
save('settings',hw)

function monitor(pid){
  const counters=[],nvidia=[],warnings=[],children=[]
  function listen(exe,args,fn){
    const child=spawn(exe,args,{windowsHide:true,stdio:['ignore','pipe','pipe']})
    children.push(child)
    child.on('error',e=>warnings.push(e.message))
    child.stderr.on('data',d=>warnings.push(d.toString()))
    createInterface({input:child.stdout}).on('line',s=>{
      try{fn(s)}catch{warnings.push('Invalid counter data')}
    })
  }
  listen('nvidia-smi',[...smiArgs,'-lms','150'],s=>{
    const [name,driver,total,free,used,util]=s.split(', ')
    if(name.includes('NVIDIA'))nvidia.push({time:Date.now(),name,driver,total:+total,free:+free,used:+used,util:+util})
  })
  if(pid)listen('powershell.exe',['-NoProfile','-NonInteractive','-File',path.join(base,'tools/gpu_counters.ps1'),String(pid)],s=>counters.push(JSON.parse(s)))
  return {counters,nvidia,warnings,stop(){for(const child of children)child.kill()}}
}

// Keep Chrome sandboxing on and remove automation defaults weakening security.
const ignoreDefaultArgs=['--enable-unsafe-swiftshader','--unsafely-disable-devtools-self-xss-warnings',
  '--disable-popup-blocking','--disable-ipc-flooding-protection','--disable-hang-monitor']
async function session([name,preference,flags,executablePath=primary],check=false){
  const id=check?'repeat-'+name:name
  const browser=await chromium.launch({executablePath,chromiumSandbox:true,headless:true,ignoreDefaultArgs,
    args:['--enable-automation',...gpuArgs,...flags]})
  let monitorData
  try{
    const client=await browser.newBrowserCDPSession()
    const {arguments:argv}=await client.send('Browser.getBrowserCommandLine')
    if(argv.some(a=>['--no-sandbox','--disable-web-security','--disable-gpu-sandbox'].includes(a)))throw Error('Unsafe browser arguments')
    const modules={...files}
    if(preference!=='default'){
      modules['/main.js']=files['/main.js'].replace('WebGLRenderer({ canvas,',
        'WebGLRenderer({ powerPreference:'+JSON.stringify(preference)+', canvas,')
      if(modules['/main.js']===files['/main.js'])throw Error('Context injection failed')
    }
    if(isolate)modules['/main.js']+='\nwindow.inspectCamera=camera;'
    const {page,errors}=await openFixture(browser,modules)
    const warnings=[]
    page.on('console',m=>{if(m.type()==='warning'&&/webgl|shader/i.test(m.text()))warnings.push(m.text())})
    const env=await page.evaluate(()=>{
      const gl=probe.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
      const precision={}
      for(const type of ['VERTEX_SHADER','FRAGMENT_SHADER']){
        precision[type]={}
        for(const level of ['HIGH_FLOAT','MEDIUM_FLOAT','LOW_FLOAT']){
          const {rangeMin,rangeMax,precision:bits}=gl.getShaderPrecisionFormat(gl[type],gl[level])
          precision[type][level]={rangeMin,rangeMax,bits}
        }
      }
      window.contextLost=0
      gl.canvas.addEventListener('webglcontextlost',()=>window.contextLost++)
      return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',
        vendor:ext?gl.getParameter(ext.UNMASKED_VENDOR_WEBGL):'unknown',
        gl:gl.getParameter(gl.VERSION),precision,attributes:gl.getContextAttributes(),three:probe.revision}
    })
    const pid=(await client.send('SystemInfo.getProcessInfo')).processInfo.find(p=>p.type==='GPU')?.id
    console.log(id,env.vendor,env.renderer,env.attributes.powerPreference)
    const record={id,argv,browser:browser.version(),pid,env,errors,warnings,frames:[]}
    const png=(f,prefix,data)=>fs.writeFileSync(path.join(dir,prefix+'-'+f+'.png'),Buffer.from(data.split(',')[1],'base64'))
    async function capture(f,lossless){
      const start=performance.now()
      const data=await page.evaluate(({f,lossless,quality})=>{
        window.renderFrame(f)
        const {renderer,cards}=probe,gl=renderer.getContext()
        const active=cards.filter(c=>c.mesh.visible).length
        if(gl.canvas.width!==1080||gl.canvas.height!==1920||f>=360&&f<420&&active!==30)throw Error('Invalid scene')
        const image=gl.canvas.toDataURL(lossless?'image/png':'image/jpeg',quality)
        if(contextLost||gl.isContextLost()||gl.getError()||image.length<5000)throw Error('Context error '+f)
        return image
      },{f,lossless,quality:config.jpeg})
      const bytes=Buffer.from(data.split(',')[1],'base64')
      const ms=performance.now()-start
      if(errors.length)throw Error(errors.join())
      return {ms,bytes}
    }
    if(check){
      for(const [i,order] of orders.entries()){
        const folder=path.join(dir,'.cache',id,String(i))
        fs.mkdirSync(folder,{recursive:true})
        for(const f of order){
          const {bytes}=await capture(f,true)
          if(isolate){
            const trace=await page.evaluate(async passive=>{
              const {scene,cards}=probe
              async function digest(data){
                const raw=await crypto.subtle.digest('SHA-256',data)
                return Array.from(new Uint8Array(raw),b=>b.toString(16).padStart(2,'0')).join('')
              }
              const active=cards.filter(c=>c.mesh.visible)
              const world=[]
              scene.traverseVisible(obj=>world.push(obj.matrixWorld.elements))
              const state=[inspectCamera.matrixWorld.elements,inspectCamera.projectionMatrix.elements,world,active.map(c=>c.key)]
              return {state:await digest(new TextEncoder().encode(JSON.stringify(state))),
                cards:passive?[]:await Promise.all(active.map(c=>digest(c.g.getImageData(0,0,c.c.width,c.c.height).data)))}
            },passive)
            record.frames.push({f,order:i,...trace})
          }
          fs.writeFileSync(path.join(folder,f+'.png'),bytes)
        }
        console.log(id,'order',i,'done')
      }
    }else{
      monitorData=monitor(pid)
      for(const f of warm)await capture(f,false)
      record.start=Date.now()
      for(const f of measured){
        const {ms}=await capture(f,false)
        record.frames.push({f,ms})
        if(f%60===30)png(f,id,await page.evaluate(()=>probe.renderer.domElement.toDataURL()))
      }
      record.end=Date.now()
      record.telemetry=monitorData
      console.log(id,'measured',record.frames.length,'frames')
    }
    record.contextLost=await page.evaluate(()=>window.contextLost)
    if(record.contextLost||errors.length)throw Error('Session invalid')
    save(id,record)
    return record
  }finally{
    monitorData?.stop()
    await browser.close()
  }
}
if(isolate){
  const [name,pref,flags]=modes[1]
  for(const m of [[name,pref,flags],['Raster2D',pref,[...flags,'--disable-accelerated-2d-canvas']]]){
    const info=await session(m,true)
    if(!info.env.renderer.includes('RTX 3060'))throw Error('Unexpected GPU during isolation')
  }
  save('complete',{modes:[],determinism:['RTX','Raster2D']})
}else{
const results=[]
for(const mode of modes)results.push(await session(mode))
const intel=r=>/Intel/i.test(r.env.renderer)
const rtx=r=>/RTX 3060 Laptop GPU/.test(r.env.renderer)
if(pair&&(!intel(results[0])||!rtx(results[1])))throw Error("Pinned adapter not confirmed")
if(!pair&&!results.some(intel)&&results.some(rtx)){
  const low=['L','low-power',['--force_low_power_gpu']]
  modes.push(low)
  results.push(await session(low))
}
const selected=[results.find(intel),results.find(rtx)].filter(Boolean)
if(!selected.length)selected.push(results[0])
for(const record of selected){
  const repeat=await session(modes.find(m=>m[0]===record.id),true)
  if(record.env.renderer!==repeat.env.renderer)throw Error('GPU changed during repeat')
}
save('complete',{modes:results.map(r=>r.id),determinism:selected.map(r=>r.id)})
}
console.log('DONE',dir)
