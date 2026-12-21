import {session} from './final_fixture.mjs'
import {base,config} from './fixture.mjs'
import {decode} from './rtx_session.mjs'
import fs from 'node:fs'
import path from 'node:path'
const root=path.join(base,'versions/pilot'),dir=path.join(root,'runtime/transitions')
fs.mkdirSync(dir,{recursive:true})
await session(async({page})=>{
 const actions=await page.evaluate(async cast=>{
  const {paint}=await import('/engine-v2/character/draw.mjs')
  const {sample}=await import('/engine-v2/motion/cycles.mjs')
  const {sequenceAt}=await import('/engine-v2/motion/transition.mjs')
  const {rig}=await import('/engine-v2/rig/solver.mjs')
  const {gripSites}=await import('/engine-v2/rig/grasp.mjs')
  const {T3:T,world,runtime,camera}=probe
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true})
  const canvasSize=(w,h)=>{canvas.width=w;canvas.height=h;g.fillStyle='#19172d';g.fillRect(0,0,w,h)}
  function tile(x,y,w,h,id,o,pose,label,prop,scale=.32){
   g.save();g.translate(x,y);g.fillStyle='#f7dfb7';g.fillRect(4,4,w-8,h-41)
   g.fillStyle='#ffd05e';g.font='bold 19px Arial';g.textAlign='center';g.fillText(label,w/2,h-10)
   g.translate(w/2-(o.previewShift||0),h-51-(o.rise||0))
   g.scale(scale,scale);g.translate(-300,-975)
   paint(g,id,o,cast[id],'B',pose)
   if(prop){g.fillStyle='#a65333';g.strokeStyle='#321b31';g.lineWidth=8;g.fillRect(prop[0]-56,prop[1]-55,112,110);g.strokeRect(prop[0]-56,prop[1]-55,112,110)}
   g.restore()
  }
  canvasSize(1500,1320)
  for(let id=0;id<3;id++)[-105,-90,-75,75,90,105].forEach((yaw,j)=>{
    const o={bodyYaw:yaw,headYaw:yaw,facial:true,expr:'neutral'}
    tile(250*j,440*id,250,440,id,o,rig(o),cast[id].name+'  '+yaw,null,.38)
  })
  const profile=canvas.toDataURL()
  const sequences=['idle walk run stop','idle jump land idle','idle fall recover idle','reach pickup carry drop','sit stand walk idle'].map(a=>a.split(' '))
  const bounds={}
  for(const name of ['recover','fall','push','pull','sit','stand','jump','land']){
   bounds[name]=[]
   for(let t=0;t<60;t++){
    const {pose,o}=sample(name,t)
    canvasSize(480,410);g.clearRect(0,0,480,410);g.save();g.translate(118,330);g.scale(.32,.32);g.translate(-300,-975)
    paint(g,0,o,cast[0],'B',pose);g.restore()
    const alpha=g.getImageData(0,0,480,410).data
    let l=480,r=0,top=410,b=0
    for(let j=3;j<alpha.length;j+=4)if(alpha[j]>100){
     const x=(j>>2)%480,y=Math.floor((j>>2)/480)
     l=Math.min(l,x);r=Math.max(r,x);top=Math.min(top,y);b=Math.max(b,y)
    }
    bounds[name].push([l,top,r,b])
   }
  }
  window.transitionFrame=f=>{
   canvasSize(1440,880)
   sequences.forEach((seq,i)=>{
    const {o,pose,prop}=sequenceAt(seq,f)
    const x=480*(i%3),y=440*Math.floor(i/3)
    const k=seq[Math.floor(f/42)]
    const fall=o.action==='fall'||o.action==='recover'
    const turn=fall?(o.action==='fall'?Math.min(o.time/30,1):1-Math.min(o.time/30,1)):0
    g.save();o.previewShift=turn*107;o.rise=turn*67
    tile(x,y,480,440,i%3,o,pose,seq.map(a=>a===k?a.toUpperCase():a).join('  >  '),prop)
    g.restore()
   })
   g.fillStyle='#ffd05e';g.font='bold 36px Arial';g.fillText('MINUTE TWIST',1020,605)
   g.fillStyle='#fff';g.font='22px Arial';g.fillText('TRANSITIONS   /   '+f+'   /   30 FPS',1020,655)
   return canvas.toDataURL('image/jpeg',.97)
  }
  const crate=world.getObjectByName('lift-prop'),parts=crate.children.slice()
  const shapes=[['small',.34,.23,.21],['large',.62,.38,.32],['book',.49,.29,.13],['bag',.39,.31,.17],['handles',.52,.24,.19]]
  const old=runtime.actors.bind(runtime)
  window.testId=0
  runtime.actors=(list,w,c)=>{
   const a=list[0].actor
   a.id=testId;a.outfit=cast[testId]
   return old(list,w,c)
  }
  window.propCase=(id,j)=>{
   window.testId=id
   const [name,w,h,z]=shapes[j]
   for(const obj of parts)obj.visible=false
   const group=new T.Group()
   const body=new T.BoxGeometry(w,h,z)
   const color=new T.MeshToonMaterial({color:[0xbe7747,0x94562f,0x952647,0x458477,0x4b6ca6][j]})
   const box=new T.Mesh(body,color)
   box.castShadow=true;box.position.y=h/2;group.add(box);crate.add(group)
   const trim=new T.MeshToonMaterial({color:0xfac055})
   function bar(x,y,z,a,b,c){
    const m=new T.Mesh(new T.BoxGeometry(a,b,c),trim);m.position.set(x,y,z);group.add(m)
   }
   if(j===2)bar(-.16,h/2,z/2,.03,h,.012)
   else if(j===3){bar(0,h+.08,0,.22,.038,.04);for(const s of [-1,1])bar(.1*s,h+.04,0,.03,.1,.04)}
   else if(j===4)for(const s of [-1,1])bar(.30*s,h*.51,0,.08,.052,.062)
   else bar(0,h*.72,z/2,w,.045,.03)
   crate.userData.grips=gripSites(w/2+(j===4?.08:0),h*.51,0)
   const samples=[]
   for(const f of [501,510,520,525,539]){
    renderFrame(f)
    samples.push(runtime.chains.map((c,k)=>{
      const surface=new T.Vector3(...c[2]);surface.x-=(k*2-1)*.054
      const goal=crate.localToWorld(new T.Vector3(...crate.userData.grips[k]))
      const distance=surface.distanceTo(goal)
      const px=surface.project(camera).sub(goal.project(camera)).multiply(new T.Vector3(540,960,0)).length()
      return {distance,px}
    }))
   }
   const image=probe.renderer.domElement.toDataURL()
   group.traverse(o=>o.geometry?.dispose());color.dispose();trim.dispose();crate.remove(group)
   return {image,id,name,samples}
  }
  window.actionFrame=f=>{
   canvasSize(1920,960)
   Object.keys(bounds).forEach((name,i)=>{
    const {pose,o}=sample(name,f)
    const shift=name==='fall'?Math.min(f/30,1):name==='recover'?1-Math.min(f/30,1):0
    o.previewShift=shift*107;o.rise=shift*67
    tile(480*(i%4),480*Math.floor(i/4),480,480,0,o,pose,name.toUpperCase())
   })
   return canvas.toDataURL('image/jpeg',.97)
  }
  return {profile,bounds}
 },config.cast)
 fs.writeFileSync(path.join(root,'out/profile.png'),decode(actions.profile))
 fs.writeFileSync(path.join(root,'bounds.json'),JSON.stringify(actions.bounds))
 const cases=[]
 for(let id=0;id<3;id++)for(let j=0;j<5;j++){
  const {image,...row}=await page.evaluate(([id,j])=>window.propCase(id,j),[id,j])
  fs.writeFileSync(path.join(root,'runtime',id+'-'+j+'.png'),decode(image));cases.push(row)
 }
 fs.writeFileSync(path.join(root,'props.json'),JSON.stringify(cases))
 console.log('props',cases.length)
 for(let i=0;i<60;i++)fs.writeFileSync(path.join(dir,'a'+i+'.jpg'),decode(await page.evaluate(f=>window.actionFrame(f),i)))
 for(let i=0;i<168;i++)fs.writeFileSync(path.join(dir,i+'.jpg'),decode(await page.evaluate(f=>window.transitionFrame(f),i)))
})
