import {brush,ink} from '../character/brush.mjs'
// eye aperture, brow slope, brow height, smile, mouth aperture, asymmetry, gaze
export const emotions={
 neutral:[.8,0,0,0,0,0,0],happy:[.04,0,4,1,.4,0,0],laugh:[0,0,12,1,1,0,0],
 angry:[.64,18,-6,-.48,.09,0,0],sad:[.77,-16,1,-.7,.01,0,-.3],shocked:[1.34,0,16,0,.92,0,0],
 confused:[.82,-4,8,-.1,.2,16,.26],suspicious:[.47,9,-4,0,0,13,-.93],fear:[1.12,-13,10,-.42,.51,0,.64],
 panic:[1.24,-12,10,-.6,1,5,0],proud:[.22,1,12,.7,0,0,0],annoyed:[.34,7,-5,-.35,0,5,.8],
 determined:[.68,12,0,.14,0,0,0],exhausted:[.3,-7,-6,-.1,.43,0,0],embarrassed:[.76,-9,4,.2,0,5,.86],
 disappointed:[.5,-11,1,-.54,0,1,-.5],smug:[.53,2,0,.57,0,13,.8],deadpan:[.38,0,-3,0,0,0,0],
 thinking:[.7,-3,2,.05,.09,13,.89],relief:[0,-5,1,.44,.29,0,0]}
const alias={grin:'happy',smile:'happy',shock:'shocked',stern:'angry',nervous:'confused'}
const vector=name=>emotions[alias[name]||name]||emotions.neutral
export function animate(o){
 const from=vector(o.from),to=vector(o.expr),u=Math.min(1,Math.max(0,o.mix??1))
 if(u===1)return to
 return to.map((v,i)=>from[i]+(v-from[i])*u*u*(3-2*u))
}
export function expression(g,o,v){
 const {oval,path,line}=brush(g)
 const [eye,slope,raise,smile,open,asym,gaze]=animate(o)
 const look=o.look??gaze
 if(o.expr==='embarrassed')for(const s of [-1,1])oval(73*s,59,32,13,'#e2535a99',0)
 if(o.expr==='panic')oval(-58,57,8,14,'#b2edf8',3)
 const h=Math.max(.05,eye*(1-(o.blink||0)))
 for(const s of [-1,1]){
  const x=s*60*(1-.44*v.side)
  g.save();g.translate(x,20)
  if(s*v.sin>0){
    g.globalAlpha*=Math.max(0,Math.min(1,(.94-v.side)*8))
    g.scale(Math.max(.5,1-.62*v.side**3),1)
  }
  const y=Math.max(-77,-51-raise+s*asym*.56)
  line([[-24,y+s*slope],[2,y-3],[24,y-s*slope]],ink,11)
  if(h<.14)path('M-23 7 q23 '+(smile>0?-30:9)+' 46 0',null,10)
  else{
    const w=27+6*h,r=32*h
    oval(0,0,w,r,'#fff8ea',7)
    g.save();g.clip()
    const p=look*10
    oval(p,2,14,h>1?15:23,ink,0);oval(p-5,-6,5,5,'#fff',0)
    g.restore()
    if(h<.75)line([[-w+3,-r*.56],[w-3,-r*.56]],ink,6)
  }
  g.restore()
 }
 g.save();g.translate(-11*v.sin,90);g.scale(1-.46*v.side,1)
 if(o.mouth)g.scale(o.mouth==="O"?.6:1,o.mouth==="closed"?.16:1.25)
 const w=40-15*open+16*smile*smile
 g.rotate(asym*.012)
 const arc=smile*35
 path('M-'+w+' 0 Q0 '+(arc-open*47)+' '+w+' 0 Q0 '+(arc+open*89)+' -'+w+' 0Z',open>.08?'#552038':ink,9)
 if(open>.32){g.save();g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(0,arc-open*47,w,0);g.quadraticCurveTo(0,arc+open*89,-w,0);g.clip()
 oval(0,arc*.5+open*39,22,10,'#fa8576',0)
 if(smile>.4)oval(0,arc*.5-open*27,w,11,'#fff5db',0)
 g.restore()}
 g.restore()
}
