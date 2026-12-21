import {session} from './final_fixture.mjs'
import {base,config} from './fixture.mjs'
import {decode} from './rtx_session.mjs'
import fs from 'node:fs'
import path from 'node:path'
const candidate=process.env.MT_RC||'final'
if(candidate!=='final')throw Error(candidate)
const dest=path.join(base,'versions/v2.9-integrated',candidate,'out')
if(fs.existsSync(path.join(dest,'../manifest.json')))throw Error('sealed')
fs.mkdirSync(path.join(dest,'actions'),{recursive:true})
await session(async({page})=>{
 const contact=await page.evaluate(async cast=>{
  const {sample}=await import('/engine-v2/motion/cycles.mjs')
  const {cycles}=await import('/engine-v2/rig/solver.mjs')
  const {paint}=await import('/engine-v2/character/draw.mjs')
  const canvas=document.createElement('canvas')
  canvas.width=1800;canvas.height=1600
  const g=canvas.getContext('2d')
  // Measure the visible sole in the raster, independently of the IK target.
  const plate=document.createElement('canvas')
  plate.width=1200;plate.height=2000
  const ctx=plate.getContext('2d',{willReadFrequently:true})
  const report={}
  for(const action of ['walk','run','sprint','land']){
   const prev=[]
   report[action]=[]
   for(let f=0;f<90;f++){
    const {o,pose,x}=sample(action,f)
    ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,600,1000)
    paint(ctx,0,o,cast[0],'B',pose)
    pose.feet.forEach((foot,i)=>{
     if(!foot.contact){prev[i]=null;return}
     const [u,v]=pose.legs[i][2],center=Math.round(2*(u+(o.profile?13:i?13:-13)))
     const pixels=ctx.getImageData(center-72,Math.round((v+21)*2),144,12).data
     const xs=[]
     for(let j=0;j<pixels.length;j+=4){
      if(Math.abs(pixels[j]-192)<4&&Math.abs(pixels[j+1]-135)<4&&Math.abs(pixels[j+2]-85)<4)xs.push(center-72+(j/4)%144)
     }
     const world=xs.length?(Math.min(...xs)+Math.max(...xs)+1)/4*.00225+x:null
     const sample={f,i,world,rig:x+u*.00225,count:xs.length}
     if(prev[i]&&world!==null&&prev[i].world!==null){
      sample.ratio=Math.abs(world-prev[i].world)/(.00225*71)
      sample.rigRatio=Math.abs(sample.rig-prev[i].rig)/(.00225*71)
     }
     prev[i]=sample;report[action].push(sample)
    })
   }
  }
  window.actions=(f,debug=false)=>{
   g.fillStyle='#211a30';g.fillRect(0,0,1800,1600)
   cycles.forEach((action,i)=>{
    const id=i%3,{o,pose,prop,x}=sample(action,f,cast[id].seed)
    g.save();g.translate(i%6*300,Math.floor(i/6)*400)
    g.fillStyle='#f3e4cb';g.fillRect(4,4,292,354)
    g.fillStyle='white';g.textAlign='center';g.font='bold 22px Arial';g.fillText(action.toUpperCase(),150,388)
    g.beginPath();g.rect(4,4,292,354);g.clip()
    g.fillStyle='#cba773';for(let k=0;k<6;k++)g.fillRect(((k*60-(.32/.00225)*x)%360+360)%360,341,32,5)
    const fall=['fall','recover'].includes(action)
    const scale=fall?.215:.32
    g.translate(fall?78:150,fall?283:340);g.scale(scale,scale);g.translate(-300,-975)
    if(['sit','stand'].includes(action)){g.fillStyle='#944938';g.fillRect(158,875,224,100)}
    if(prop){g.fillStyle='#a96945';g.fillRect(prop[0]-74,prop[1]-61,148,122)}
    paint(g,id,o,cast[id],'B',pose)
    if(prop){g.fillStyle='#b47146';g.fillRect(prop[0]-58,prop[1]-60,116,120);g.strokeStyle='#3c2335';g.lineWidth=8;g.strokeRect(prop[0]-58,prop[1]-60,116,120)}
    if(debug&&['walk','run','sprint','land'].includes(action)){
     for(const [j,points] of pose.legs.entries()){
      g.beginPath();for(const [a,b] of points)g.lineTo(a,b)
      g.lineWidth=7;g.strokeStyle=pose.feet[j].contact?'#00deab':'#ff357f';g.stroke()
     }
    }
    g.restore()
   })
   return canvas.toDataURL('image/jpeg',.96)
  }
  return report
 },config.cast)
 fs.writeFileSync(path.join(dest,'../foot.json'),JSON.stringify(contact,null,2))
 fs.mkdirSync(path.join(dest,'stride'),{recursive:true})
 for(let f=0;f<90;f++){
  fs.writeFileSync(path.join(dest,'stride',String(f).padStart(3,'0')+'.jpg'),decode(await page.evaluate(f=>window.actions(f,true),f)))
  const data=await page.evaluate(f=>window.actions(f),f)
  fs.writeFileSync(path.join(dest,'actions',String(f).padStart(3,'0')+'.jpg'),decode(data))
 }
 console.log('24 actions x 90 samples')
})
