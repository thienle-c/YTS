import {files,base,sha,hashes} from './fixture.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {withRTX} from './rtx_session.mjs'
const kit=path.resolve(base,'versions/v2.9-integrated/final/runtime/rc4-kit')
export function assemble(){
 for(const n of fs.readdirSync(path.join(kit,'engine-v2'),{recursive:true})){
  if(!n.endsWith('.mjs'))continue
  const name='engine-v2/'+n.replaceAll('\\','/')
  files['/'+name]=fs.readFileSync(path.join(kit,name),'utf8')
  hashes['benchmarks/visual-v2/versions/v2.9-integrated/final/runtime/rc4-kit/'+name]=sha(files['/'+name])
 }
 function hook(file,a,b){
  if(files[file].split(a).length!==2)throw Error('Invalid source anchor '+a)
  files[file]=files[file].replace(a,()=>b)
 }
 const main='/main.js'
 // Both framebuffers have just one level. Eliminate divergent implicit derivatives in the DOF kernel.
 hook(main,'float d = texture2D(nd, uv).a;', 'float d = textureLod(nd, uv, 0.).a;')
 hook(main,'acc += texture2D(src, vUv+o).rgb*w;', 'acc += textureLod(src, vUv+o, 0.).rgb*w;')
 hook(main,'c.draw(a.key, a.draw);','runtime.adapt(c,a);c.draw(a.key, a.draw);')
 hook(main,'g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);','g.setTransform(this.c.width/600,0,0,this.c.height/1000,0,0);')
 hook(main,"return [c, c.getContext('2d')];","return [c, c.getContext('2d',{willReadFrequently:opt.performanceV2})];")
 hook('/story.js','export function camAt(f){',"import {sequence} from './engine-v2/debug/sequence.mjs';export function camAt(f){")
 hook('/story.js','  return c\n','  return window.probe?.opt.cameraV2?sequence(c,f):c\n')
 hook('/story.js','  return {focus:distance-2.85*rack','  return {focus:distance-(window.probe?.opt.cameraV2?2.7:2.85)*rack')
 hook('/story.js','    a.push({x,y,z,key:',`    if(window.probe?.opt.facialAnimationV2){
      if(i===5)Object.assign(o,{expr:t<14?'deadpan':t<25?'suspicious':'shocked',look:t<14?0:t<19?-.95:t<22?0:-1,from:t<25?'deadpan':'suspicious',mix:t<14?1:t<25?(t-14)/3:(t-24)/2})
      if(i===3&&id===1&&t<26)o.expr='annoyed'
      if(i===0&&t>=26)Object.assign(o,{from:'neutral',mix:(t-25)/4})
    }
    if(window.probe?.opt.bodyRigV2){
     if(i===6&&a.length){o.look=Math.sin(a.length*7)*.74;o.headTilt+=a.length%7-3}
     if(i===5){o.headTilt+=t<25?-4:11*Math.cos((t-25)*.56)*Math.exp(-(t-25)*.13)}
     if(i===4)Object.assign(o,{action:'run',headYaw:78,phase:run(t).phase})
     if(i===5){Object.assign(o,{action:'surprise',time:t-25});y=.23*Math.max(0,1-((t-30)/5)**2)}
     if(i===8&&id===2){
       const k=M.smooth(ramp(t,3,19))
       x+=.27*k;z+=.42*k
       Object.assign(o,{facing:1,action:'reach',time:t,grip:{point:[.175-.20,.76+.39*worldAt(f).lift+.055,.07+.215],weight:k}})
     }
    }
    a.push({x,y,z,key:`)
 hook('/story.js','a.push({x,y,z,key:', 'a.push({actor:{id,o,variant:i===6&&a.length?a.length:undefined,outfit:config.cast[id]},x,y,z,key:')
 hook(main,'window.renderFrame =',`import {prepare,opt} from './engine-v2/core/runtime.mjs'
 const runtime=prepare(scene,THREE,world,M,ambParticles,clouds,camera)
 window.renderFrame =`)
 hook(main,'applyLight(L, f);','runtime.start(f,L,C,S);applyLight(L, f);')
 hook(main,'drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);','drawActors(runtime.actors([...actorsAt(f,T),...fxAt(f,T)],W_,C),camera);')
 hook(main,'c.mesh.castShadow = a.shadow !== false;', 'c.mesh.castShadow = a.shadow !== false; runtime.paint(c,a,cam);')
 files[main]+='Object.assign(window.probe,{T3:THREE,focus:dofU.focus,opt,runtime,world,camAt,dofAt,actorsAt,worldAt,T,fxAt});'
 hook('/benchmark.js','  lid.position.set', '  slab(.15,.047,.055,M.beamDark,-.18,.055,.217,crate); lid.position.set')
 files[main]+="Object.assign(opt,"+JSON.stringify({style:'B',light:'B'})+");"
 return files[main]
}
export async function session(task){
 const main=assemble()
 await withRTX(async ctx=>{
  try{await task(ctx)}finally{await ctx.page.evaluate(()=>{probe.runtime.dispose();probe.renderer.dispose()})}
 },main)
}
