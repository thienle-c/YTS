import {session} from './final_fixture.mjs'
import {base,config} from './fixture.mjs'
import {decode} from './rtx_session.mjs'
import fs from 'node:fs'
const candidate='final'
if(candidate!=='final')throw Error('Invalid candidate')
import path from 'node:path'
const dest=path.join(base,'versions/v2.9-integrated',candidate,'out')
fs.mkdirSync(dest,{recursive:true})
await session(async({page,errors})=>{
 const result=await page.evaluate(async cast=>{
  const {paint}=await import('/engine-v2/character/draw.mjs')
  const {emotions}=await import('/engine-v2/expressions/face.mjs')
  const {rig,cycles}=await import('/engine-v2/rig/solver.mjs')
  const {orient}=await import('/engine-v2/rig/facing.mjs')
  const {mark,marks}=await import('/engine-v2/effects/marks.mjs')
  const entries={}
  const {variant}=await import('/engine-v2/core/runtime.mjs')
  const pose={Neutral:{},Happy:{expr:'happy'},Angry:{expr:'angry'},Shocked:{expr:'shocked'},Confused:{expr:'confused'},Blink:{blink:1},Walk:{action:'walk',phase:.08,bodyYaw:55,headYaw:49},Run:{action:'run',phase:.28,bodyYaw:82,headYaw:78,expr:'determined'},Reach:{action:'reach',R:'reach',time:28},Hold:{L:'belly',R:'belly'}}
  function sheet(name,title,items,n,face=false){
   const c=document.createElement('canvas'),w=face?290:230,h=face?300:402
   c.width=w*n;c.height=96+Math.ceil(items.length/n)*h
   const g=c.getContext('2d')
   g.fillStyle='#19192e';g.fillRect(0,0,c.width,c.height)
   g.fillStyle='#ffd478';g.font='bold 32px Arial';g.fillText('MINUTE TWIST    /    '+title,24,58)
   for(const [i,{id=0,o={},style='B',label,fx,suit}] of items.entries()){
    g.save();g.translate(i%n*w,96+Math.floor(i/n)*h)
    g.fillStyle=['#ffead3','#d5e8ed','#f7dbb4'][id];g.fillRect(4,0,w-8,h-41)
    g.fillStyle='white';g.textAlign='center';g.font='bold 18px Arial';g.fillText(label,w*.5,h-14)
    g.beginPath();g.rect(4,0,w-8,h-41);g.clip()
    const scale=face?.57:.344
    g.translate(w/2-300*scale,6);g.scale(scale,scale)
    if(fx)mark(g,fx,.4)
    else {
     paint(g,id,{...o,facial:true},suit||cast[id],style,rig(o))
     if(label.endsWith('Hold')){
       g.fillStyle='#c0854a';g.strokeStyle='#321b31';g.lineWidth=9
       g.fillRect(233,519,134,119);g.strokeRect(233,519,134,119)
     }
    }
    g.restore()
   }
   entries[name]=c.toDataURL('image/jpeg',.96)
  }
  for(const style of ['A','B','C'])sheet('style_'+style,'DESIGN '+style,cast.flatMap(({name},id)=>Object.entries(pose).map(([label,o])=>({label:name+' / '+label,o,id,style}))),10)
  sheet('character_comparison','PROPORTIONS',cast.flatMap(({name},id)=>['A','B','C'].map(style=>({id,style,label:name+' / '+style,o:{expr:'smug'}}))),3)
  sheet('character_turnaround','24 DIRECTIONS',cast.flatMap(({name},id)=>Array.from({length:24},(_,i)=>i<=12?i*15:i*15-360).map(y=>({id,label:name+' / '+y,o:{bodyYaw:y,headYaw:y}}))),8)
  sheet('eight','EIGHT DIRECTIONS',cast.flatMap(({name},id)=>Array.from({length:8},(_,i)=>({id,label:name+' '+i*45,o:{bodyYaw:i*45,headYaw:i*45}}))),8)
  sheet('expression_library','EXPRESSIONS',Object.keys(emotions).map(expr=>({label:expr,o:{expr}})),5,true)
  sheet('emotion_transition','DELAYED REACTION',Array.from({length:10},(_,i)=>({id:1,label:'F'+i,o:{expr:'shocked',from:'deadpan',mix:i/9}})),5,true)
  sheet('head_turn','HEAD TURN',Array.from({length:9},(_,i)=>({label:String(20*i-80),o:{headYaw:20*i-80}})),9,true)
  sheet('camera_orbit','CAMERA RELATIVE',Array.from({length:12},(_,i)=>{
    const a=i*Math.PI/6
    return {label:'Orbit '+30*i,o:orient({},{x:0,y:0,z:0},{pos:[5*Math.sin(a),1,5*Math.cos(a)]})}
  }),6)
  sheet('motion_library','ACTIONS',cycles.map((action,i)=>({id:i%3,label:action,o:{action,time:17,phase:.21,bodyYaw:33,headYaw:31}})),6)
  sheet('vfx_library','ACCENTS',marks.map(fx=>({label:fx,fx})),5)
  sheet('variants','12 FACES',Array.from({length:12},(_,i)=>({id:i%3,suit:variant(cast[i%3],i),label:'Cast '+(i+1)})),6)
  for(let id=0;id<3;id++)sheet('expressions'+id,cast[id].name,[0,45,90].flatMap(headYaw=>Object.keys(emotions).map(expr=>({id,label:expr+' '+headYaw,o:{expr,headYaw}}))),10,true)
  window.turn=f=>{
    const y=f<180?f*2:(360-f)*2
    sheet('frame','TURN',cast.map(({name},id)=>({id,label:name,o:{bodyYaw:y,headYaw:y}})),3)
    return entries.frame
  }
  return entries
 },config.cast)
 for(const [key,data] of Object.entries(result))fs.writeFileSync(path.join(dest,key+'.jpg'),decode(data))
 const folder=path.join(dest,'turn')
 fs.mkdirSync(folder,{recursive:true})
 for(let i=0;i<360;i++)fs.writeFileSync(path.join(folder,String(i).padStart(3,'0')+'.jpg'),decode(await page.evaluate(i=>window.turn(i),i)))
})
