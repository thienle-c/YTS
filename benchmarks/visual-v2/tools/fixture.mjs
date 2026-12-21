import fs from 'node:fs'
import path from 'node:path'
import {stripTypeScriptTypes} from 'node:module'
import {createHash} from 'node:crypto'
const base=path.resolve(import.meta.dirname,'..')
const root=path.resolve(base,'../..'),kit=path.join(root,'Stickman Skill/kit')
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r','')
const hashes={}
const sha=b=>createHash('sha256').update(b).digest('hex')
function input(file){
  hashes[path.relative(root,file).replaceAll('\\','/')]=sha(fs.readFileSync(file))
  return read(file)
}
const fixture=p=>input(path.join(base,p)),engine=p=>input(path.join(kit,p))
const config=JSON.parse(fixture('config/benchmark.json')),shots=JSON.parse(fixture('config/shots.json'))
if(shots.length!==10||config.frames!==600||config.shotLength!==60||config.fps!==30||
   config.audio||config.tts||config.captions||config.offsets.join()!=='0,15,30,45,59'||
   config.extra.join()!=='322,325,327,332') throw Error('Invalid preview contract')
const frames=shots.flatMap((_,i)=>config.offsets.map(x=>60*i+x)).concat(config.extra).sort((a,b)=>a-b)
const source=engine('engine/main.js')
function section(a,b){
  const start=source.indexOf(a),end=b?source.indexOf(b,start+1):source.length
  if(start<0||end<=start) throw Error('Review kit anchors: '+a)
  return source.slice(start,end)
}
// Replace only example world and story-specific state. Preserve renderer and post passes.
const main=section('import * as THREE','// ---------- world')+
  "import {village} from './benchmark.js'; import {config} from './config.js';\n"+
  'const DECK=0,world=new THREE.Group(); scene.add(world);\n'+
  section('const waterU','const waterMat')+
  section('const houses =','const rh =')+section('const cypress =','const rt =')+
  section('// clouds:','// ---------- helmet prop')+
  'const worldState=village({THREE,world,M,add,box,tbox,house,pine,cypress,rng:P.rng(config.seed)});\n'+
  section('// ---------- cards','function worldState')+
  section('function drawActors','const helmetState')+
  section('const swapForNd').replace('helmetState(W_.helmet);','')+
  'window.probe={renderer,scene,cards,revision:THREE.REVISION};'
const cast=engine('engine/roman.js')
  .replace('mix(O.tunic, INK, 0.62)','mix(O.pants||O.tunic, INK, 0.62)')
  .replace('O.apron ? "#5a3b2a" : "#e2c27a"','O.belt || (O.apron ? "#5a3b2a" : "#e2c27a")')
  .replace('if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);','')
  .replace(/    p.poly\(rrect\(cx - 4 \* u, bandY[^\n]+/,'')
  .replace('cheeks(p, H, cx, hc, light, ow, old, u);','')
const presets=fixture('web/presets.js')
const files={
  '/':engine('engine/index.html'),'/main.js':main,'/motion.js':engine('engine/motion.js'),
  '/paint.js':engine('engine/paint.js'),'/lib/three.module.js':engine('vendor/three.module.js'),
  '/toon.js':stripTypeScriptTypes(engine('vendor/toon.ts'),{mode:'transform'})+'\n'+cast,
  '/story.js':fixture('web/story.js'),'/benchmark.js':fixture('web/benchmark.js'),
  '/presets.js':presets,
  '/config.js':'export const config='+JSON.stringify(config)+',shots='+JSON.stringify(shots)
}
fixture('tools/fixture.mjs')
export {base, root, config, shots, frames, files, hashes, fixture, sha}
export const gpuArgs=['--ignore-gpu-blocklist','--enable-webgl',
  '--enable-gpu-rasterization',...(process.platform==='win32'?['--use-angle=d3d11']:[])]

export async function openFixture(browser, modules=files){
  const page=await browser.newPage({viewport:{width:config.width,height:config.height}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
  await page.route('**/*',route=>{
    const u=new URL(route.request().url())
    if(u.pathname==='/favicon.ico')return route.fulfill({status:204})
    if(u.origin!=='http://localhost'||!Object.hasOwn(modules,u.pathname))return route.abort()
    return route.fulfill({contentType:u.pathname==='/'?'text/html':'text/javascript',body:modules[u.pathname]})
  })
  await page.addInitScript(seed=>{
    let s=seed>>>0
    Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
  },config.seed)
  await page.goto('http://localhost/')
  if(errors.length||!await page.evaluate(()=>window.ready)) throw Error(errors.join()||'Module failed')
  return {page,errors}
}
