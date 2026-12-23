import {library,selection} from './scenes.mjs'
import {sample,secondary} from './timeline.mjs'
import {pen} from './ink.mjs'
import {createMachine} from './machine.mjs'
import {create as original} from '../world.mjs'
import {paint} from './graphics.mjs'

export async function create(renderer,opt){
 const name=opt.mode.slice(3),film=name==='film',gallery=name==='library'
 const id=film?0:selection[name]??Number(name)
 if(!gallery&&!library[id])throw Error('Unknown explainer '+name)
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1920
 const ctx=canvas.getContext('2d',{alpha:false})
 // Isolate vector rasterization from WebGL readbacks and context history.
 const vectors=gallery||id>1?new OffscreenCanvas(1080,1920):null
 const cpu=vectors?.getContext('2d',{willReadFrequently:true,alpha:false})
 const w=film?await original(renderer,{...opt,mode:'story',secondary}):null
 const spec=opt.spec??library[id]
 const machine=gallery||id<=1?await createMachine(renderer,opt,spec??library[0]):null
 function draw(timeSeconds){
  if(film&&(timeSeconds<15||timeSeconds>=23)){
   const data=w.draw(timeSeconds,'story')
   ctx.drawImage(renderer.domElement,0,0)
   return data
  }
  const index=gallery?Math.min(library.length-1,Math.floor(timeSeconds)):id
  const cfg=gallery?library[index]:spec
  const local=gallery?(timeSeconds-index)*cfg.durationSeconds:film?timeSeconds-15:timeSeconds
  const target=index<=1?ctx:cpu
  if(target===cpu)cpu.reset()
  const frame=sample(cfg,local),ink=pen(target,cfg)
  const start=performance.now()
  target.save()
  const result=index<=1?machine.draw(frame,ink,film,cfg):paint(frame,ink,cfg)
  target.restore()
  if(target===cpu)ctx.putImageData(cpu.getImageData(0,0,1080,1920),0,0)
  return {...result,t:timeSeconds,i:index,evalMs:performance.now()-start,actors:0,layout:ink.report()}
 }
 return {canvas,draw,inventory:machine?.inventory??{clips:[]},close(){
  if(vectors)vectors.width=vectors.height=1
  machine?.close();w?.close();canvas.width=canvas.height=1
 }}
}
