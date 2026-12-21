import {session} from './v2_fixture.mjs'
import {base,config} from './fixture.mjs'
import {decode} from './rtx_session.mjs'
import fs from 'node:fs'
import path from 'node:path'
const candidate=process.env.MT_RC||'rc2'
if(!/^rc[0-9]+$/.test(candidate))throw Error(candidate)
const dest=path.join(base,'versions/v2.9-integrated',candidate,'out')
if(fs.existsSync(path.join(dest,'../manifest.json')))throw Error('sealed')
fs.mkdirSync(path.join(dest,'actions'),{recursive:true})
await session(async({page})=>{
 await page.evaluate(async cast=>{
  const {sample}=await import('/engine-v2/motion/cycles.mjs')
  const {cycles}=await import('/engine-v2/rig/solver.mjs')
  const {paint}=await import('/engine-v2/character/draw.mjs')
  const canvas=document.createElement('canvas')
  canvas.width=1800;canvas.height=1600
  const g=canvas.getContext('2d')
  window.actions=f=>{
   g.fillStyle='#211a30';g.fillRect(0,0,1800,1600)
   cycles.forEach((action,i)=>{
    const id=i%3,{o,pose,prop,x}=sample(action,f,cast[id].seed)
    g.save();g.translate(i%6*300,Math.floor(i/6)*400)
    g.fillStyle='#f3e4cb';g.fillRect(4,4,292,354)
    g.fillStyle='white';g.textAlign='center';g.font='bold 22px Arial';g.fillText(action.toUpperCase(),150,388)
    g.beginPath();g.rect(4,4,292,354);g.clip()
    g.fillStyle='#cba773';for(let k=0;k<6;k++)g.fillRect(((k*60-150*x)%360+360)%360,341,32,5)
    const fall=['fall','recover'].includes(action)
    const scale=fall?.215:.32
    g.translate(fall?78:150,fall?283:340);g.scale(scale,scale);g.translate(-300,-975)
    if(['sit','stand'].includes(action)){g.fillStyle='#944938';g.fillRect(158,875,224,100)}
    if(prop){g.fillStyle='#a96945';g.fillRect(prop[0]-74,prop[1]-61,148,122)}
    paint(g,id,o,cast[id],'B',pose)
    if(prop){g.fillStyle='#b47146';g.fillRect(prop[0]-58,prop[1]-60,116,120);g.strokeStyle='#3c2335';g.lineWidth=8;g.strokeRect(prop[0]-58,prop[1]-60,116,120)}
    g.restore()
   })
   return canvas.toDataURL('image/jpeg',.96)
  }
 },config.cast)
 for(let f=0;f<48;f++){
  const data=await page.evaluate(f=>window.actions(f),f)
  fs.writeFileSync(path.join(dest,'actions',String(f).padStart(3,'0')+'.jpg'),decode(data))
 }
 console.log('24 actions x 48 samples')
})
