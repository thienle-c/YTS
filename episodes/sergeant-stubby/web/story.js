import {cuts,lights} from './cuts.js';
import {camFromKeys,blinkAt,idle,walk,q,M,ramp} from './motion.js';
export const TOTAL=cuts.at(-1), SHOTS=cuts.slice(0,-1);
export const shotAt=f=>SHOTS.findLastIndex(v=>f>=v);
const day={sky:'#fff5ed',ground:'#f2c6a1',hemi:1.65,sun:'#fff2de',sunI:2.1,az:34,el:49,fogNear:7,fogFar:38,skyTop:'#007bee',skyHor:'#74e8ff',shadowExt:10,sat:1.13};
const night={...day,sky:'#9bc1ff',ground:'#8261c3',hemi:1.1,sun:'#bddfff',sunI:1.35,skyTop:'#101137',skyHor:'#4568ab',fogFar:29};
export const LIGHTS={day,twist:{...night,skyHor:'#472986'},'night-blue':night,golden:{...day,sky:'#ffdba6',ground:'#f27c59',skyTop:'#ec4145',skyHor:'#ffb64d',sun:'#ffb25b',el:24,fogFar:28}};
export function lightFor(i){if(lights[i]==='mono')return {...night,fog:night.skyHor,sat:0};let l=LIGHTS[lights[i]];return {...l,fog:l.skyHor,...([8,9].includes(i)?{fogNear:15,fogFar:50}:i>=7&&i<=10?{fogNear:13,fogFar:36}:{})}}
export function worldAt(f){let i=shotAt(f);return {place:places[i],cloud:lights[i]==='day'&&places[i]!=='gallery',particles:'dust'}}
export function camAt(f){
 let i=shotAt(f),a=cuts[i],b=cuts[i+1],[z,y,h=y,x=0,r=0,end=z*.91]=views[i];
 let c=camFromKeys([{f:a,pos:[x-.18,h,z],look:[x,y,0],roll:0,fov:40},{f:b,pos:[x+.18,h+.13,end],look:[x,y+.045,0],roll:r,fov:40}],f,{kicks:beats.map(f=>({f,a:.018}))});
 c.flash=jumps.includes(i)?.72*(1-ramp(f,a,a+6)):0;return c
}
export function dofAt(f){let z=camAt(f).pos[2];return {focus:z,cinf:z<6?14:z<9?7:2}}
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
function stage(f,T){
 const i=shotAt(f),a=cuts[i],u=ramp(f,a,cuts[i+1]),list=[];
 function put(fn,x,z,s,opt={},y=0,roll=0){
 let j=list.length+1,b=idle(f,j),w=walk(f-(opt.delay||0),a,2,.69),phase=q(Math.sin(w.phase*6.283),2);
 const data={...opt,blink:blinkAt(f,j)===1&&!(i===3&&f>419&&f<432),t:q(Math.sin(f*.13+j)),step:opt.run?phase:0,f};
 list.push({x,y:y+s*(b.bob+(opt.run?.07*Math.abs(phase):0)),z,s,roll:roll+b.tilt*.014,flip:opt.flip,blob:!opt.fx,shadow:!opt.fx,key:fn.name+JSON.stringify(data),draw:p=>fn(p,data,T)})
 }
 function fx(kind,x,y,z,s=1){put(function effect(p){T[kind](p,kind==='fxExclaim'?'!':kind==='fxDust'?(f-a)%21/21:f/30)},x,z,s,{fx:true},y-1.069*s)}
 return {i,a,u,list,put,fx}
}
export const fxAt=()=>[];

