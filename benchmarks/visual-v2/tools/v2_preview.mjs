import {session} from './v2_fixture.mjs'
import {options} from '../engine-v2/profiles/options.mjs'
import {base,sha} from './fixture.mjs'
import {decode} from './rtx_session.mjs'
import fs from 'node:fs'
import path from 'node:path'
const phase=Number(process.argv[2]),name='lighting character angles expression motion environment camera performance integrated'.split(' ')[phase-1]
if(!name)throw Error('phase 1..9')
const dest=path.join(base,'versions','v2.'+phase+'-'+name)
export const out=path.join(dest,'out')
fs.mkdirSync(out,{recursive:true})
await session(async({page,env,errors,warnings})=>{
 const rows=[]
 async function shot(label,f,opt,preset){
  const t=performance.now()
  const r=await page.evaluate(({opt,f,preset})=>{
    window.previewLight=preset
    const {renderer,cards,scene}=probe
    Object.assign(probe.opt,{az:null,forceHeight:0},opt)
    const v=cards.map(c=>c.t.version)
    renderer.info.autoReset=false;renderer.info.reset()
    renderFrame(f)
    const im=renderer.domElement.toDataURL('image/jpeg',.96)
    const gl=renderer.getContext()
    if(gl.getError()||gl.isContextLost())throw Error('GL')
    scene.traverseVisible(o=>{if(!o.matrixWorld.elements.every(Number.isFinite)||o.isMesh&&!o.material)throw Error('invalid')})
    return {im,calls:renderer.info.render.calls,textures:renderer.info.memory.textures,active:cards.filter(c=>c.mesh.visible).length,redraw:cards.filter((c,i)=>c.mesh.visible&&c.changed).length}
  },{opt,f,preset})
  const ms=performance.now()-t
  const bytes=decode(r.im);delete r.im
  fs.writeFileSync(path.join(out,label+'.jpg'),bytes)
  rows.push({label,f,ms,...r,hash:sha(bytes)})
  if(errors.length)throw Error(errors)
 }
 await shot('legacy',30,options())
 if(phase===8){
  for(const forceHeight of [2000,1000,500,250])for(const f of [389,390,391])await shot('lod'+forceHeight+'-'+f,f,options(8,{forceHeight}))
  for(const quality of ['Preview','Balanced','Quality'])for(const f of [389,390,391])await shot(quality+f,f,options(8,{quality}))
 }
 const picks=[[30,90,150,210,270,325,390,450,510,570],[30,150,210,270,325,570],[210,450,525],[30,150,210,325],[270,325,332,525,539],[150,390,450,570],[30,210,270,325,450,525,570],[30,390,570],[0,30,59,90,150,210,270,325,360,390,450,525,539,570]][phase-1]
 for(const f of picks)await shot('f'+f,f,options(phase))
 if(phase===1){
  for(const light of ['A','B','C'])for(const preset of ['day','golden','twist','mono'])await shot(light+preset,30,options(1,{light}),preset)
  for(const az of [20,90,160])await shot('az'+az,30,options(1,{az}))
  for(let i=0;i<3;i++)for(const p of [0,1])for(const f of [30,90,150,210,270,325,450,510,570])await shot('bench'+i+p+'-'+f,f,options(p))
 }
 if(phase===2)for(const style of ['A','B','C'])await shot(style,210,options(2,{style}))
 fs.writeFileSync(path.join(dest,'preview.json'),JSON.stringify({gpu:env.webgl.renderer,rows,errors,warnings},null,2)+'\n')
 console.log(name,rows.length,errors,warnings.length)
})
