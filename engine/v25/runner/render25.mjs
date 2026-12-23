import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
const {chromium}=createRequire(process.cwd()+'/package.json')('playwright-core')
import {execFileSync,spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {createInterface} from 'node:readline'

const base=process.cwd()
const local=fs.existsSync('web-v25')
const defaults=local?JSON.parse(fs.readFileSync('visual.json','utf8')):{}
if(local&&defaults.visualEngine!=='v25')throw Error('V2.5 opt-in required')
process.chdir(base)
const [run,label,mode='story',rate=defaults.fps??'60',duration='8',quality=defaults.quality??'balanced',camera=defaults.camera??'cinematic',shutter='0',source='glb',offset='0']=process.argv.slice(2)
if(![run,label].every(s=>/^[\w-]+$/.test(s)))throw Error('Use run ID and unique label')
const fps=Number(rate),count=Math.round(fps*Number(duration))
if(!Number.isFinite(count)||count<=0||!['locked','cinematic'].includes(camera)||![24,30,60].includes(fps)||!['preview','balanced','quality'].includes(quality)||!['0','90','180'].includes(shutter))throw Error('profile')
const explain=mode.startsWith('ex-')
const root=(explain&&!local?'explainer/runs/':'runs/')+run,out=root+'/'+label
fs.mkdirSync(root,{recursive:true});fs.mkdirSync(out);fs.mkdirSync(out+'/frames')
const kit=local?'web-v25':'../../engine/v25'
const tools=kit==='web-v25'?'tools':'../visual-v2/tools'
const py=process.env.YTS_PYTHON||(local?'python':'../../.venv/Scripts/python.exe')
const gpu=JSON.parse(execFileSync(py,[tools+'/list_adapters.py'])).find(g=>g.name.includes('RTX 3060 Laptop GPU'))
if(!gpu)throw Error('no RTX')
const browser=await chromium.launch({headless:true,chromiumSandbox:true,executablePath:path.join(process.env.PROGRAMFILES,'Google/Chrome/Application/chrome.exe'),
 ignoreDefaultArgs:['--enable-unsafe-swiftshader','--unsafely-disable-devtools-self-xss-warnings','--disable-popup-blocking','--disable-ipc-flooding-protection','--disable-hang-monitor'],
 args:['--enable-webgl','--enable-gpu-rasterization','--use-angle=d3d11','--use-adapter-luid='+gpu.luid]})
const errs=[],warnings=[],memory=[],rows=[]
let watch
try{
 const cdp=await browser.newBrowserCDPSession(),procs=(await cdp.send('SystemInfo.getProcessInfo')).processInfo
 watch=spawn('powershell.exe',['-NoProfile','-NonInteractive','-File',tools+'/system_watch.ps1',String(procs.find(p=>p.type==='GPU').id),[process.pid,...procs.map(p=>p.id)].join(','),gpu.counter],{windowsHide:true})
 createInterface({input:watch.stdout}).on('line',l=>memory.push(JSON.parse(l)))
 const page=await browser.newPage()
 page.on('pageerror',e=>{errs.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errs.push(m.text());console.error(m.text().slice(0,450))}else if(m.type()==='warning')warnings.push(m.text())})
 await page.route('**/*',r=>{
  const u=new URL(r.request().url()),p=u.pathname.slice(1)
  if(u.origin!=='http://localhost'||p.includes('..')||!/^([A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]*$/.test(p))return r.abort()
  if(!p)return r.fulfill({contentType:'text/html',body:'<script type="importmap">'+JSON.stringify({imports:{three:'/three/build/three.module.js','three/addons/':'/three/examples/jsm/'}})+'</script>'})
  if(p==='favicon.ico')return r.fulfill({status:204})
  const f=(p==='delivery.glb'||p==='press.glb')?root+'/'+p:p.startsWith('three/')?'node_modules/'+p:p==='grasp.mjs'&&kit!=='web-v25'?kit+'/../../Stickman Skill/kit/v2/engine-v2/rig/grasp.mjs':kit+'/'+p
  if(!fs.existsSync(f))return r.abort()
  return r.fulfill({path:f,contentType:p.endsWith('.glb')?'model/gltf-binary':'text/javascript'})
 })
 await page.goto('http://localhost/')
 const env=await page.evaluate(async opt=>{
  const T=await import('three'),{create}=await import(opt.mode==='ex-press'?'/explainer/press.mjs':opt.explain?'/explainer/stage.mjs':'/world.mjs'),{beat}=await import('/motion.mjs')
  const r=new T.WebGLRenderer({preserveDrawingBuffer:true})
  r.setSize(1080,1920)
  const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),gpu=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
  if(!gpu.includes('RTX 3060 Laptop GPU')||T.REVISION!=='160')throw Error(gpu)
  const c=document.createElement('canvas');c.width=1080;c.height=1920
  const ctx=c.getContext('2d')
  let w=await create(r,opt)
  window.frame=(t,format)=>{
   const start=performance.now(),b=beat(t),n=opt.shutter?4:1
   let data
   for(let i=0;i<n;i++){
    const u=Math.min(b.end-1e-7,Math.max(b.start,t+((i+.5)/n-.5)*opt.shutter/(360*opt.fps)))
    data=w.draw(u,opt.mode)
    if(n>1){ctx.globalAlpha=1/(i+1);ctx.drawImage(w.canvas??r.domElement,0,0)}
   }
   if(gl.isContextLost()||gl.getError()||!data.state.flat(Infinity).every(Number.isFinite))throw Error('GL or pose '+t)
   const a=performance.now(),url=format?(n===1?(w.canvas??r.domElement):c).toDataURL('image/'+format,.965):''
   return {data:{...data,draw:a-start,exportMs:performance.now()-a,...r.info.memory},url}
  }
  if(opt.explain){
   const {bridge}=await import('/explainer/timeline.mjs')
   bridge(window,window.frame,opt.fps)
  }
  window.measure=async()=>{const {profile}=await import('/profile.mjs');return profile(r,w)}
  window.closeTest=async reopen=>{
   w.close()
   const stats={...r.info.memory,programs:r.info.programs.length}
   if(reopen)w=await create(r,opt)
   else r.dispose()
   return stats
  }
  return {gpu,revision:T.REVISION,assets:w.inventory}
 },{explain,quality,camera,shutter:+shutter,mode,fps,procedural:source==='procedural'})
 console.log(label,env.gpu,env.assets.clips)
 const time=f=>+offset+f/fps
 const snap=(f,format)=>page.evaluate(([t,k,i])=>i===null?window.frame(t,k):window.renderFrame(i,k),[time(f),format,explain&&+offset===0?f:null])
 const hash=b=>createHash('sha256').update(b).digest('hex')
 const seek=label.startsWith('seek'),soak=label.startsWith('soak')
 for(let i=0;i<12;i++)await snap(i%count,'jpeg')
 if(label.startsWith('profile'))fs.writeFileSync(out+'/gpu.json',JSON.stringify(await page.evaluate(()=>measure()),null,2))
 const start=performance.now()
 let order=Array.from({length:count},(_,i)=>i)
 if(seek){
  const ids=[0,83,148,296,468,583,733,780,827,852,889,990,1095,1190,1300,1431,1500,1614,1740,1799]
  if(explain)ids.splice(0,ids.length,...[0,.04,.21,.41,.5,.501,.55,.59,.61,.65,.676,.71,.75,.79,.858,.982].map(u=>Math.floor(u*count)),count-1)
  if(mode==='ex-library')ids.push(...Array.from({length:12},(_,i)=>Math.floor((i+.5)*count/12)))
  ids.splice(0,ids.length,...[...new Set(ids)].sort((a,b)=>a-b))
  let seed=39173
  const shuffle=ids.map(f=>[f,seed=(Math.imul(seed,1664525)+1013904223)>>>0]).sort((a,b)=>a[1]-b[1]).map(a=>a[0])
  order=label.endsWith('fresh')?ids:[...ids,...ids.slice().reverse(),...shuffle]
 }
 for(const [index,f] of order.entries()){
  const tick=performance.now(),{data,url}=await snap(soak?f%(fps*30):f,seek?'png':soak?'':'jpeg')
  const before=performance.now(),buf=Buffer.from(url.split(',')[1]||'','base64')
  if(!soak)fs.writeFileSync(out+'/frames/f'+String(seek?index:f).padStart(4,'0')+(seek?'.png':'.jpg'),buf)
  const io=performance.now()-before
  rows.push({...data,state:hash(JSON.stringify(data.state)),f,io,wall:performance.now()-tick,hash:hash(buf)})
  if((index+1)%300===0)console.log(index+1,Math.round(performance.now()-start))
  if(errs.length)throw Error(errs[0])
 }
 const seconds=(performance.now()-start)/1000,closed=[]
 if(soak)for(let i=0;i<3;i++){closed.push(await page.evaluate(()=>closeTest(true)));await snap(480,'jpeg')}
 closed.push(await page.evaluate(()=>closeTest(false)))
 fs.writeFileSync(out+'/metrics.json',JSON.stringify({env,label,mode,fps,count,seconds,quality,camera,shutter,source,offset,closed,memory,rows,errs,warnings}))
 console.log({label,seconds,errors:errs.length,closed})
}finally{watch?.kill();await browser.close()}