const pulse=(f,F)=>M.smooth(ramp(f,F-3,F))-M.smooth(ramp(f,F,F+6));
function pup(p,o){
 const {g,k,white,oval,rect,line,poly,limb}=art(p);
 let {f,t,step,hit,bark}=o,b='#ad522e',c='#e88439',ear='#58283a',v=pulse(f,hit),lag=pulse(f-2,hit);
 g.save();g.translate(300,973);let sy=1-.08*v+.06*pulse(f,hit+5)+t*.007*(1-v);g.scale(1/sy,sy);g.translate(-300,-973)
 limb([428,806,502,785,529,739+26*Math.sin((f-2)*.3)+24*lag],43,b)
 for(let a of [-1,1]){
 let x=300+a*(107+38*step),y=937-50*Math.max(a*step,0)
 limb([300+a*96,824,x,y],58,b);oval(x,y,54,32,white)
 line([x-18,y+15,x-18,y+28],5);line([x+5,y+15,x+5,y+28],5)}
 oval(300,777,156,129,b,13);oval(300,782,96,116,white,9)
 for(let a of [-1,1]){
 let x=300+a*(65-27*step),y=937-54*Math.max(-a*step,0);
 limb([300+a*75,804,x,y],52,c);oval(x,y,46,35,white);
 line([x-13,y+14,x-13,y+30],5)}
 g.save();g.translate(300,627);g.rotate(.04*t+.12*lag+(o.tilt||0));g.translate(-300,-627)
 for(let s of [-1,1]){
 g.save();g.translate(300+s*126,451);g.rotate(s*(lag*.36+.06*Math.sin((f-1)*.18)))
 g.scale(s,1);poly([-72,-19,38,-183,75,-196,111,-89,92,32],ear,14)
 poly([-26,-34,55,-147,75,-76,62,3],'#f48878',7);g.restore()}
 oval(300,540,212,191,c,15)
 oval(177,531,83,101,ear,0)
 poly([249,359,302,355,330,410,326,492,386,598,218,599,278,489],white,0)
 for(let s of [-1,1]){
 let x=300+s*99
 if(o.blink)line([x-25,525,x+25,525],13)
 else{oval(x,514,35,47,'#fffdf4',9);oval(x+3,519,24,34,k,0);oval(x+11,504,9,12,'white',0)}
 line([x-22,449-s*8,x+24,444+s*8],12)}
 oval(300,650,82,53+(bark?26*Math.max(0,t):0),'#551733')
 oval(302,687+(bark?10:0),50,35+13*(t+1),'#fa5170',8)
 line([301,674,301,698],5)
 for(let a of [-1,1]){oval(300+a*59,610,88,61,white,9)
 for(let j=0;j<3;j++)oval(300+a*(80+j*15),611+(j%2)*14,5,5,'#925243',0)}
 oval(300,576,58,36,k,5);oval(287,564,23,8,'#96748a',0)
 g.restore();g.restore()
}
function soldier(p,o){
 const {g,k,white,oval,rect,line,poly,limb,eyes}=art(p);
 let {f,step,t,load,helmet,nap,hit}=o,v=pulse(f,hit),lag=pulse(f-2,hit),jacket='#76743f',strap='#d4ad70',skin=o.tan?'#bb744e':'#ffbf7a';
 for(let a of [-1,1]){
 let x=300+a*(64+44*step),y=938-64*Math.max(0,a*step)
 limb([300+50*a,727,x,y],69,'#555931');
 rect(x-38,y-114,76,99,'#ab8c53',9)
 for(let j=0;j<4;j++)line([x-35,y-100+20*j,x+35,y-88+20*j],5,'#67482e')
 rect(x-53,y-34,108,69,'#51302c',11,19);line([x-44,y+20,x+44,y+20],8)}
 let bend=(nap?43:18*v)+ (o.raise?16*M.smooth(ramp(f,hit,hit+8)):0);
 g.save();g.translate(0,bend);
 rect(165,458,270,load?401:304,jacket,14,41)
 line([300,496,300,736],7)
 for(let j=0;j<4;j++)oval(301,532+53*j,9,9,'#b49348',5)
 for(let x of [215,385]){
 rect(x-42,559,84,75,'#868047',7);poly([x-43,559,x+43,559,x+43,578,x,599,x-43,578],strap,6)
 limb([x,493,x+(x<300?30:-30),714],30,strap)}
 rect(158,683,284,60,strap,10);rect(263,686,74,52,'#bc9142',8)
 for(let s of [-1,1])rect(260+98*s,680,75,73,'#987044',8)
 rect(208,437,184,73,'#575733',10)
 g.save();g.translate(300,370);g.rotate(nap?-.19:.027*t+.09*v);g.translate(-300,-370)
 oval(300,317,194,165,skin,14)
 poly([112,326,102,235,169,164,299,117,466,194,493,316,460,319,438,261,290,246,180,258,145,328],'#51282b')
 if(helmet){
 line([121,247,157,427,220,470,380,470,443,427,479,247],20,'#553722')
 g.save();g.translate(300,185);g.rotate((lag-v)*.15+.013*Math.sin((f-1)*.14));g.translate(-300,-227)
 oval(299,224,271,42,'#44472d',14)
 g.save();g.beginPath();g.rect(0,0,600,222);g.clip();oval(300,207,198,120,'#727741',14);g.restore()
 oval(260,136,80,22,'#a9aa65',0)
 oval(300,225,267,35,'#777945',13)
 line([65,228,290,243,532,225],7,'#42432a')
 g.restore()
 }else{
 poly([115,279,70,215,163,212,134,141,249,161,306,106,436,153,486,236,435,254,323,211,227,251],'#633323',12)
 line([199,189,270,198,321,163],12,'#ac5935')}
 eyes(339,78,nap||o.blink,o.alert?'shock':'happy')
 if(nap)oval(300,422,16,11,k,3)
 else if(o.alert)oval(300,420,23,30,k,4)
 else poly([244,401,356,401,328,436,282,435],white,8)
 g.restore()
 if(load){
 poly([161,485,300,778,438,485,404,736,181,736],'#332530')
 g.save();g.beginPath();g.rect(4,204,592,591);g.clip();g.translate(95,245+55*v);g.scale(.68,.68);pup(p,{...o,step:0,hit:94});g.restore()
 poly([147,721,267,752,446,694,445,875,156,877],jacket,12)
 }
 for(let a of [-1,1]){
 let lift=o.raise&&a===1?M.back(ramp(f,hit,hit+9))*(1-M.smooth(ramp(f,hit+21,hit+33))):0;
 let x=load?300+a*96:300+a*(171+25*step+41*lift),y=load?771:711-305*lift+a*step*69+21*lag
 limb([300+a*126,526,300+a*182,607,x,y],68,jacket);oval(x,y,40,43,skin,11)}
 g.restore()
}

