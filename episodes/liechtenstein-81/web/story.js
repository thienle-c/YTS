import {cuts,lights} from './cuts.js';
import {camFromKeys,blinkAt,idle,walk,q,M,ramp} from './motion.js';
export const TOTAL=cuts.at(-1), SHOTS=cuts.slice(0,-1);
export const shotAt=f=>SHOTS.findLastIndex(v=>f>=v);
const day={sky:'#fff5ed',ground:'#f2c6a1',hemi:1.65,sun:'#fff2de',sunI:2.1,az:34,el:49,fogNear:7,fogFar:38,skyTop:'#007bee',skyHor:'#74e8ff',shadowExt:10,sat:1.13};
const night={...day,sky:'#9bc1ff',ground:'#8261c3',hemi:1.1,sun:'#bddfff',sunI:1.35,skyTop:'#101137',skyHor:'#4568ab',fogFar:29};
export const LIGHTS={day,twist:{...night,skyHor:'#472986'},'night-blue':night,golden:{...day,sky:'#ffdba6',ground:'#f27c59',skyTop:'#ec4145',skyHor:'#ffb64d',sun:'#ffb25b',el:24,fogFar:28}};

export function lightFor(i,f){
 let t=ramp(f,631,730),l=LIGHTS[lights[i]]
 return {...l,az:i===7?18+145*t:l.az,el:i===7?16+43*Math.sin(t*Math.PI):l.el,fog:l.skyHor,fogNear:12,fogFar:47,sat:1.09}
}
const places=['alps','ridge','atlas','atlas','alps','pass','ridge','amber','amber','dusk','dusk','dusk','dusk','dusk'];
export function worldAt(f){let i=shotAt(f);return {place:places[i],arc:i===7?M.smooth(ramp(f,631,730)):.08+.08*Math.sin(f*.013),cloud:false,particles:i>8?'dust':'none'}}
const views=[[9.73,1.19,1.57,0,0,8.34],[9.42,1.14,2.35,0,-2,8.75],[6.92,1.91,1.91,0,1,6.41],[6.41,1.91,1.91,0,-1,6.01],[9.32,1.14,1.55],[10.4,.99,4.79,0,2,9.57],[7.72,1.04,1.27],[9.13,1.16,2.46,0,0,10.25],[10.41,1.39,1.74],[9.13,1.08,1.77],[8.72,1.08,1.45,.16,0,8.12],[10.41,1.14,2.19,0,0,10.95],[8.8,1.18,1.46,0,-1,10.47],[10.37,1.53,1.81,0,0,8.39]]
const jumps=[2,4,7,9,13],beats=[17,184,290,365,440,528,596,746,837,916,968,1085,1185]
export function camAt(f){
 let i=shotAt(f),a=cuts[i],b=cuts[i+1],[z,y,h=y,x=0,r=0,end=z*.91]=views[i];
 let c=camFromKeys([{f:a,pos:[x-.18,h,z],look:[x,y,0],roll:0,fov:40},{f:b,pos:[x+.18,h+.13,end],look:[x,y+.045,0],roll:r,fov:40}],f,{kicks:beats.map(f=>({f,a:.018}))});
 c.flash=jumps.includes(i)?.72*(1-ramp(f,a,a+6)):0;return c
}
export function dofAt(f){let z=camAt(f).pos[2];return {focus:z,cinf:1.2}}
function art(p){
 const g=p.g,k='#29192c',white='#fff6df',gold='#ffca45';
 g.lineJoin=g.lineCap='round';
 function fill(c,w){if(c){g.fillStyle=c;g.fill()}if(w){g.lineWidth=w;g.strokeStyle=k;g.stroke()}}
 function oval(x,y,a,b,c,w=10){g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);fill(c,w)}
 function rect(x,y,a,b,c,w=10,r=10){g.beginPath();g.roundRect(x,y,a,b,r);fill(c,w)}
 function poly(v,c,w=10){g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();fill(c,w)}
 function line(v,w=10,c=k){g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 function label(t,y,n,c=k,x=300){g.font='900 '+n+'px Arial Black, Arial';g.fillStyle=c;g.textAlign='center';g.fillText(t,x,y,470)}
 function star(x,y,r,c=white){poly([x,y-r,x+r*.23,y-r*.2,x+r*.78,y,x+r*.23,y+r*.2,x,y+r,x-r*.23,y+r*.2,x-r*.78,y,x-r*.23,y-r*.2],c,0)}
 function eyes(y,d,blink,mood){
 for(let s of [-1,1]){let x=300+s*d;
 if(blink)line([x-17,y,x+17,y],13);
 else{oval(x,y,17,28,k,0);oval(x+4,y-11,6,8,'white',0)}
 let a=mood==='mad'?15:mood==='shock'?-13:3;line([x-24,y-51+s*a,x+24,y-51-s*a],12)}
 }
 function limb(v,w,c){line(v,w+18);line(v,w,c)}
 return {g,k,white,gold,oval,rect,poly,line,label,star,eyes,limb}
}

