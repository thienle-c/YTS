// Re-project changed depth samples onto the original geometry. Raycasting
// ignores alpha, so record depth error and possible alternate hits.
import fs from 'node:fs'
import path from 'node:path'
import {base} from './fixture.mjs'
import {withRTX} from './rtx_session.mjs'
import {assemble} from './final_fixture.mjs'

const root=path.join(base,'versions/pilot')
const {trace}=JSON.parse(fs.readFileSync(path.join(root,'temporal.json'))).Quality
const cold=JSON.parse(fs.readFileSync(path.join(root,'shadow.json'))).filter(r=>r.quality==='Quality'&&r.mode==='traceCold')
await withRTX(async({page,verify})=>{
 const data=await page.evaluate(({trace,cold})=>{
  const {T3:T,scene,cards}=probe
  probe.opt.quality='Quality'
  return cold.map(record=>{
   renderFrame(record.f)
   const shadow=scene.children.find(o=>o.isDirectionalLight&&o.shadow.map).shadow
   if(!shadow.matrix.equals(new T.Matrix4().fromArray(record.matrix)))throw Error('matrix')
   const inverse=shadow.matrix.clone().invert(),meshes=[],active=cards.filter(c=>c.mesh.visible)
   scene.traverseVisible(o=>{
    if(!o.isMesh||!o.castShadow)return
    const box=new T.Box3().setFromObject(o).applyMatrix4(shadow.matrix)
    const original=record.casters[meshes.length]
    if(!original||box.min.distanceTo(new T.Vector3(...original.min))>1e-8||
       box.max.distanceTo(new T.Vector3(...original.max))>1e-8)throw Error('geometry '+o.id)
    meshes.push(o)
   })
   const saved=meshes.map(o=>o.material.side)
   for(const o of meshes)o.material.side=T.DoubleSide
   const hits=trace[record.f].examples.map(([x,y,z])=>{
    const unproject=v=>new T.Vector3((x+.5)/2048,(y+.5)/2048,v).applyMatrix4(inverse)
    const origin=unproject(0),dir=unproject(1).sub(origin).normalize()
    const all=new T.Raycaster(origin,dir).intersectObjects(meshes,false).map(h=>({
      card:active.findIndex(c=>c.mesh===h.object),id:h.object.id,triangle:h.faceIndex,
      depth:h.point.applyMatrix4(shadow.matrix).z,uv:h.uv?.toArray()
    }))
    return {x,y,hits:z.filter(s=>s<.999).map(s=>{
     const sorted=all.map(h=>({...h,error:Math.abs(h.depth-s)})).sort((a,b)=>a.error-b.error)
     return {s,best:sorted[0],secondError:sorted[1]?.error}
    })}
   })
   meshes.forEach((o,i)=>o.material.side=saved[i])
   return {f:record.f,hits}
  })
 },{trace,cold})
 await verify()
 fs.writeFileSync(path.join(root,'casters.json'),JSON.stringify(data,null,2))
},assemble())
