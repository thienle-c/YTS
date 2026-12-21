import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright-core'
import {base,files,root,hashes,sha,openFixture,gpuArgs} from './fixture.mjs'

export const dir=path.join(base,'baseline',process.env.VISUAL_RUN||'v1.1-rtx3060')
if(path.dirname(dir)!==path.join(base,'baseline')||path.basename(dir)==='v1.1')throw Error('Invalid target')
export const py=process.env.YTS_PYTHON||path.join(root,'.venv/Scripts/python.exe')
export const save=(name,data)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(data,null,2)+'\n',{flag:'wx'})
export const decode=url=>Buffer.from(url.split(',')[1],'base64')
export const frameName=f=>'f'+String(f).padStart(4,'0')
const run=(cmd,args)=>execFileSync(cmd,args,{cwd:base,windowsHide:true,encoding:'utf8'}).trim()
const prior=JSON.parse(fs.readFileSync(path.join(base,'baseline/v1.1/manifest.json')))
for(const [file,hash] of Object.entries(hashes)){
  if(prior.hashes[file] && prior.hashes[file]!==hash)throw Error('Preview input changed: '+file)
}
export async function withRTX(task,main=files['/main.js']){
  const gpu=JSON.parse(run(py,['tools/list_adapters.py'])).find(g=>g.vendor==='0x10de'&&g.name==='NVIDIA GeForce RTX 3060 Laptop GPU')
  if(!gpu)throw Error('RTX 3060 Laptop not found')
  const env={gpu,host:os.hostname(),ram:os.totalmem(),cpu:os.cpus()[0].model,threads:os.cpus().length,
    node:process.version,python:run(py,['--version']),commit:run('git',['rev-parse','HEAD']),
    smi:run('nvidia-smi',['--query-gpu=name,driver_version,memory.total,memory.free','--format=csv,noheader']),
    playwright:JSON.parse(fs.readFileSync(path.join(base,'node_modules/playwright-core/package.json'))).version,
    started:new Date().toISOString(),argv:process.argv.slice(2),source:hashes,generated:sha(main)}
  const executablePath=path.join(process.env.PROGRAMFILES,'Google/Chrome/Application/chrome.exe')
  const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true,
    ignoreDefaultArgs:['--enable-unsafe-swiftshader','--unsafely-disable-devtools-self-xss-warnings',
      '--disable-popup-blocking','--disable-ipc-flooding-protection','--disable-hang-monitor'],
    args:['--enable-automation',...gpuArgs,'--use-adapter-luid='+gpu.luid]})
  try{
    const cdp=await browser.newBrowserCDPSession()
    env.chrome=browser.version()
    env.args=(await cdp.send('Browser.getBrowserCommandLine')).arguments
    const {page,errors}=await openFixture(browser,{...files,'/main.js':main+'\nObject.assign(probe,{camera,rtColor,rtNd,rtInk,inkScene,dofScene});'})
    const warnings=[]
    page.on('console',m=>{if(m.type()==='warning')warnings.push(m.text())})
    async function verify(){
      const result=await page.evaluate(()=>{
        const gl=probe.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
        if(!ext||gl.isContextLost())throw Error('Missing WebGL context information')
        return {renderer:gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),vendor:gl.getParameter(ext.UNMASKED_VENDOR_WEBGL),
          attributes:gl.getContextAttributes(),three:probe.revision,width:gl.canvas.width,height:gl.canvas.height,
          samples:probe.rtColor.samples,shadowMap:probe.renderer.shadowMap.type,
          timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2')}
      })
      if(!/NVIDIA GeForce RTX 3060 Laptop GPU.*Direct3D11/.test(result.renderer)||/Intel|SwiftShader/i.test(result.renderer)
        ||result.attributes.powerPreference!=='default'||result.three!=='160'||result.width!==1080||result.height!==1920)
        throw Error('RTX contract mismatch '+JSON.stringify(result))
      return result
    }
    env.webgl=await verify()
    console.log(gpu.luid,env.webgl.renderer,'timer',env.webgl.timer)
    env.processes=(await cdp.send('SystemInfo.getProcessInfo')).processInfo
    await task({page,env,errors,warnings,verify})
    await verify()
    if(errors.length)throw Error(errors.join())
  }finally{await browser.close()}
}
