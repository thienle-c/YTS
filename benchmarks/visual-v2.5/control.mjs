// V2 pilot control, new output only. Reuses the original RTX harness.
import fs from 'node:fs'
import {files} from '../visual-v2/tools/fixture.mjs'
import {assemble} from '../visual-v2/tools/final_fixture.mjs'
import {withRTX,decode} from '../visual-v2/tools/rtx_session.mjs'
const [run,label,fps='30',duration='4',offset='3']=process.argv.slice(2)
if(![run,label].every(s=>/^[\w-]+$/.test(s)))throw Error('run ID')
const main=assemble()
if(!label.startsWith('reference'))for(const file of ['story.js','benchmark.js','config.js']){
 files['/'+file]=fs.readFileSync('../../Stickman Skill/kit/example/dispatch/'+file,'utf8')
}
const root='runs/'+run+'/'+label
fs.mkdirSync(root);fs.mkdirSync(root+'/frames')
await withRTX(async({page,env,errors,verify})=>{
 const rows=[]
 const snap=f=>page.evaluate(t=>{
  renderFrame(t)
  return probe.renderer.domElement.toDataURL('image/jpeg',.965)
 },(+offset+f/+fps)*30)
 for(let i=0;i<12;i++)await snap(i)
 const start=performance.now()
 for(let f=0;f<Number(duration)*Number(fps);f++){
  const tick=performance.now(),img=decode(await snap(f)),write=performance.now()
  fs.writeFileSync(root+'/frames/f'+String(f).padStart(4,'0')+'.jpg',img)
  rows.push({wall:performance.now()-tick,io:performance.now()-write})
 }
 const seconds=(performance.now()-start)/1000
 await verify()
 fs.writeFileSync(root+'/metrics.json',JSON.stringify({env:{gpu:env.webgl.renderer},rows,seconds,errors,fps:+fps}))
 console.log(label,seconds)
},main)
