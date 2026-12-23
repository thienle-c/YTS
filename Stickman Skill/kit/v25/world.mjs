import * as T from 'three'
import {art,pipeline,lights} from './art.mjs'
import {actor} from './rig.mjs'
import {beat,actions,pose,graph,blend,ease,simulate,lerp,bypass} from './motion.mjs'
import {transfer,throwTrack,gripAt} from './constraints.mjs'
import {direct,aim,scout,staged} from './director.mjs'
const V=(...v)=>new T.Vector3(...v)
const chain=['run','brake','turn','reach','grab','lift','carry','stumble','recover','release']
export async function create(renderer,opt){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,9/16,.1,50)
 const assets=await art(scene,opt),{make,prop}=assets,pipe=pipeline(renderer,scene,camera,opt.quality)
 const group=()=>{const g=new T.Group();scene.add(g);return g}
 const street=group(),depot=group(),machine=group(),square=group(),lab=group()
 const sets=[street,depot,machine,square,lab]
 const box=(g,c,...v)=>make(g,'box',c,v.slice(0,3),v.slice(3))
 const brass='#ffc152',iron='#293450',teal='#167372',red='#b73439',cream='#ffe8b7'
 for(const g of sets)box(g,g===machine?iron:'#dba574',0,-.126,0,52,.25,24)
 for(let j=-4;j<=4;j++){
  const x=j*4
  prop(street,'building',x,0,-5-j%2*.2)
  prop(street,j%2?'tree':'lamp',x+1.4,0,-2.45)
  prop(street,j%2?'rock':'mailbox',x,0,-2.13,.86)
  box(street,cream,x,.014,.94,2,.018,.09)
  prop(depot,'track',x,0,-3);prop(depot,'bridge',x,-.04,-3)
  box(depot,teal,x,2.6,-5,.39,5.2,.54)
  box(depot,brass,x,4.1,-5,4,.25,.64)
  box(square,teal,x,2.6,-4,.55,5.2,.54)
  box(square,cream,x,4.6,-4,4,.48,.61)
  box(square,'#ac503c',x,2.5,-6,4,5,.34)
  box(square,'#3e5268',x+1.83,2.57,-5.72,2.66,4.1,.19)
  box(machine,'#18354a',x,2.7,-1.97,4,6,.14)
  for(let y of [.37,2.85,3.27])box(machine,y===2.85?brass:teal,x,y,-1.55,4,.21,.29)
 }
 const train=prop(depot,'locomotive',0,.17,-3)
 const rollers=[]
 for(let n=0;n<33;n++)rollers.push(box(machine,brass,0,1.18,.24,.043,.033,.86))
 const cart=prop(street,'cart',0,0,0)
 const tower=prop(square,'clock',0,3.75,-.55)
 const hand=box(square,iron,0,3.75,-.31,.049,.782,.041)
 const sorter=prop(square,'sorter',0,0,-2.27,.97)
 for(const i of [-1,1]){
  prop(square,'lamp',i*1.93,0,-1.93)
  prop(depot,'crate',i*2.52,0,-1.44,.83)
  prop(machine,'belt',i*2,.958,.15)
 }
 const gears=[]
 for(let i=-5;i<=5;i++){
  gears.push(prop(machine,'gear',i*1.055,2.283,-.06))
  gears.push(prop(machine,'gear',i*1.055,.429,.09,.86))
 }
 const lever=prop(machine,'lever',.56,1.13,.59),pendulum=prop(machine,'pendulum',1,3.29,.53)
 const mail=prop(scene,'envelope',0,0,0),crate=prop(lab,'crate',0,0,0,.62)
 const pool=[],sim=simulate(),throwAt=throwTrack()
 function get(i,id){
  if(!pool[i])pool[i]=actor(scene,id,make,i+1)
  return pool[i]
 }
 const stage=opt.mode==='director'
 const wipe=stage?box(lab,teal,0,2.2,3.59,.55,5,.28):null
 const streaks=stage?Array.from({length:25},(_,i)=>box(lab,cream,0,.18+i*.089,-.5,1,.015,.018)):[]
 if(stage){
  for(const sign of [-1,1]){
   prop(lab,'building',sign*2.05,0,-5)
   prop(lab,'lamp',sign*1.81,0,-1.3)
  }
 }
 const extras=[]
 for(let j=0;j<65;j++){
  const m=make(scene,'orb',j%3?brass:cream,[0,0,0],[.04,.04,.04]);m.castShadow=false;extras.push(m)
 }
 const balls=Array.from({length:3},()=>make(scene,'orb',red,[0,0,0],[.52,.52,.52]))
 const blob=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0x26132c,transparent:true,opacity:.22,depthWrite:false}))
 blob.rotation.x=-Math.PI/2;blob.scale.set(.46,.25,1);scene.add(blob)
 function draw(time,mode='story'){
  const t=mode==='lights'?.6:Math.min(29.999999,time),start=performance.now(),b=beat(t),{i,u,local}=b
  let rigMs=0,phys=simulateAt(t),pms=performance.now()-start
  function simulateAt(s){return sim(s)}
  let set=i===0?square:i<=3?street:i===4?depot:i<=6||i>=11?square:machine
  let light=i===0?'golden':i<4?'day':i===4?'golden':i<=6?'interior':i<11?'machine':i===11?'twist':'golden'
  const film=mode==='story'
  for(const o of pool)if(o)o.root.visible=false
  for(const m of balls)m.visible=false
  mail.rotation.set(0,0,0);mail.position.set(0,0,0);mail.visible=film&&i!==0;crate.visible=false;blob.visible=false
  const people=[]
  function place(index,id,x,z,angle,p,look=0,scale=1){
   const before=performance.now(),a=get(index,id)
   a.root.visible=true;a.root.position.set(x,0,z);a.root.scale.setScalar(scale)
   a.root.rotation.y=angle+p.turn;a.update(t,p,phys,look)
   people.push(a)
   if(index===0){blob.visible=true;blob.position.set(x,.012,z)}
   rigMs+=performance.now()-before
   return a
  }
  function crowd(n){
   for(let j=0;j<n;j++){
    const row=Math.floor(j/7),x=(j%7-3)*.76+.29*(row%2)
    place(j+2,[3,2,1,0][j%4],x,-2.48-row*.75,-.22*x,pose(j%4?'breathe':'wave',t+j*.21),-Math.sign(x)*.6,.79+.035*(j%4))
   }
  }
  let x=0,view,held=null
  rollers.forEach((m,j)=>m.position.x=(j*.25+t*.87)%8.25-4.125)
  train.position.x=(t-10)*1.5
  const angle=(t-26)*Math.PI/14
  hand.rotation.z=-angle;hand.position.set(.368*Math.sin(angle),3.75+.368*Math.cos(angle),-.305)
  sorter.visible=i!==0
  for(let j=0;j<gears.length;j++)gears[j].rotation.z=(j%4<2?1:-1)*t*2.9+Math.floor(j/2)%2*Math.PI/16
  pendulum.rotation.z=phys.angle;lever.rotation.z=.73-1.65*ease(.59,.84,t-19)+1.65*ease(.93,1.46,t-19)
  if(!film){
   set=lab;light='B';view={eye:V(0,1.23,4.36),focus:V(0,1.09,0)}
   const name=actions[Math.min(actions.length-1,Math.floor(t*2))]
   if(mode==='director'){
    view=staged(t);light='golden'
    place(0,0,-.55,.48,2.39,pose('think',t),.73)
    place(1,1,.57,-.68,-.41,pose(view.index===4?'shock':'wave',t),-.7)
    mail.visible=true;mail.position.set(0,1.18,.39)
    wipe.visible=view.index===5
    streaks.forEach((m,j)=>{
     m.visible=view.index===3
     m.position.x=((j*1.6+t*7)%6)-3
     m.scale.x=.34+.7*Math.abs(Math.cos(j))
    })
   }else if(mode==='handoff'){
    view.eye.z=5.74
    const pass=transfer(t)
    mail.visible=true;mail.position.set(pass.x,pass.y,pass.z)
    for(let j=0;j<2;j++){
     const p=pose('idle',t)
     p.arms[1-j]=gripAt(pass,j,j?pass.receiver:pass.giver)
     place(j,j,(2*j-1)*.599,0,0,p,j?-.8:.8)
    }
    const r=throwAt(Math.max(0,t-.23))
    balls[0].visible=true;balls[0].scale.setScalar(.30);balls[0].position.set(r.x,r.y*.46+.08,-.47)
   }else if(mode==='camera'){
    set=depot;train.position.x=0
    view=scout(t);place(0,0,0,0,0,pose('think',t),.6)
   }else if(mode==='turn'){
    for(let j=0;j<4;j++){
     const a=place(j,[0,1,2,3][j],(j%2-.5)*1.47,0,Math.PI*2*(t<4?t/4:2-t/4),pose('idle',t))
     a.root.position.y=j<2?2.61:0
    }
    blob.visible=false;view={eye:V(0,2.39,8.12),focus:V(0,2.39,0)}
   }else if(mode==='stress'){crowd(30);view={eye:V(0,4,7),focus:V(0,1,-2)}}
   else if(mode==='physics'){
    const a=ease(.3,1.25,t)-ease(2.7,3.65,t),carry=.42*ease(1.25,2.7,t)-.21
    const p=pose('lift',t,a);p.bend=.31*(1-a)*ease(0,.28,t)*(1-ease(3.68,4,t));p.lean=.55*p.bend
    crate.visible=true;crate.position.set(carry,.32+.52*a,.434)
    boxStand.visible=true
    const w=ease(0,.28,t)-ease(3.68,4,t)
    p.arms=[-1,1].map(s=>[s*.37,.73+w*(crate.position.y+.32-.73),.12+.314*w])
    p.sideStep=[-.21+.42*ease(1.97,2.7,t)-carry,-.21+.42*ease(1.25,1.97,t)-carry]
    const actor=place(0,0,carry,0,0,p)
    if(w===1)held={actor,object:crate,width:.37,height:.32}
    balls[0].visible=true;balls[0].position.set(phys.x,phys.y,-.46)
   }else{
    let p=mode==='sequence'?graph(chain,t):mode==='actions'?graph(actions,t,.5,.13):pose('wave',.6)
    if(mode==='lights')light=Object.keys(lights)[Math.floor(time)%9]
    if(mode==='face'){p=pose(['laugh','cry','panic','shock','think','argue','inspect','nod'][Math.floor(t)],t);view={eye:V(0,1.7,2.45),focus:V(0,1.62,0)}}
    if(['actions','sequence'].includes(mode)){
     view.eye.z=5.88
     view.focus.y=1.04
    }
    place(0,0,0,0,mode==='actions'?(.76*Math.sin(t)):.13,p)
   }
  }else{
   if(i>=1&&i<=4){
    const d=Math.max(0,t-9),stop=Math.min(d,1.21)
    x=i<4?(t-6)*2.65:2.65*(stop-stop*stop/2.42)-1.6
    const dodge=ease(7,7.71,t)-ease(8.21,9,t)
    const z=bypass(t)
    cart.position.set(x+(7.89-t)*4.24,0,-.235)
    const p=blend(pose('run',t),pose('brake',t,u),ease(9,10.21,t))
    p.speed=2.65;p.lean-=dodge*.24;p.head=-.37-.53*dodge;p.bend+=dodge*.1
    p.arms[0]=[-.34,1.04+.04*phys.s,.33]
    p.laneYaw=Math.PI/2-.37;p.lane=bypass
    const a=place(0,0,x,z,p.laneYaw,p,.37)
    if(i===4)a.update(9+stop-stop*stop/2.42,p,phys,.23)
    a.root.updateWorldMatrix(true,true)
    const point=a.arms[0].hand.getWorldPosition(V())
    mail.position.copy(point).add(V(.209,.048,.133));mail.rotation.z=.18+.07*phys.s
   }else if(i===5||i===6){
    const p=pose('carry',t);p.speed=0;p.head=.09;p.nod=.14
    const release=ease(13.46,14.48,t)
    mail.position.set(0,1.172+.153*ease(11,13,t),.477-release*1.77)
    const w=ease(14.21,14.74,t)
    p.arms=[-1,1].map(s=>[s*(.336+.14*w),mail.position.y-.39*w,.477-.27*w])
    let a
    if(i===6){
     const insert=ease(0,1.49,local)
     const center=-.77+.61*insert
     mail.position.set(center,1.35, -.48-.84*insert)
     mail.rotation.y=-.34*(1-insert)
     p.speed=0;p.head=-.19;p.nod=.16
     p.arms[0]=[-.05,1.31-.48*w,.47-.25*w]
     p.arms[1]=[.32,1.21-.42*w,.48-.31*w]
     a=place(0,0,center-.73,-.36-.73*insert,1.84,p)
    }else a=place(0,0,0,0,0,p)
    if(!w&&i===5)held={actor:a,object:mail,width:.336,height:0}
   }else if(i>=7&&i<=10){
    mail.position.set(i<9?(t-19)*.87:i===9?.17*ease(0,.83,local)-.36*ease(.83,1.2,local):-.19+2.66*u,1.384,.92)
    mail.rotation.z=i===9?-.36*Math.sin(14*(local-.83))*Math.exp(-5*Math.abs(local-.83)):.03*Math.sin(t*24)
   }else if(i>=11){
    let reaction=ease(25.47,26.45,t)
    const p=blend(pose('idle',t),pose('shock',t),reaction);p.head=.32*reaction;p.lean=-.17*reaction
    if(opt.secondary)p.nod+=.23*opt.secondary(t-25.47)
    place(0,0,-.69,0,.18,p,.96)
    const q=pose('carry',t);q.speed=0;q.nod=.13;q.head=-.28*reaction
    place(1,1,.69,0,0,q,-.83)
    mail.position.set(.69,1.18,.45);mail.rotation.z=.022*Math.sin(t*4);if(i>=12)crowd(7)
   }
   view=direct(b,x,mail.position,opt.camera!=='locked')
   if(i===6){view.eye.set(.43-.42*u,1.81,2.21-u*.72);view.focus.set(mail.position.x-.21,1.37,mail.position.z)}
   if(i===0)view.eye.z-=.43
   if(i===12||i===13){
    view.eye.z+=.65*(i===13?1:ease(0,1,u))
    view.focus.y-=.19*(i===13?1:ease(0,1,u))
   }
  }
  boxStand.visible=mode==='physics'
  sets.forEach(g=>g.visible=g===set)
  const focus=aim(camera,view,mode==='camera'?[new T.Box3(V(-2.28,0,-4.1),V(2.28,2.97,-1.93))]:[])
  for(let j=0;j<extras.length;j++){
   const m=extras[j],f=(t*.43+j*.618)%1,hit=i===9&&local>.78&&local<1.22
   m.rotation.z=0;m.visible=film
   if(hit){const a=j*2.4,r=(local-.78)*2.83;m.position.set(r*Math.cos(a),1.38+r*Math.sin(a),1.11);m.scale.set(.022,.094,.022);m.rotation.z=a}
   else if(i===4){m.position.set(train.position.x+1.5-f*.93,2.92+f*2.25,-3);m.scale.setScalar(.22+.39*f)}
   else {m.position.set(view.focus.x+Math.sin(j*82.24+t*.36)*3.7,f*4,.3-((j*37)%13)*.27);m.scale.setScalar(.012+.011*(j%3))}
  }
  let grip=[]
  if(held){
   held.actor.root.updateWorldMatrix(true,true)
   grip=held.actor.arms.map(({hand},j)=>{
    const handPos=hand.getWorldPosition(V()),goal=held.object.position.clone().add(V((2*j-1)*held.width,held.height,0))
    return [handPos.distanceTo(goal),handPos.project(camera).sub(goal.project(camera)).multiply(V(540,960,0)).length()]
   })
  }
  const evaluated=performance.now()
  const [main,post]=pipe.paint(opt.light||light,view.focus.x,view.override??focus,view.blur||0)
  return {feet:people[0]?.legs.map(l=>l.boot.getWorldPosition(V()).toArray()),t,i,main,post,rigMs,pms,evalMs:evaluated-start,grip,actors:people.length,
   state:[camera.matrixWorld.elements,mail.position.toArray(),mail.rotation.toArray().slice(0,3),...people.map(a=>[a.root.position.toArray(),a.arms[0].hand.position.toArray(),a.legs[0].boot.position.toArray()])]}
 }
 const boxStand=box(lab,iron,0,.16,.43,1.32,.32,.76)
 return {draw,inventory:assets.inventory,close(){
  scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
  assets.dispose();pipe.dispose();scene.clear();renderer.renderLists.dispose()
 }}
}