function profile(p,o){
 const {g,k,oval,rect,poly,line,label}=art(p);
 if(!o.display){
 // The near (left) flank. Tail to screen right, head left.
 poly([119,518,98,372,135,421,182,366,201,471,265,536,219,679,128,671,53,650,25,579,61,546],'#5b5349',10)
 poly([80,534,98,525,120,557,140,586,173,602,161,654,114,662,54,643,37,585],'#f1e8df',0)
 poly([113,401,131,446,118,457],'#b4a99b',3);poly([150,436,177,389,188,449],'#b4a99b',3)
 oval(101,528,17,22,'#fffaf4',5);oval(96,531,10,16,k,0);oval(92,524,4,5,'white',0)
 line([82,496,108,489],6);oval(43,571,23,14,k,4)
 poly([52,616,101,608,88,631,68,634],k,3)
 oval(75,634,12,12,'#b39191',3)
 for(let j=0;j<3;j++)oval(94+10*j,586+(j%2)*6,2.5,2.5,k,0)
 
 for(let x of [244,467]){poly([x-54,690,x+39,697,x+20,886,x+5,925,x-36,925,x-23,841],'#665644')
 oval(x-29,921,39,20,'#d2bc90',7)}
 oval(377,669,184,134,'#675245')
 }
 g.save()
 if(o.display){g.translate(-125,-58);g.scale(1.2,1);g.filter='grayscale(100%)'}
 poly([160,637,223,508,467,490,521,518,551,709,476,744,225,762],'#deba78',10)
 line([222,516,181,633,232,743,476,726,539,704],4,'#967149')
 for(let x=249;x<480;x+=15)line([x,740-.07*(x-249),x+6,740-.07*(x-249)],3,k)
 {
 for(let j=0;j<3;j++){
 let x=221+13*j,y=636-j*17;if(o.f>=1424&&!o.display){let v=Math.max(0,1-Math.abs(o.f-1431-j*6)/8);g.save();g.shadowColor='white';g.shadowBlur=28*v;}
 line([x-15,y-49,x,y,x+49,y-8],9,k);if(o.f>=1424&&!o.display)g.restore()}
 label('STUBBY',604,43,k,410)
 }
 g.restore()
}
function shadow(p,o){const {oval,limb,rect}=art(p);let c='#161629';
 oval(300,269,79,92,c,0);rect(212,344,176,311,c,0,64)
 for(let s of [-1,1]){limb([300+s*60,602,300+s*79,938],58,c);limb([300+s*71,393,300+s*133,468,300+s*171,300],45,c)}
}
function puff(p,o){
 const {g,oval}=art(p);g.globalAlpha=.95;
 for(let pass of [0,1])for(let j=0;j<7;j++)oval(104+65*j,523+53*Math.sin(j*4+o.f*.055),86,80+(j%3)*28,o.gas?'#b3d94a':'#e7bc94',pass?0:10)
}
function number(p,o){let {rect,label,star}=art(p);rect(113,418,374,161,'#27213d',10,39);label(o.text,543,132,'#ffd041');}
function bark(p,o){let {line}=art(p);for(let j=-1;j<=1;j++)line([191,511+j*75,372,511+j*155],26,'#ffef77')}

