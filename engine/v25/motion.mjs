export const clamp=x=>Math.min(1,Math.max(0,x))
export function ease(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export const lerp=(a,b,t)=>a+(b-a)*t
export const cubic=(a,b,c,d,t)=>lerp(lerp(lerp(a,b,t),lerp(b,c,t),t),lerp(lerp(b,c,t),lerp(c,d,t),t),t)
export const actions='idle breathe walk run sprint brake turn look point reach grab lift carry put-down throw catch push pull jump land fall recover dodge duck laugh cry panic shock think argue celebrate wave nod inspect climb stumble release'.split(' ')
export const cuts=[0,2,4,7,9,11,13,15,17,19,21,23,25,28,30]
export function beat(t){
 const i=Math.min(cuts.length-2,cuts.findLastIndex(s=>s<=t)),start=cuts[i],end=cuts[i+1]
 return {i,start,end,u:clamp((t-start)/(end-start)),local:t-start}
}
// Each sample is a checkpoint. No integration during rendering or random seek.
export function simulate({mass=1,k=94,damping=13,energy=1,seconds=32}={}){
 const hz=120,h=1/hz,A=[]
 let y=1.9,vy=0,x=-1,vx=1.2,angle=.66,omega=0,s=0,v=0
 for(let j=0;j<=hz*seconds;j++){
  const t=j*h
  A.push({x,y,angle,s,vy})
  vy-=9.81*h;y+=vy*h;x+=vx*h
  if(y<.26){y=.26;vy=-.48*vy;vx*=.83}
  omega+=(-9.81/1.5*Math.sin(angle)-.075*omega)*h;angle+=omega*h
  v+=((energy*Math.sin(t*12)-s)*k-damping*v)*h/mass;s+=v*h
 }
 return time=>{
  const p=Math.max(0,Math.min(A.length-1.001,time*hz)),i=Math.floor(p)
  return Object.fromEntries(Object.keys(A[i]).map(k=>[k,lerp(A[i][k],A[i+1][k],p-i)]))
 }
}
export function stride(t,speed,side,phase=0){
 const pace=Math.abs(speed)>2?.24:.38,period=pace*2,a=t/period+phase+(side>0?.5:0),u=a-Math.floor(a)
 const span=speed*pace
 return u<.5?[span*(.5-u*2),0]:[span*(ease(.5,1,u)-.5),Math.sin((u-.5)*Math.PI*2)*(.09+.035*Math.abs(speed))]
}
export function pose(name,t,u=.5,{speed,emotion=1,urgency=1}={}){
 const wave=Math.sin(t*6*urgency),pulse=Math.sin(Math.PI*u),e=ease(0,1,u)
 const p={speed:speed??({run:2.65,sprint:3.1,walk:1.22,carry:.75}[name]||0),lean:0,bend:0,turn:0,head:0,nod:0,up:0,open:.01,brow:0,eye:1,arms:[null,null]}
 const both=(x,y,z)=>p.arms=[[-x,y,z],[x,y,z]]
 const right=(...v)=>p.arms[1]=v
 switch(name){
 case 'breathe':p.up=.036*wave;break
 case 'brake':p.lean=-.29*pulse;p.bend=.18*pulse;both(.43,1,.34);break
 case 'turn':p.turn=2*Math.PI*e;break
 case 'look':p.head=.92*wave;break
 case 'point':right(.8,1.26,.16);break
 case 'reach':right(.35,1.18,.58*e);p.lean=.16*e;break
 case 'grab':both(.32,.86,.43);p.bend=.22*e;break
 case 'lift':p.bend=.24*(1-e);both(.32,.84+.44*e,.46);break
 case 'carry':both(.34,1.18,.45);break
 case 'put-down':both(.32,1.21-.4*e,.43);p.bend=.24*e;break
 case 'throw':right(.46,1.8-.62*e,-.22+.76*e);p.lean=.2*e;break
 case 'catch':both(.31,1.38-.23*e,.56-.2*e);break
 case 'push':case 'pull':both(.24,1.16,.34+.23*(name==='push'?e:1-e));p.lean=(name==='push'?.19:-.2)*pulse;break
 case 'jump':p.up=.55*4*u*(1-u);both(.5,1.7,.12);break
 case 'land':p.bend=.27*pulse;p.lean=.22*pulse;break
 case 'fall':case 'recover':{let a=name==='fall'?e:1-e;p.lean=a*1.34;p.bend=.53*a;both(.36,.65,.41);break}
 case 'dodge':p.turn=-.74*pulse;p.bend=.18*pulse;p.lean=-.25*pulse;break
 case 'duck':p.bend=.36*pulse;p.nod=.47*pulse;break
 case 'laugh':p.open=.077;p.eye=.24;p.nod=-.24;p.up=.045*Math.abs(wave);break
 case 'cry':p.brow=.36;p.nod=.32;both(.165,1.54,.34);break
 case 'panic':p.open=.092;p.brow=-.42;both(.5,1.64+.19*wave,.18);break
 case 'shock':p.open=.105;p.eye=1.33;p.lean=-.12;p.brow=-.35;both(.425,1.42,.23);break
 case 'think':p.head=-.25;right(.12,1.44,.36);break
 case 'argue':p.brow=.51;p.open=.056;right(.52,1.3+.19*wave,.35);break
 case 'celebrate':both(.45,1.8,.13);p.up=.115*Math.abs(wave);break
 case 'wave':right(.49+.15*wave,1.72,.11);break
 case 'nod':p.nod=.34*wave;break
 case 'inspect':p.nod=.31;p.eye=.62;both(.29,1.24,.47);break
 case 'climb':p.arms=[[-.32,1.45-.26*wave,.34],[.32,1.45+.26*wave,.34]];p.up=.12*wave;break
 case 'stumble':p.bend=.2*pulse;p.lean=.53*pulse;both(.52,1.14,.34);break
 case 'release':both(.32+.17*e,1.16-.43*e,.44-.3*e);break
 }
 p.brow*=emotion;p.open*=emotion
 if(p.speed)p.lean=.065*p.speed
 for(let i=0;i<2;i++){
  const side=i*2-1
  const [z]=stride(t,p.speed,side)
  p.arms[i]??=[side*.324,.745+.11*Math.abs(p.speed),.084-z*1.14]
 }
 return p
}
export function blend(a,b,t){
 const r={};for(const k in a)r[k]=k==='arms'?a[k].map((pt,i)=>pt.map((v,j)=>lerp(v,b[k][i][j],t))):lerp(a[k],b[k],t)
 return r
}
export function graph(sequence,time,span=1,overlap=7/30){
 const i=Math.min(sequence.length-1,Math.floor(time/span)),local=time-i*span
 const b=pose(sequence[i],time,local/span)
 if(i===0||local>=overlap)return b
 const previous=pose(sequence[i-1],time,1)
 previous.turn=b.turn+Math.atan2(Math.sin(previous.turn-b.turn),Math.cos(previous.turn-b.turn))
 return blend(previous,b,ease(0,overlap,local))
}
// Foot anchors are sampled at mid-stance in the lateral lane, then carried
// between contacts during the swing. This is evaluated in world metres.
export function laneOffset(time,speed,side,lane){
 const pace=Math.abs(speed)>2?.24:.38
 const phase=side>0?.5:0
 const step=time/(2*pace)+phase
 const plant=(Math.floor(step)-phase)*2*pace+pace*.5
 const before=lane(plant),after=lane(plant+2*pace)
 return lerp(before,after,ease(.5,1,step-Math.floor(step)))-lane(time)
}
export const bypass=t=>1.11*(ease(7,7.71,t)-ease(8.21,9,t))
