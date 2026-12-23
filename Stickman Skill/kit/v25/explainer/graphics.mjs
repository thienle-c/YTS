import {Easing,remap,lerp,lerpColor,stagger,springStagger,smootherstep,noise2D} from './timeline.mjs'
const tau=Math.PI*2
function backdrop(frame,g,bg,grid){
 const {rect,ctx,path,dot,p}=g
 rect(0,0,1080,1920,bg)
 const r=frame.rng
 ctx.save()
 ctx.globalAlpha=.13
 for(let i=0;i<2000;i++)dot(r()*1080,r()*1920,r()*2,p.paper)
 const shift=(frame.t*12)%64
 for(let i=-1;i<31;i++){
  if(grid){path([[0,64*i+shift],[1080,64*i+shift]],p.paper,2)
   path([[64*i-shift,0],[64*i-shift,1920]],p.paper,2)}
  else{
   const a=Array.from({length:58},(_,j)=>[j*20,66*i+78*noise2D(j*.085,i*.37,129)])
   path(a,p.paper,3)
  }
 }
 ctx.restore()
}
function letter(g,x,y,s,angle){
 const {ctx,p,rect,dot,path}=g
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,s)
 rect(-165,-89,356,214,p.ink,19);rect(-178,-107,356,214,p.paper,16)
 path([[-167,-93],[0,16],[167,-93]],'#be7649',7)
 dot(0,11,36,p.red);dot(0,11,22,p.gold,4)
 ctx.restore()
}
function map(frame,g,cfg){
 const {ctx,p,rect,text,path,dot,arrow}=g,{data,type}=cfg
 const {u,t,alpha,zoom,drift}=frame,route=data.route
 backdrop(frame,g,p.blue,false)
 const prog=smootherstep(.08,.88,u),z=zoom+.09*Math.sin(u*Math.PI)
 const tx=540+(prog-.5)*86,ty=841+drift*17
 const project=([x,y])=>[tx+(x-540)*z,ty+(y-794)*z]
 ctx.save();ctx.translate(tx,ty);ctx.scale(z,z);ctx.translate(-540,-794)
 const coast=[[254,393],[380,426],[717,408],[1068,379],[1210,1180],[913,1192],[778,1127],[690,1288],[438,1224],[292,1116],[175,1033],[105,883],[107,761],[169,673],[203,502]]
 path(coast.map(([x,y])=>[x+14,y+24]),p.ink,0,true)
 path(coast,'#e5be83',0,true);path(coast,p.paper,7,true)
 ctx.clip()
 for(let i=0;i<75;i++){
  const points=Array.from({length:88},(_,j)=>[j*15,365+i*12+39*noise2D(.13*j,.1*i,cfg.seed)])
  path(points,'#cf9d66',1.7)
 }
 for(let i=0;i<55;i++){
  const x=185+frame.rng()*390,y=450+frame.rng()*652
  path([[x-18,y],[x,y-31],[x+22,y]],'#966343',0,true)
  path([[x,y-31],[x+22,y],[x+3,y]],'#fff0bf',0,true)
 }
 for(let i=0;i<4;i++)path([[524+i*135,383],[512+i*135,1070],[1050,1091]],'#b17a51',2)
 if(type==='TERRITORY_TIMELAPSE'){
  ctx.globalAlpha=.68;rect(88,345,970*prog,900,p.teal)
  rect(88+970*prog,345,970*(1-prog),900,p.red);ctx.globalAlpha=1
 }
 path(route,p.ink,13);ctx.setLineDash([12,15]);path(route,p.paper,5);ctx.setLineDash([])
 const end=prog*(route.length-1),i=Math.min(route.length-2,Math.floor(end))
 const cursor=route[i].map((v,k)=>lerp(v,route[i+1][k],end-i))
 const line=[...route.slice(0,i+1),cursor]
 path(line,p.red,11)
 for(const [j,a] of route.entries()){
  const r=springStagger(t,j,.25,.38)
  dot(...a,12*r,p.ink);dot(...a,7*r,p.gold)
 }
 if(type==='BATTLE_MAP'){
  for(const s of [-1,1])for(let j=0;j<4;j++){
   const x=540+s*(286-218*prog),y=656+68*j
   rect(x-24,y-22,48,44,s>0?p.red:p.teal,6)
   arrow([x-s*33,y],[x-s*93,y],p.ink,6)
  }
 }
 ctx.restore()
 letter(g,...project(cursor),.29+.024*Math.sin(t*6),-.15)
 ctx.save();ctx.globalAlpha=alpha
 text(data.endpoints[0],800,520,46,p.paper,p.ink,380)
 text(data.endpoints[1],284,1134,46,p.paper,p.ink,435)
 text(data.note,540,1683,41,p.gold,p.ink)
 ctx.restore()
 const a=project(cursor)
 g.objects.push([a[0]-58,a[1]-43,a[0]+58,a[1]+43])
}
function gear(g,x,y,r,theta){
 const {ctx,p,dot,rect,path}=g
 ctx.save();ctx.translate(x,y);ctx.rotate(theta)
 for(let j=0;j<16;j++){
  ctx.rotate(tau/16);rect(-r*.108,-r*1.125,r*.216,r*.265,p.paper,4)
 }
 dot(0,0,r,p.paper);dot(0,0,r*.91,p.blue)
 for(let j=0;j<8;j++){ctx.rotate(tau/8);path([[0,0],[r*.9,0]],p.paper,9)}
 dot(0,0,r*.28,p.gold);dot(0,0,r*.18,p.blue);ctx.restore()
}
function blueprint(f,g,cfg){
 const {p,ctx,text,rect,path,dot,arrow}=g
 const {t,u,intro,alpha}=f,{data,type}=cfg
 backdrop(f,g,lerpColor(p.blue,p.ink,u*.52),true)
 const theta=t*2.5
 const dz=92*(smootherstep(.22,.45,u)-smootherstep(.61,.87,u))
 const y=718-dz
 ctx.save();ctx.translate(540,850);ctx.scale(f.zoom,f.zoom);ctx.translate(-540,-850)
 const cx=540+78*Math.cos(theta),cy=y+78*Math.sin(theta)
 const b=cy+Math.sqrt(240**2-(cx-540)**2)
 const offset=type==='OBJECT_CALLOUT'?74:0
 gear(g,540,y,149,theta);gear(g,230-offset,y,143,-theta+Math.PI/16)
 path([[cx,cy],[540,b]],p.ink,48);path([[cx,cy],[540,b]],p.gold,27)
 for(const [x,v]of [[cx,cy],[540,b]]){dot(x,v,22,p.paper);dot(x,v,13,p.teal)}
 rect(492,b+18,96,72,p.teal,6);rect(392,b+68,296,46,p.gold,6)
 for(const i of [-1,1]){path([[540+i*184,896],[540+i*184,1175]],p.paper,9)}
 for(let i=0;i<47;i++)path([[86+i*20,1290],[86+i*20,i%5?1304:1322]],p.paper,3)
 if(type==='DIAGRAM_TRANSITION'){
  const width=1080*Easing.easeInOutCubic(u)
  ctx.save();ctx.beginPath();ctx.rect(-10,350,width,1220);ctx.clip()
  rect(-20,365,1110,1050,p.teal)
  letter(g,540,841,1.47,.16);ctx.restore()
 }
 ctx.restore()
 for(const [j,[x,y0,x2,y2]] of [[246,447,252,587],[875,824,cx+38,cy+98],[244,1130,398,b+82]].entries()){
  const a=stagger(t,j,.21,.55,.58)
  if(a<=0)continue
  ctx.save();ctx.globalAlpha=a*alpha
  arrow([x,y0],[lerp(x,x2,a),lerp(y0,y2,a)],p.gold,6)
  text(data.labels[j],x,y0,45,p.ink,p.paper)
  ctx.restore()
 }
 text(data.note,540,1643,44,p.gold,p.ink)
}
function counter(f,g,cfg){
 const {p,ctx,text,rect,dot,path}=g
 const {data,type}=cfg,{t,u,alpha,zoom}=f
 backdrop(f,g,p.teal,false)
 ctx.save();ctx.translate(540,899);ctx.rotate(-.041+.036*u);ctx.scale(zoom,zoom)
 rect(-367,-469,775,960,p.ink,26);rect(-386,-495,772,963,p.paper,25)
 for(let j=-4;j<=5;j++)for(const sign of [-1,1])dot(sign*386,j*89-55,17,p.teal)
 for(const s of [-1,1])path([[-318,369*s],[318,369*s]],'#b66c45',4)
 for(let i=0;i<14;i++)rect(-310+i*45,388,16+5*(i%3),41,p.ink)
 ctx.restore()
 letter(g,540,565+90*(1-f.intro),.98,-.107)
 const value=remap(u,.21,.77,0,data.value,Easing.easeInOutCubic)
 if(type==='TIMELINE'){
  path([[306,887],[774,887]],p.ink,9)
  for(let i=0;i<data.items.length;i++)if(t>.32*i)text(data.items[i],306+468*i,887,73)
 }else if(type==='HISTORICAL_DOCUMENT'){
  for(let i=0;i<6;i++)rect(267,753+52*i,(538-i%3*66)*stagger(t,i,0,.16),10,p.ink)
  dot(698,1022,81,p.red,10);dot(698,1022,61,p.red,4)
 }else{
  text(data.prefix+(type==='PRICE_REVEAL'?value.toFixed(2):Math.round(value)),540,875,215,p.ink,p.paper,726,'Georgia')
 }
 text(data.note,540,1081,50,p.paper,p.red)
 text(data.footer,540,1644,47,p.gold,p.ink)
}
export function paint(frame,g,cfg){
 const {ctx,p,text,path,rect}=g
 const {type,data}=cfg
 if(['MAP_FLYOVER','BATTLE_MAP','TERRITORY_TIMELAPSE'].includes(type))map(frame,g,cfg)
 else if(['BLUEPRINT_EXPLANATION','OBJECT_CALLOUT','DIAGRAM_TRANSITION'].includes(type))blueprint(frame,g,cfg)
 else counter(frame,g,cfg)
 ctx.save()
 ctx.globalAlpha=frame.alpha
 text(data.kicker,540,141,43,p.ink,p.gold)
 text(data.title,540,274+50*(1-frame.intro),91,p.paper,p.ink,916,'Georgia')
 ctx.restore()
 rect(112,1796,856,9,p.ink,4);rect(112,1796,856*frame.u,9,p.gold,4)
 const edge=1-smootherstep(0,.24,frame.t)+smootherstep(cfg.durationSeconds-.26,cfg.durationSeconds,frame.t)
 if(edge>0)rect(0,0,1080,1920*edge,p.ink)
 return {state:[frame.u,frame.zoom,frame.drift,frame.alpha]}
}
