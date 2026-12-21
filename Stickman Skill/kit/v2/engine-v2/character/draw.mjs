import {brush,ink} from './brush.mjs'
import {portrait} from './portrait.mjs'
export function basic(o){
 const k=Math.sin(6.283*(o.phase||0)),d=o.profile?115*k:(o.step||0)*115
 const arms=[],legs=[]
 for(const s of [-1,1]){
  const a=s<0?o.L:o.R
  const hand=a==='wave'||a==='cheek'?[300+215*s,330+35*Math.sin(o.wv||0)]:['point','reach'].includes(a)?[300+s*257,466]:a==='belly'?[300+84*s,576]:[300+s*(148-d*.55),647]
  arms.push([[300+s*90,470],[300+148*s,554],hand])
  legs.push([[300+s*55,679],[300+s*53+s*d*.55,809],[300+s*(60+d),940-Math.max(0,d*s*.6)]])
 }
 return {arms,legs,dy:0,dx:0}
}
export function paint(g,id,o,suit,style='B',rig=basic(o)){
 const {oval,path,line,tube,rect}=brush(g)
 const color=o.color||suit.tunic,skin=suit.skin,pants=suit.pants||'#443654'
 const w=({A:21,B:43,C:51}[style])*(suit.build||[1,1.22,.9][id%3])
 g.save()
 if(o.action==='fall'||o.action==='recover'){
    const u=Math.min(1,(o.time||0)/30),k=o.action==='fall'?u:1-u
    g.translate(300,970);g.rotate(k*1.46);g.translate(-300,-970)
 }
 const yaw=(o.bodyYaw||0)*Math.PI/180
 g.translate(300,975);g.scale(1,suit.height||1);g.translate(-300,-975)
 for(const [i,leg] of rig.legs.entries()){
  const [x,y]=leg[2]
  tube(leg,pants,w+9);tube(leg.slice(1),'#643b37',w)
  const s=o.profile?(o.direction||1):(i*2-1)*Math.cos(yaw)+Math.sin(yaw)
  g.save();g.translate(x,y);g.rotate(rig.feet?.[i]?.roll||0);g.translate(-x,-y)
  rect(x-32+13*s,y-16,71,46,20,suit.boots||'#503038',10)
  line([[x-27+13*s,y+24],[x+31+13*s,y+24]],'#c08755',6);g.restore()
 }
 function arm(i){
  const limb=rig.arms[i],s=i*2-1,[x,y]=limb[2],a=i?o.R:o.L
  tube(limb,skin,w*.74);tube(limb.slice(0,2),color,w)
  oval(...limb[1],w*.55,14,'#ffe8b5',6)
  if(a==='wave')for(let j=-1;j<=1;j++)tube([[x+j*12,y],[x+j*20,y-40+9*Math.abs(j)]],skin,10)
  if(a==='point')tube([[x,y],[x+s*31,y-4]],skin,13)
  if(a==='grip'){g.save();g.translate(x,y);g.rotate(o.wrist||0);rect(-33,-16,66,35,12,'#66382a',6);g.restore()}
  oval(x,y,24,24,skin,8);oval(x-s*17,y-10,11,13,skin,5)
  if(a==='grip'||a==='belly'||a==='fist')for(const j of [0,9])line([[x-4,y+j],[x+17,y+j]],ink,3)
 }
 const far=Math.sin(yaw)>.4&&o.R!=='grip'&&o.R!=='point'?1:0
 if(!o.worldArms)arm(far)
 g.save()
 g.translate(300+rig.dx,rig.dy);g.rotate((o.tilt||0)*.006);g.translate(-300,0)
 g.translate(300,0);g.scale((suit.build||[1,1.22,.88][id%3])*(1-.26*Math.abs(Math.sin(yaw)))*(style==='A'?.79:1),1);g.translate(-300,0)
 rect(257,378,86,92,23,skin,10)
 if(suit.backpack)rect(147,451,80,213,26,'#7d4841',9)
 path('M201 462 Q214 431 272 422 L328 422 Q390 432 399 462 L389 578 L418 695 Q300 721 182 695 L211 578Z',color,12)
 path('M208 475 Q232 572 269 591 L237 695 L188 690 L216 578Z M361 640 L391 679 L365 669Z','#37173550',0)
 rect(193,591+(o.clothLag||0),214,42,11,suit.belt||'#673839',9)
 g.save();g.translate(300+50*Math.sin(yaw),0);g.scale(Math.max(.001,Math.cos(yaw)),1);g.translate(-300,0)
 if(Math.cos(yaw)>.04)path('M193 455 L258 420 L300 470 L342 420 L407 455 L354 497 L300 473 L247 497Z','#fff0c8',8)
 if(Math.cos(yaw)>.01){
 g.save()
 line([[300,481],[300,596]],'#43253a',5)
 for(const y of [508,555])oval(316,y,9,9,'#ffce66',4)
 rect(190,590,220,44,9,suit.belt||'#5c3339',9);rect(273,585,54,53,8,'#f6bc54',7)
 if(suit.bag||suit.cap){g.translate(o.bagLag||0,0);line([[375,466],[217,643]],'#603235',25);rect(172,591,98,89,14,'#a85a39',9);line([[183,620],[256,620]],ink,6)}
 g.restore()
 }
 g.restore()
 if(Math.cos(yaw)<=0){rect(201,586,198,39,11,'#643d40',9);if(suit.backpack)rect(202,464,192,178,26,'#a3613e',10)}
 oval(300,429,78,18,'#35142e56',0)
 g.restore()
 if(!o.worldArms)arm(1-far)
 portrait(g,id,{...o,bob:(o.bob||0)+rig.dy},suit,style)
 g.restore()
}
