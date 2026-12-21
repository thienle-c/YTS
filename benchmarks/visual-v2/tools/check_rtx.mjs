import fs from 'node:fs'
import path from 'node:path'
import {dir,save,withRTX,decode} from './rtx_session.mjs'
import {base,config,frames,sha} from './fixture.mjs'

const orders=JSON.parse(fs.readFileSync(path.join(base,'diagnostics/gpu/run-02/settings.json'))).orders
const dest=path.join(dir,'.cache','repeat')
await withRTX(async({page,env,errors,warnings})=>{
  const prev=JSON.parse(fs.readFileSync(path.join(dir,'environment.json')))
  for(const k of ['chrome','node','smi','playwright','generated']){
    if(k!=='smi'&&env[k]!==prev[k])throw Error('Environment drift '+k)
  }
  if(env.webgl.renderer!==prev.webgl.renderer||env.smi.split(',')[1]!==prev.smi.split(',')[1])throw Error('GPU change')
  const records=[]
  for(const [i,order] of orders.entries()){
    const folder=path.join(dest,String(i))
    fs.mkdirSync(folder,{recursive:true})
    for(const f of order){
      const {png,state}=await page.evaluate(async f=>{
        const story=await import('./story.js'),T=await import('./toon.js')
        window.renderFrame(f)
        const {renderer,scene,cards,camera}=probe,gl=renderer.getContext()
        const png=gl.canvas.toDataURL()
        if(gl.isContextLost()||gl.getError())throw Error('Context lost')
        const world=[],materials=[]
        scene.traverseVisible(o=>{
          if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('Nonfinite')
          world.push([o.type,o.matrixWorld.elements])
          if(o.isMesh){
            if(!o.material||!o.geometry)throw Error('Missing object or material')
            materials.push([o.geometry.uuid,o.material.uuid,o.material.map?.uuid,o.material.opacity,o.material.color?.getHex()])
          }
        })
        const actors=story.actorsAt(f,T),fx=story.fxAt(f,T)
        const visible=cards.filter(c=>c.mesh.visible)
        if(actors.length+fx.length!==visible.length||actors.length!==[1,1,1,2,1,1,30,1,2,3][Math.floor(f/60)])
          throw Error('Missing actor')
        return {png,state:{camera:camera.matrixWorld.elements,projection:camera.projectionMatrix.elements,
          world,materials,pose:visible.map(c=>c.key),animation:[story.worldAt(f),story.camAt(f),story.dofAt(f),actors,fx]}}
      },f)
      fs.writeFileSync(path.join(folder,f+'.png'),decode(png),{flag:'wx'})
      records.push({i,f,hashes:Object.fromEntries(Object.entries(state).map(([k,v])=>[k,sha(JSON.stringify(v))]))})
    }
    console.log('Order',i,'done')
  }
  save('repeat',{env,records,orders,errors,warnings})
  const savePose=(name,data)=>fs.writeFileSync(path.join(dir,'stills',name),decode(data),{flag:'wx'})
  const ref=await page.evaluate(async()=>{
    const {paintActor}=await import('./story.js'),T=await import('./toon.js')
    const {config}=await import('./config.js')
    const result=[]
    for(let id=0;id<3;id++){
      const poses=[{}, {expr:'grin'}, {expr:'stern'}, {expr:'shock'}, {expr:'nervous'}, {blink:1},
        {step:.25},{profile:id===0,phase:.12,step:.2,tilt:9,R:'hip'},{R:'reach'},{L:'belly',R:'belly'}]
      for(const [index,o] of poses.entries()){
        const c=document.createElement('canvas');c.width=1200;c.height=2000
        const g=c.getContext('2d');g.scale(2,2)
        const p=new T.Pen(g)
        paintActor(p,T,id,{seed:config.cast[id].seed,...o})
        if(index===9){
          p.rot=null
          p.poly([[212,477],[388,477],[388,605],[212,605]],'#ac7646',10)
          for(const x of [228,372])p.stroke([[x,482],[x,600]],14,'#64412c')
        }
        result.push(c.toDataURL())
      }
    }
    return result
  })
  ref.forEach((data,i)=>savePose('pose'+i+'.png',data))

  for(const light of ['golden','twist','mono']){
    const image=await page.evaluate(light=>{
      window.previewLight=light
      window.renderFrame(30)
      return probe.renderer.domElement.toDataURL()
    },light)
    savePose(light+'.png',image)
  }
  console.log('RTX poses and lighting complete')
})
