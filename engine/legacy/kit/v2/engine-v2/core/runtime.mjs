import {buildArms} from '../rig/grasp.mjs'
import {grade,illuminate} from '../lighting/card.mjs'
import {options} from '../profiles/options.mjs'
import {paint} from '../character/draw.mjs'
import {orient} from '../rig/facing.mjs'
import {acting} from '../motion/acting.mjs'
import {rig} from '../rig/solver.mjs'
import {landscape} from '../environment/village.mjs'
import {height,select,simplify} from '../performance/cards.mjs'
export function variant(s,i){
 return {...s,height:.9+.018*(i%7),build:.86+.065*(i%6),headWidth:.93+.035*(i%5),age:18+i%6*9,
  skin:['#edbc91','#a86548','#f5d2ac','#cc8861'][i%4],hair:['#532c30','#492134','#895336'][i%3],
  helmet:i%5===1,cap:i%3===0?'#905130':null,beard:i%4===2,curls:i%3===2,bag:i%4===0,squareJaw:i%2===1}
}
export const opt=options()
export function prepare(scene,T,world,M,particles,clouds,camera){
 const context={scene,T,world,M,particles,clouds,camera}
 const environment=landscape(context)
 const arms=buildArms(T,scene),crate=world.getObjectByName('lift-prop')
 return {
  start(f,L,C,S){
    context.f=f
    context.L=grade(L,window.previewLight||S.light,opt)
  },
  actors(list,W,C){
   environment.update(context.f,opt)
   for(const a of list){
    if(!a.actor||!opt.characterDesignV2)continue
    const {id}=a.actor
    let outfit=a.actor.outfit
    if(a.actor.variant!=null)outfit=variant(outfit,a.actor.variant)
    const o={...a.actor.o}
    if(opt.multiAngleV2)Object.assign(o,orient(o,a,C))
    if(opt.facialAnimationV2)o.facial=true
    if(opt.performanceV2)simplify(o,opt.quality,list.length)
    acting(o,a,opt,camera)
    const pose=opt.bodyRigV2?rig(o):undefined
    a.pose=pose
    a.key=JSON.stringify([id,outfit,opt.style,opt.bodyRigV2,o])
    a.draw=p=>paint(p.g,id,o,outfit,opt.style,pose)
   }
   const carrier=list.find(a=>a.actor?.o.worldArms)
   this.chains=arms.update(carrier,crate,W.weight)
   this.last=list
   return list
  },
  paint(c,a,cam){illuminate(c,a,context.L,cam,opt,T)},
  adapt(c,a){
   select(c,height(a,camera,opt),T)
   c.changed=c.key!==a.key
  },
  dispose(){
   arms.dispose();environment.dispose()
   for(const c of window.probe.cards){
    for(const level of c.levels?.values()||[])level.tex.dispose()
    c.mesh.customDepthMaterial.dispose();c.mesh.userData.nd.dispose()
    c.mat.dispose();c.blob.material.dispose();c.blob.geometry.dispose()
    if(!c.levels)c.t.dispose()
    c.levels?.clear()
   }
  }
 }
}