const places=['port','port','camp','camp','camp','line','line','line','line','line','line','stage','stage','stage','museum'];
const views=[[5.66,1.38,1.43,0,0,5.17],[8.42,1.53,1.64,0,-2,7.25],[7.42,1.17,1.67,0,1,6.47],[4.76,1.05,1.13],[7.31,1.2,1.51],[9.6,1.36,1.48],[6.17,1.48,1.07],[6.32,1.15,1.63,0,-3],[8.26,1.38,1.54],[6.71,1.2,1.24,0,2],[9.95,1.57,2.35,0,0,9.16],[6.09,1.29,1.21],[6.72,1.39,1.39,-.05,0,6.29],[6.29,1.47,1.47,-.05,0,6.02],[10.55,1.86,2.02,0,0,9.36]]
const jumps=[2,5,11,14],beats=[94,296,418,513,598,757,893,985,1007,1096,1194,1322];
export function actorsAt(f,T){
 const {i,a,u,list,put,fx}=stage(f,T);
 let move=M.smooth(u);
 const dog=(x,z,s,hit,opt={},y=0)=>put(pup,x,z,s,{hit,...opt},y)
 const man=(x,z,s,hit,opt={})=>put(soldier,x,z,s,{helmet:i>=5,hit,...opt});
 const num=(text,y,s)=>put(number,0,-.05,s,{fx:true,text},y-s*1.069)
 switch(i){
 case 0: man(0,0,1.27,77,{load:true});if(f>=94)fx('fxExclaim',.78,1.67,.11,.62);break;
 case 1:man(-.56+move*1.12,0,1.14,152,{load:true,run:true});break;
 case 2:for(let j=0;j<2;j++)man(1.03+j*.53,-3.5-.35*j,.68,306+j*2,{run:true,delay:2*j});dog(-.83+1.45*move,0,1.04,296,{run:true});num('1917',2.58,1.06);break;
 case 3:dog(0,0,1.16,417,{tilt:-.19*M.back(ramp(f,415,424))});if(f>=418)fx('fxExclaim',.65,1.85,0,.56);break;
 case 4:{let h=ramp(f,503,516);man(-.59,-.3,1,500,{raise:true});dog(.59,.28,.8,501,{},1.36*h*(1-h));break}
 case 5:for(let j=0;j<3;j++)man((j-1)*1.13,-1.24-(j%2)*.67,1.04,599+j*2,{run:true,tan:j===2,delay:j*2})
 dog(0,.74,.92,599,{run:true});break;
 case 6:dog(0,0,1.02,757);if(f>=753)num('17',2.44,.06+1.14*M.back(ramp(f,753,761)));break;
 case 7:for(let j=0;j<3;j++)put(puff,3.01-2.14*move-j*.95,-2-j,.98+j*.36,{fx:true,gas:true},1.22-j*.45)
 dog(-.16,0,1.1,893,{tilt:.16});if(f>892)fx('fxExclaim',.66,1.9,.3,.76);break;
 case 8:for(let j=0;j<2;j++)man(-.87+j*1.74,-1.07,1.12,1003+2*j,{nap:f<1004+j*2,alert:true,tan:j===1})
 dog(-.85+1.43*move,.85,.91,985,{run:true,bark:true});if(f>978&&f<1016)put(bark,.44,1.01,.46,{fx:true},.24);break;
 case 9:put(puff,.13,-3,1.92,{fx:true},.86+.48*move);dog(0,0,1.17,1096,{bark:true});fx('fxExclaim',.85,2.06,0,.78)
 if(f>=1096&&f<1112)fx('fxSpeedlines',0,1.32,1,1.95);break;
 case 10:put(shadow,.02,-5.1,1.01,{});for(let j=0;j<2;j++)man((j*2-1)*(1.17-.15*move),-.08,1.08,1193+2*j,{alert:true,tan:j===1})
 dog(-.36,.62,.7,1193,{tilt:.09});break;
 case 11:dog(0,0,1.28,1321,{tilt:.08});break;
 case 12:case 13:put(profile,0,0,1.79,{fx:true});break;
 case 14:put(profile,0,0,1.98,{fx:true,display:true},.19);break;
 }return list
}