function walker(p,o){
 let {g,oval,line,rect,poly}=art(p),{f,phase,hit,dir,guard,j}=o,ink='#1b1631'
 let F=f-hit,prep=M.smooth(ramp(F,-3,0))-M.smooth(ramp(F,0,4)),after=M.smooth(ramp(F,0,3))-M.smooth(ramp(F,3,9))
 let hold=F>=9&&F<21
 let sy=1-.08*prep+.06*after+.009*Math.sin(.16*f+j),stride=guard?0:Math.sin(phase)
 g.translate(300,966);g.scale(dir/sy,sy)
 for(let a of [-1,1]){
 let l=a*stride,foot=(guard?78:18)*a+119*l,y=-33-100*Math.max(0,-a*Math.cos(phase))*(guard?0:1)
 let knee=a*36+74*l+30+prep*35
 line([a*49,-369,knee,-192,foot,y],82,ink);line([foot-6,y,foot+58,y],57,ink)}
 g.translate(0,-24*Math.abs(stride))
 let lag=guard?0:Math.sin(phase-.63)
 g.rotate(hold?-.01:.02*Math.sin(f*.12+j)+.04*prep)
 rect(-126,-683,251,368,ink,0,81)
 rect(-71,-756,139,166,ink,0,34)
 oval(10,-759+Math.sin((f-1)*.15)*5,144,148,ink,0)
 for(let a of [-1,1]){
 let arm=guard?a*148:-151*a*lag
 line([a*84,-611,a*97+arm*.63,-474,arm+13,-375-Math.abs(arm)*.52],60,ink)}
}
function plaque(p,o){
 const {g,k,rect,label,poly,line,oval}=art(p)
 let w=o.text.length>6?554:o.text.length>4?470:375
 rect(300-w/2,387,w,222,'#261936',12,43)
 rect(300-w/2,373,w,219,'#ffba40',12,43)
 rect(315-w/2,388,w-30,187,'#25213f',6,31)
 label(o.text,527,o.text.length>6?86:o.text.length>4?99:131,'#fff4c5')
 if(o.text.length>4)for(let a of [-1,1])oval(300+a*(w/2-32),484,6,6,'#ffbd46',0)
}
function mapCard(p,o){
 const {g,k,rect,line,oval,poly,label}=art(p)
 rect(16,94,568,813,'#a35823',12,34);rect(16,78,568,807,'#ffd877',12,34)
 rect(30,92,540,779,'#49cbb8',8,22)
 g.save();g.beginPath();g.roundRect(35,97,530,769,20);g.clip()
 for(let j=0;j<12;j++)line([0,119+j*70,600,119+j*70],2,'#8fe3cf')
 for(let j=0;j<9;j++)line([36+j*70,89,36+j*70,880],2,'#8fe3cf')
 poly([-5,70,640,70,640,585,552,554,508,577,412,548,375,580,338,596,321,636,367,688,410,714,445,721,471,747,445,775,401,740,377,772,381,811,347,828,325,759,277,727,236,691,206,645,169,623,119,634,57,607,-2,625],'#9ed352',7)
 oval(206,784,27,51,'#9ed352',6)
 for(let n=0;n<7;n++){
 let x=56+n*49,y=528-34*Math.sin(n*2)
 poly([x-43,y,x+3,y-80,x+54,y],'#406481',7)
 poly([x-18,y-44,x+3,y-80,x+25,y-44,x+7,y-50,x,y-40],'#fff4e6',4)}
 let m=M.smooth(ramp(o.f,331,362))
 function pin(x,y,name,hot,size){
 let w=27*name.length+39
 oval(x,y,16,16,hot?'#f3403c':'#ffde47',6)
 rect(x-w/2,y-83,w,58,hot?'#862447':'#20213b',6,12)
 label(name,y-39,size,hot?'#ffef88':'white',x)}
 pin(343,257,'PRUSSIA',o.f>=308&&m<.5,40)
 pin(439,464,'AUSTRIA',m>.5,39)
 pin(290,672,'ITALY',o.f>279,43)
 if(m>0){let x=253,y=524;g.translate(x,y);g.scale(m,m);poly([-34,-55,34,-55,0,0],'#f32e36',6);oval(0,-59,35,34,'#f32e36',6);oval(0,-60,13,13,'#fff3b4',0)}
 g.restore()
}
function glow(p,o){
 if(o.tight){p.g.translate(153,0);p.g.scale(.49,1)}
 const {g,oval,poly}=art(p)
 let grad=g.createLinearGradient(0,70,0,938)
 grad.addColorStop(0,'rgba(255,248,160,0)');grad.addColorStop(1,'rgba(255,225,84,.74)')
 poly([238,38,366,38,561,930,42,930],grad,0);oval(301,930,257,39,'#fff198',0)
}
function punctuation(p,o,T){T.fxExclaim(p,o.text)}
function speed(p,o,T){p.g.globalAlpha=.64;T.fxSpeedlines(p,o.f/30)}

