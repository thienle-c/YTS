import {config} from './config.js'
import {M,blinkAt,walk} from './motion.js'
import {LIGHTS} from './presets.js'
import {gripCycle} from './engine-v2/rig/grasp.mjs'
export {LIGHTS}
export const TOTAL=config.frames
export const SHOTS=[
 ['street','day',4.1],['street','day',6.3],['archive','golden',5.45],['archive','day',5.92],
 ['plaza','day',8.1],['plaza','golden',5.55],['plaza','twist',4.25],['plaza','golden',7.6]
].map(([set,light,lens],index)=>({set,light,lens,index}))
export const shotAt=f=>SHOTS[Math.floor(f/config.shotLength)]
export function lightFor(s){
 const L=LIGHTS[s.light]
 return {...L,fog:L.skyHor,fogNear:7,fogFar:29,az:s.set==='archive'?145:L.az}
}
const ease=t=>M.smooth(Math.min(1,Math.max(0,t)))
const lane=t=>walk(t,0,3.7,.75).dist-5.4
export function camAt(f){
 const {index:i,lens}=shotAt(f),t=f%90,u=ease(t/89)
 const x=i===1?lane(t)+.27:i===3?.02:0
 const y=[1.24,1.1,1.14,1.07,1.14,1.17,1.24,1.08][i]
 const cin=window.probe?.opt.cameraV2
 const pan=cin&&i!==1?(u-.5)*.48:0
 const shake=i===6&&t>=18?.045*Math.exp(-(t-18)*.19)*Math.sin((t-18)*1.9):0
 return {pos:[x+pan,i===4?2.22:1.45,lens-(cin?.40*u:0)],look:[x+shake,y,0],fov:43,roll:0}
}
export function dofAt(f){
 const c=camAt(f)
 return {focus:c.pos[2],cinf:shotAt(f).index===4?3:6}
}
export function worldAt(f){
 const s=shotAt(f)
 return {...gripCycle(Math.min(f%90,54)),set:s.set,show:s.index===3,particles:s.set==='archive'?'none':'dust',time:f%90}
}
export function actorsAt(f){
 const {index:i}=shotAt(f),t=f%90,list=[]
 function actor(id,x,z,pose={},variant){
  const outfit=config.cast[id],seed=outfit.seed+(variant??0)*29
  const o={seed,blink:blinkAt(t,seed),headTilt:1.5*Math.sin((f+seed)*.081),bob:2*Math.sin((f+seed)*.11),expr:'neutral',...pose}
  list.push({x,y:0,z,actor:{id,o,outfit,variant}})
 }
 const talk={mouth:Math.sin(t*.56)>.3?'O':'closed'}
 if(i===0)actor(0,0,0,{look:.87,expr:t<28?'confused':'determined',R:t<35?'hang':'point',facing:1})
 if(i===1)actor(0,lane(t),0,{expr:'determined',profile:true,action:'run',phase:walk(t,0,3.7,.75).phase,headYaw:77})
 if(i===2){
  actor(0,-.51,0,{lookAt:[.56,1.6,0],facing:1,R:t>45?'hang':'point',expr:t<45?'panic':'suspicious',...(t<45?talk:{})})
  actor(1,.56,0,{lookAt:[-.51,1.6,0],facing:-1,expr:t<45?'deadpan':'confused',...(t>=45?talk:{})})
 }
 if(i===3){
  const g=gripCycle(Math.min(t,54))
  actor(0,-.22+g.carry,-.18,{action:'carry',load:g,worldArms:true,headPitch:11-9*g.lift,expr:'determined',time:t,bob:g.compression})
  actor(1,.61,-.26,{facing:-1,look:-1,expr:'suspicious'})
 }
 if(i===4||i===7){
  actor(0,-.46,.34,{expr:i===4?'determined':'laugh',R:'wave',wv:t*.17})
  actor(2,.51,.26,{expr:i===4?'proud':'embarrassed',look:-1,facing:-1})
  for(let n=0;n<18;n++){
    const row=Math.floor(n/6),x=(n%6-2.5)*.73
    actor(n%3,x,-1.04-row*.82,{look:-Math.sign(x)*.61,expr:t>n*2?'happy':'neutral',R:t>n*3?'wave':'hang',wv:t*.15+n,color:['#30567d','#b05d53','#49876c','#a17345'][n%4]},n+1)
  }
 }
 if(i===5){
  actor(2,.48,0,{facing:-1,look:-1,expr:'proud',L:'point',...talk})
  actor(0,-.52,0,{facing:1,look:1,expr:t<46?'confused':'smug'})
 }
 if(i===6){
   const k=Math.max(0,t-18)
   actor(2,0,0,{action:'surprise',time:k,headTilt:9*Math.sin(k*.33)*Math.exp(-k*.06),from:'proud',
     expr:t<62?'shocked':'embarrassed',mix:ease((t-16)/4),L:t<18?'hang':'cheek',R:t<18?'hang':'wave',look:-.8})
 }
 return list
}
export function fxAt(){return []}
