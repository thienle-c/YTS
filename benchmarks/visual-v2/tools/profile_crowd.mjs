// Separate diagnostic pass. Attribute JS submission and synchronized GPU work independently.
import {files} from './fixture.mjs'
import {save,decode,withRTX} from './rtx_session.mjs'
const edits=[
  ['if (key === this.key) return; this.key = key;',
   'const hit=measure("keyCompare",()=>key===this.key); sample[hit?"hits":"misses"]++; if(hit)return; this.key=key;'],
  ['const c = getCard(i);','const c = measure("lookup",()=>getCard(i));'],
  ['c.draw(a.key, a.draw);','measure("cardTotal",()=>c.draw(a.key,a.draw));'],
  ['fn(p); this.t.needsUpdate = true;','measure("canvasDraw",()=>fn(p)); measure("markTexture",()=>{this.t.needsUpdate=true});'],
  ['const S = shotAt(f), L = lightFor(S, f), C = camAt(f);',
   'const [S,L,C]=measure("plan",()=>{const s=shotAt(f);return [s,lightFor(s,f),camAt(f)]});'],
  ['const W_ = worldAt(f); worldState(W_, f);','const W_ = measure("world",()=>{const s=worldAt(f);worldState(s,f);return s});'],
  ['drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);',
   'drawActors(measure("actors",()=>[...actorsAt(f,T),...fxAt(f,T)]),camera);'],
  ['const D = dofAt(f);','const D = measure("dofAt",()=>dofAt(f));']
]
let main=files['/main.js']
for(const [source,edit] of edits){
  if(!main.includes(source))throw Error(source)
  main=main.replace(source,edit)
}
main+='\nconst measure=(k,fn)=>{const t=performance.now(),v=fn();sample[k]=(sample[k]||0)+performance.now()-t;return v};'
await withRTX(async({page,env,warnings,errors})=>{
  await page.evaluate(()=>{
    const {renderer,rtColor,rtNd,rtInk}=probe,gl=renderer.getContext()
    const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
    const debug=gl.getExtension('WEBGL_debug_shaders')
    window.programWarnings=[]
    let pass
    const log=gl.getProgramInfoLog.bind(gl)
    gl.getProgramInfoLog=program=>{
      const msg=log(program)
      if(msg?.includes('X3595')){
        const details=gl.getAttachedShaders(program).map(s=>{
          const translated=debug?.getTranslatedShaderSource(s)||''
          const src=gl.getShaderSource(s)
          return {kind:gl.getShaderParameter(s,gl.SHADER_TYPE),translated:translated.split('\n').slice(54,70),
            lines:src.split('\n').map((v,i)=>[i+1,v]).filter(([,v])=>/texture2D|for\s*\(|coc\(/.test(v)).slice(-18)}
        })
        programWarnings.push({pass,msg,details})
      }
      return msg
    }
    function measure(k,fn){
      const start=performance.now(),value=fn()
      sample[k]=(sample[k]||0)+performance.now()-start
      return value
    }
    for(const method of ['texImage2D','texSubImage2D','generateMipmap']){
      const original=gl[method].bind(gl)
      gl[method]=(...args)=>{
        sample[method+'Calls']=(sample[method+'Calls']||0)+1
        return measure(method,()=>original(...args))
      }
    }
    const shadow=renderer.shadowMap.render.bind(renderer.shadowMap)
    renderer.shadowMap.render=(...args)=>measure('shadowJS',()=>shadow(...args))
    const render=renderer.render.bind(renderer)
    let queries=[]
    renderer.render=(...args)=>{
      const target=renderer.getRenderTarget()
      pass=target===rtColor?'color':target===rtNd?'nd':target===rtInk?'ink':'dof'
      if(ext){
        const q=gl.createQuery()
        gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
        queries.push([pass,q])
      }
      const result=measure(pass+'JS',()=>render(...args))
      if(ext)gl.endQuery(ext.TIME_ELAPSED_EXT)
      return result
    }
    const buf=new Uint8Array(1080*1920*4)
    window.profile=async f=>{
      window.sample={f,hits:0,misses:0}
      queries=[]
      if(ext)gl.getParameter(ext.GPU_DISJOINT_EXT)
      measure('renderJS',()=>window.renderFrame(f))
      measure('readPixels',()=>gl.readPixels(0,0,1080,1920,gl.RGBA,gl.UNSIGNED_BYTE,buf))
      const data=measure('jpegCanvas',()=>gl.canvas.toDataURL('image/jpeg',.96))
      const ready=performance.now()
      let disjoint=false
      for(const [key,q] of queries){
        while(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)&&performance.now()-ready<1500)
          await new Promise(r=>setTimeout(r,2))
        disjoint=disjoint||gl.getParameter(ext.GPU_DISJOINT_EXT)
        if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){
          const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
          if(ms>0&&Number.isFinite(ms))sample[key+'GPU']=ms
        }
        gl.deleteQuery(q)
      }
      if(disjoint)for(const [key] of queries)delete sample[key+'GPU']
      if(gl.getError()||gl.isContextLost())throw Error('WebGL error '+f)
      sample.disjoint=disjoint
      sample.queryWait=performance.now()-ready
      return {data,sample}
    }
  })
  const rows=[]
  for(const f of [359,360,361,362,365,370,375,380,385,390,395,400,405,410,415,419]){
    const t=performance.now()
    const {data,sample}=await page.evaluate(n=>window.profile(n),f)
    const end=performance.now()
    decode(data)
    sample.decode=performance.now()-end
    sample.roundTrip=end-t
    sample.residual=sample.roundTrip-sample.renderJS-sample.readPixels-sample.jpegCanvas-sample.queryWait
    if(f>362)rows.push(sample)
    console.log(f,sample.misses,sample.renderJS,sample.readPixels,sample.colorGPU)
  }
  const shaders=await page.evaluate(()=>programWarnings)
  save('crowd',{env,rows,errors,warnings,shaders})
},main)