export const fxAt=()=>[]
export function actorsAt(f,T){
 const i=shotAt(f),a=cuts[i],end=cuts[i+1],u=ramp(f,a,end),v=M.smooth(u),list=[]
 function put(fn,x,y,z,s,opt={},body=false){
 const data={...opt,f}
 list.push({x,y,z,s,roll:0,shadow:body,blob:body,key:fn.name+JSON.stringify(data),draw:p=>fn(p,data,T)})}
 function sign(text,y,size,F){
 const h=.75+.25*M.back(ramp(f,F-4,F+6)),s=size*h
 put(plaque,0,y-1.11*s,.29,s,{text})}
 function group(n,x,dx,dir,height,F,guard=false){
 for(let j=0;j<n;j++){
 const b=idle(f,j+1),phase=walk(f,a+j*2,1.26,.42).phase*6.283
 put(walker,x+dx*(j-(n-1)/2),.02+b.bob,(j%2)*.18,height*(1+.039*Math.sin(j*7)),{dir,j,phase,hit:F+j*2,guard},true)}}
 function escort(x,y,F,on){
 let phase=walk(f,a+2,1.26,.42).phase*6.283
 if(on)put(glow,x,-.13,-.16,1.4,{tight:i===11})
 put(walker,x,.02+idle(f,6).bob,.14,.397,{phase,j:6,dir:-1,hit:F,guard:i===10},true)
 if(y){let s=.66+.14*M.back(ramp(f,F-3,F+5))
 put(punctuation,x,y-s*1.069,.23,s,{text:i===10?'!':'?'})}}
 switch(i){
 case 0:group(6,-.32+.64*v,.413,1,.344,74);sign('1866',2.41,1.33,17);break;
 case 1:group(4,-.27-.34*v,.44,-1,.35,174);escort(1.21-.49*v,f>=173?1.35:0,184,false);break;
 case 2:case 3:put(mapCard,0,.01,0,1.74);break;
 case 4:group(5,-.36+.72*v,.465,1,.364,465);sign('JULY 26',2.33,1.21,441);break;
 case 5:sign('STELVIO',2.79,1.25,528);break;
 case 6:group(2,-.17,.83,1,.39,596,true);break;
 case 7:group(3,-.12,.82,-1,.34,680,true);break;
 case 8:group(6,.31-.62*v,.45,-1,.36,762);sign('SEP 4',2.51,1.19,747);break;
 case 9:group(4,-.39-.21*v,.427,-1,.34,835);escort(1.04-.21*v,1.31,837,false);break;
 case 10:group(3,-.52,.427,-1,.32,905,true);escort(.91,1.31,916,true);sign('RADINGER',2.21,1.04,916)
 if(f>=915&&f<928)put(speed,0,-1.08,-.59,2.25);break;
 case 11:group(5,-.19-.60*v,.46,-1,.34,968);escort(1.48-.65*v,0,967,true);break;
 case 12:group(5,-.39-2.72*M.easeIn(u),.447,-1,.31,1085);sign('STELVIO',2.41,1.17,1027);break;
 case 13:if(f>=1171)sign('1868',1.57,1.65,1186);break;
 }return list
}
