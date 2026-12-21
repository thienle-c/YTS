import {M,camFromKeys,idle,blinkAt,walk,q,ramp,lerp} from './motion.js'
import {config,shots} from './config.js'
import {LIGHTS as recent,night} from './presets.js'

export const SHOTS=shots,TOTAL=config.frames
export const shotAt=f=>SHOTS[Math.floor(f/config.shotLength)]
// The existing mono branch in sergeant-stubby uses night and zero saturation.
export const LIGHTS={...recent,mono:{...night,sat:0}}
export function lightFor(s){
  const key=window.previewLight||s.light
  const preset=LIGHTS[key]
  return {...preset,fog:preset.skyHor,az:key==='golden'?-34:preset.az}
}
const run=t=>walk(t,0,3.7,.75)
export function camAt(f){
  const s=shotAt(f),t=f%60
  const keys=s.keys.map(([frame,x,y,z,u,v,fov,ease],i)=>({
    f:frame,pos:[x,y,z],look:[u,v,0],fov,ease,path:i?s.path:undefined
  }))
  const c=camFromKeys(keys,t,{kicks:s===shots[5]?[{f:25,a:.029}]:[]})
  if(s===shots[4]) c.look[0]=c.pos[0]=run(t).dist-3.64+.29-.58*t/59
  return c
}
export function dofAt(f){
  const {pos,look}=camAt(f)
  const distance=Math.hypot(...pos.map((x,i)=>x-look[i]))
  const rack=shotAt(f)===shots[7]?1-M.smooth(ramp(f,425,439)):0
  return {focus:distance-2.85*rack,cinf:distance<6.5?14:distance<9?7:2}
}
export function worldAt(f){
  const t=f%60
  return {front:[7,9].includes(Math.floor(f/60)),surprise:shotAt(f)===shots[5],
    liftScene:shotAt(f)===shots[8],lift:M.smooth(ramp(t,22,44)),
    open:shotAt(f)===shots[5]?M.back(ramp(t,23,28)):0,particles:'dust'}
}
export function paintActor(p,T,id,o){
  const outfit={...config.cast[id],tunic:o.color||config.cast[id].tunic}
  const g=p.g
  g.save()
  // Existing foot-pivot compression convention. No per-frame cumulative scaling.
  const sy=o.sy||1
  g.translate(300,975); g.scale(1/sy,sy); g.translate(-300,-975)
  if(o.profile){
    T.bodySide(p,{...outfit,hat:'hair',jacket:outfit.tunic,boots:'#352b31'},
      {...o,mode:'march',stride:.75/.8325,stomp:1.38})
  } else T.romanFront(p,outfit,o)
  g.restore()
}
export function actorsAt(f,T){
  const i=Math.floor(f/60),t=f%60,a=[]
  function actor(id,x,z,pose={},y=0){
    const seed=config.cast[id].seed, life=idle(t,seed)
    const o={seed,blink:blinkAt(t,seed),bob:q(life.bob,2),tilt:q(life.tilt,1),
      headTilt:q(life.headTilt,1),...pose}
    a.push({x,y,z,key:id+JSON.stringify(o),draw:p=>paintActor(p,T,id,o),
      tint:(window.previewLight||shotAt(f).light)==='golden'?'#ffe2c8':'#ffffff'})
  }
  switch(i){
    case 0: actor(0,0,0,{expr:t<26?'neutral':'grin',headTilt:q(-3+10*M.smooth(t/59)),
      blink:blinkAt(t+30,1)}); break
    case 1: {
      const turn=q(2*M.smooth(t/59)-1)
      actor(0,0,0,{facing:turn,look:turn,headTilt:turn*4,expr:'smile'}); break
    }
    case 2: actor(0,0,0,{expr:t<19?'nervous':'shock',headTilt:t<19?-8:2,blink:0}); break
    case 3:
      actor(0,-.51,0,{R:t<10?'hang':'point',look:1,facing:1,tilt:t<10?0:4})
      actor(1,.51,-.06,{look:-1,facing:-1,expr:t<27?'stern':'shock',tilt:t<27?1:6}); break
    case 4: actor(0,run(t).dist-3.64,0,{profile:true,phase:q(run(t).phase,3),expr:'stern'}); break
    case 5: {
      const prep=ramp(t,22,25),release=ramp(t,25,27),land=ramp(t,27,33)
      const sy=1-.08*prep+.14*release-.06*land-.06*ramp(t,33,35)+.06*ramp(t,35,40)
      actor(1,.26,0,{sy:q(sy,3),expr:t<25?'neutral':'shock',look:-1,blink:0,
        tilt:q(8*M.spring((t-25)/30)),L:t<25?'hang':'cheek',R:t<25?'hang':'wave'},
        .19*4*land*(1-land)); break
    }
    case 6: {
      actor(0,0,.65,{expr:'grin',R:'wave',wv:q(t*.2)})
      const colors=['#9c4040','#587d55','#dcae56','#765685','#3c827d']
      let n=0
      for(const [row,num] of [4,5,6,7,7].entries()){
        for(let j=0;j<num;j++,n++){
          const phase=t-2*n
          const x=row===0?[-1.42,-.76,.76,1.42][j]:(j-(num-1)/2)*.72
          actor(1+n%2,x,-.4-row*1.02,{color:colors[n%5],blink:blinkAt(t,n+1),
            tilt:q(5*Math.sin(phase*.16),1),R:phase<0?'hang':'wave',wv:q(phase*.18),
            expr:phase<0?'neutral':'smile'})
        }
      }
      break
    }
    case 7: actor(0,0,0,{expr:'smile',look:q(t/30-1)}); break
    case 8: {
      const lift=worldAt(f).lift
      actor(2,-.72,0,{R:t<9?'hang':'reach',facing:0,look:1,
        tilt:q(6*M.smooth(ramp(t,5,19))*(1-lift)),lift:q(-1.28+lift*1.1)})
      actor(0,.79,-.12,{look:-1,facing:-1,expr:t<35?'neutral':'smile'}); break
    }
    case 9: actor(0,0,0,{expr:'grin'});actor(1,-1,-.38,{facing:1});actor(2,1,-.34,{facing:-1});break
  }
  return a
}
export function fxAt(f,T){
  const t=f%60
  const fx={shadow:false,blob:false,order:4}
  if(shotAt(f)===shots[4]){
    const k=q((run(t).phase*2)%1)
    return [{...fx,key:'dust'+k,x:run(t).dist-4-k*.26,y:-.16,z:-.08,s:.25,draw:p=>T.fxDust(p,k)}]
  }
  if(f>=325&&f<=345) return [{...fx,key:'!',x:-.28,y:1.29,z:.1,s:.64,draw:p=>T.fxExclaim(p)}]
  return []
}
