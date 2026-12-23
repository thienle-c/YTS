import * as T from 'three'
import {chain} from './grasp.mjs'
import {stride,clamp,laneOffset} from './motion.mjs'
const V=(...v)=>new T.Vector3(...v),up=V(0,1,0)
export const cast=[
 ['Mara','#148683','#bf714b','#432337','#353458'],
 ['Guard','#a62940','#ffbe92','#344363','#3d3450'],
 ['Hero','#2169af','#f8ae75','#713436','#60314a'],
 ['Villager','#eca233','#915138','#301f37','#384667']]
const ink='#29192f',gold='#ffbb45',white='#fff4dc'
export function actor(parent,id,make,seed=1){
 const [name,coat,skin,hair,pants]=cast[id],root=new T.Group()
 parent.add(root);root.name=name
 const bone=(o,n,x=0,y=0,z=0)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);o.add(g);return g}
 const ball=(o,n,c,x,y,z,w,h,d)=>make(o,'orb',c,[x,y,z],[w,h,d],n)
 const box=(o,n,c,x,y,z,w,h,d)=>make(o,'box',c,[x,y,z],[w,h,d],n)
 const pelvis=bone(root,'pelvis'),spine=bone(pelvis,'spine'),chest=bone(spine,'chest',0,.46),neck=bone(chest,'neck',0,.1),head=bone(neck,'head',0,.295)
 ball(spine,'torso',coat,0,.248,0,.52,.67,.38)
 ball(spine,'belt',ink,0,.097,0,.534,.125,.399)
 box(spine,'buckle',gold,0,.098,.21,.127,.094,.035)
 ball(neck,'collar',white,0,-.042,0,.32,.148,.328)
 ball(neck,'throat',skin,0,.028,0,.19,.2,.18)
 const bag=bone(chest,'satchel',-.224,-.025,.153)
 if(!id){
  const strap=box(spine,'strap','#703131',0,.31,.203,.062,.593,.042);strap.rotation.z=-.74
  box(bag,'bag','#a4422c',-.038,-.36,0,.247,.242,.176)
  box(bag,'flap','#e3803a',-.038,-.31,.091,.25,.106,.038)
  box(bag,'snap',gold,-.038,-.365,.126,.054,.078,.03)
 }
 ball(head,'face',skin,0,0,0,.81,.744,.725)
 ball(head,'backHair',hair,0,.041,-.137,.843,.767,.624)
 const fringe=bone(head,'hair')
 ball(fringe,'crown',hair,0,.266,-.014,.84,.35,.714)
 for(let j=0;j<4;j++){
  const x=(j-1.55)*.16
  const lock=ball(fringe,'frontHair',hair,x,.243+.048*Math.sin(j*2+id),.232-.66*x*x,.343,.172,.255)
  lock.rotation.z=.38
 }
 if(id===1||id===3){
  const c=id===1?'#42557a':'#a84930'
  ball(head,'hat',c,0,.323,0,.93,.43,.88)
  ball(head,'brim',id===1?gold:ink,0,.223,.035,.979,.097,.94)
  if(id===1)ball(head,'badge',gold,0,.35,.414,.134,.145,.074)
 }
 if(!id){
  ball(fringe,'bun',hair,-.192,.254,-.386,.39,.389,.379)
  ball(fringe,'ribbon',gold,-.242,.337,-.299,.219,.139,.19)
 }
 const eyes=[],arms=[],legs=[]
 const mouth=ball(head,'mouth',ink,0,-.163,.329,.127,.025,.035)
 ball(head,'nose',skin,0,-.062,.359,.101,.086,.135)
 for(const side of [-1,1]){
  const x=side*.157,eye=bone(head,'eyeSocket',x,.012,.326)
  eye.rotation.y=side*.39
  ball(head,'ear',skin,side*.394,-.035,.029,.144,.178,.116)
  ball(head,'earIn','#c0634c',side*.435,-.036,.018,.067,.102,.063)
  ball(eye,'sclera',white,0,0,0,.167,.152,.05)
  const pupil=ball(eye,'pupil',ink,0,0,.029,.092,.126,.04)
  ball(pupil,'glint',white,.16,.203,.459,.29,.222,.21)
  const brow=ball(head,'brow',ink,x,.121,.318,.182,.042,.056);brow.rotation.y=side*.38
  eyes.push({eye,pupil,brow,side})
  const shoulder=bone(chest,'shoulder'+side,side*.214,-.017,0)
  const limb=(label,c,r)=>ball(root,label+side,c,0,0,0,r,1,r)
  arms.push({shoulder,upper:limb('sleeve',coat,.159),lower:limb('forearm',skin,.118),hand:limb('hand',skin,.159),cuff:limb('cuff',white,.151)})
  const boot=bone(root,'foot'+side)
  ball(boot,'boot',ink,0,0,.039,.19,.17,.302)
  const toe=bone(boot,'toe',0,-.027,.125)
  ball(toe,'sole','#763934',0,0,-.061,.196,.096,.303)
  legs.push({boot,toe,thigh:limb('thigh',pants,.172),shin:limb('shin',pants,.15)})
 }
 function link(m,a,b){m.position.lerpVectors(a,b,.5);m.scale.y=a.distanceTo(b)+m.scale.x*.61;m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())}
 function update(t,p,sim,look=0){
  const breath=.012*Math.sin(t*4.1+seed)
  const gait=Math.abs(p.speed)>.1?.035*Math.cos(t*Math.PI/(Math.abs(p.speed)>2?.24:.38)):0
  pelvis.position.y=.757-p.bend+p.up+gait+breath
  spine.rotation.set(p.lean,.072*sim.s,.024*sim.s)
  spine.scale.y=1+breath-.065*p.bend
  chest.rotation.y=.09*sim.s+look*.15
  head.rotation.set(p.nod+.025*Math.sin(t*4.1+seed-.4),p.head+look*.36,-.048*sim.s)
  fringe.rotation.z=.044*sim.s;bag.rotation.x=-.18*sim.s
  mouth.scale.y=p.open+.011
  for(const {eye,pupil,brow,side} of eyes){
   eye.scale.y=p.eye*Math.max(.065,clamp(Math.abs(((t+seed*.47)%3.14)-1.5)*14))
   pupil.position.x=.027*look;brow.rotation.z=side*(p.brow+.064);brow.position.y=.124-.045*p.brow
  }
  root.updateWorldMatrix(true,true)
  for(let i=0;i<2;i++){
   const side=2*i-1,a=arms[i],l=legs[i]
   const start=root.worldToLocal(a.shoulder.getWorldPosition(V()))
   const goal=V(...p.arms[i])
   if(Math.abs(goal.x)<.27&&goal.z<.21)goal.z=.235
   const [s,e,h]=chain(T,start,goal,side,.316)
   link(a.upper,s,e);link(a.lower,e,h)
   a.cuff.position.copy(e);a.cuff.scale.y=.111
   a.hand.position.copy(h);a.hand.scale.y=.174
   const [z,lift]=stride(t,p.speed,side)
   const hip=V(side*.12,pelvis.position.y,0),ankle=V(side*.14+(p.laneYaw?z*Math.cos(p.laneYaw):0),.103+lift+Math.max(0,p.up-.03),p.laneYaw?z*Math.sin(p.laneYaw):z)
   if(p.sideStep){
    const u=clamp((t-(i===1?1.25:1.97))/(i===1?.72:.73))
    ankle.x+=p.sideStep[i]
    ankle.y+=.088*Math.sin(Math.PI*u)
   }
   if(p.lane){
    const drift=laneOffset(t,p.speed,side,p.lane)
    ankle.x-=Math.sin(p.laneYaw)*drift
    ankle.z+=Math.cos(p.laneYaw)*drift
   }
   const delta=ankle.clone().sub(hip),len=delta.length()
   const knee=hip.clone().lerp(ankle,.5).addScaledVector(V(0,delta.z,-delta.y).normalize(),Math.sqrt(Math.max(0,.391**2-len**2/4)))
   link(l.thigh,hip,knee);link(l.shin,knee,ankle);l.boot.position.copy(ankle);l.toe.rotation.x=.9*lift
  }
 }
 return {root,update,head,arms,legs}
}
