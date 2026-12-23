import {cuts,lights} from './cuts.js';
import {camFromKeys,blinkAt,idle,walk,q,M,ramp} from './motion.js';
export const TOTAL=cuts.at(-1), SHOTS=cuts.slice(0,-1);
export const shotAt=f=>SHOTS.findLastIndex(v=>f>=v);
const day={sky:'#fff5ed',ground:'#f2c6a1',hemi:1.65,sun:'#fff2de',sunI:2.1,az:34,el:49,fogNear:7,fogFar:38,skyTop:'#1475c9',skyHor:'#ffefc4',shadowExt:10,sat:1.13};
const night={...day,sky:'#9bc1ff',ground:'#8261c3',hemi:1.1,sun:'#bddfff',sunI:1.35,skyTop:'#101137',skyHor:'#4568ab',fogFar:29};
export const LIGHTS={day,twist:{...night,skyHor:'#161535'},'night-blue':night,golden:{...day,sky:'#ffdba6',ground:'#f27c59',skyTop:'#dc4936',skyHor:'#ffcc68',sun:'#ffb25b',el:24,fogFar:28}};
export function lightFor(i){let l=LIGHTS[lights[i]];return {...l,fog:l.skyHor,...(i===6?{fogNear:14,fogFar:39}:i===7?{fogNear:10,fogFar:32}:{})}}
export function worldAt(f){let i=shotAt(f);return {place:places[i],cloud:lights[i]==='day'&&places[i]!=='gallery',particles:'dust'}}
export function camAt(f){
 let i=shotAt(f),a=cuts[i],b=cuts[i+1],[z,y,h=y,x=0,r=0,end=z*.91]=views[i];
 let c=camFromKeys([{f:a,pos:[x-.28,h,z],look:[x,y,0],roll:0,fov:40},{f:b,pos:[x+.28,h+.13,end],look:[x,y+.045,0],roll:r,fov:40}],f,{kicks:beats.map(f=>({f,a:.038}))});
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
 let j=list.length+1,b=idle(f,j),w=walk(f,a,2,.69),phase=q(Math.sin(w.phase*6.283+j),2);
 const data={...opt,blink:blinkAt(f,j)===1,t:q(Math.sin(f*.13+j)),step:opt.run?phase:0,f};
 list.push({x,y:y+s*(b.bob+(opt.run?.07*Math.abs(phase):0)),z,s,roll:roll+b.tilt*.014,flip:opt.flip,blob:!opt.fx,shadow:!opt.fx,key:fn.name+JSON.stringify(data),draw:p=>fn(p,data,T)})
 }
 function fx(kind,x,y,z,s=1){put(function effect(p){T[kind](p,kind==='fxExclaim'?'!':kind==='fxDust'?(f-a)%21/21:f/30)},x,z,s,{fx:true},y-1.069*s)}
 return {i,a,u,list,put,fx}
}
export const fxAt=()=>[];
function man(p,o){
 const {g,k,white,gold,oval,rect,poly,line,label,star,eyes,limb}=art(p);
 let {mood,pose,blue,med,step,t}=o,cap=pose==='captain',cloth=med?(blue?'#2165a2':'#cf3542'):cap?'#243853':'#78814b',skin=o.tan?'#cf8759':'#ffce93',metal='#91a8bf';
 for(let s of [-1,1]){
 let x=300+s*(64+step*67),y=937-Math.max(0,s*step)*80;
 limb([300+s*46,740,x,y],55,cloth);rect(x-49,y-25,105,55,k,5,20)}
 rect(174,461,252,329,cloth,12,56);
 poly([197,533,261,507,411,697,373,736],'#915238');
 rect(169,693,262,56,'#5e3b33');rect(272,696,56,48,gold,7);
 for(let s of [-1,1]){
 let x=300+s*201,y=711+step*s*112+t*10;
 if(med&&s===1){x=504;y=613}
 if(pose==='salute'&&s===1){x=461;y=306}
 if(pose==='stop'||pose==='fight'||cap&&s===-1||pose==='idea'&&s===1){y=409+35*t;x=300+s*237}
 if(pose==='shell') {x=300+s*102;y=659}
 limb([300+s*101,550,300+s*194,596,x,y],55,cloth);oval(x,y,38,43,skin);
 if(med&&s===1){
 g.save();g.translate(x,y);g.rotate(.066*(t+step));
 rect(-11,-462,22,750,'#ac693a',7);
 poly([0,-589,37,-475,0,-435,-37,-475],metal);line([0,-562,0,-452],5);
 poly([12,-416,82,-380,12,-348],cloth,6);oval(0,0,32,38,skin);g.restore()}
 }
 g.save();g.translate(0,t*6);
 rect(131,176,338,350,skin,13,135);
 oval(206,422,32,14,'#f49b78',0);oval(394,422,32,14,'#f49b78',0);
 eyes(365,72,o.blink,mood);
 if(mood==='shock')oval(299,458,24,32,k);
 else if(mood==='mad')line([260,474,300,449,340,474],13);
 else {poly([250,439,352,439,328,478,285,478],white,9)}
 if(cap){for(let s of [-1,1])oval(300+s*40,426,48,19,'#75493a',6);
 poly([135,242,82,128,163,73,429,73,508,123,452,242],white);
 rect(119,200,353,73,'#22324b',10,30);line([154,245,430,245],10,gold);oval(295,173,37,41,gold);label('⚓',191,48)}
 else if(med){
 rect(122,131,349,156,metal,11,80);rect(268,116,55,169,'#d6e4ed',8,18);
 rect(95,244,404,54,'#647184',10,20);
 for(let x=140;x<480;x+=62)oval(x,270,7,7,white,0);
 }
 else {rect(113,133,368,159,'#596438',13,95);rect(90,245,415,49,cloth,11,24);
 rect(264,167,64,50,white,5);rect(264,191,64,26,'#da3744',0,1)}
 g.restore();
 if(med){
 poly([48,610,210,610,204,766,131,839,52,761],gold);
 poly([65,628,192,628,184,750,131,812,69,749],cloth,5);
 line([130,644,130,766],19,white);line([88,687,172,687],19,white)}
 if(pose==='shell'){
 poly([243,766,243,586,265,531,300,493,335,531,357,586,357,766],gold);
 rect(238,586,124,77,'#596438');rect(230,752,140,30,'#bc7634');
 for(let x of [225,375])oval(x,676,40,38,skin)}
}
function bucket(p,{t,f}){
 let {g,oval,line,poly,star,k,white,gold}=art(p);
 let glow=g.createRadialGradient(300,520,55,300,520,298);
 glow.addColorStop(0,'#ffffae');glow.addColorStop(.62,'#ffb72b99');glow.addColorStop(1,'#ffad0000');
 oval(300,520,298,370,glow,0);
 g.save();g.translate(300,530);g.rotate(.032*t);
 for(let [c,w] of [[k,31],['#e6a242',15]]){
 g.beginPath();g.arc(0,-29,165,Math.PI,2*Math.PI);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 poly([-181,-56,181,-56,145,185,80,202,0,205,-80,202,-145,185],'#b15d2f',12);
 for(let j=-3;j<=2;j++){
 let x=60*j,y=48*j;
 poly([x,-56,x+60,-56,y+48,201-2*(j+1)**2,y,201-2*j*j],['#9b4c29','#cb7430','#f6b246','#e89639','#cd722f','#99421f'][j+3],5);
 line([x+23,16,y+27,64,y+19,111],5,'#863c25')}
 for(let y of [-28,124]){
 let r=y<0?182:161;
 poly([-r,y,0,y+24,r,y,r-4,y+36,0,y+60,4-r,y+36],'#554146',7);
 for(let s of [-1,0,1])oval(s*r*.76,y+42-15*Math.abs(s),7,7,gold,2)}
 oval(0,-59,181,36,'#ffca55',9);oval(0,-59,154,21,'#622d22',4);
 for(let x of [-166,166])oval(x,-30,19,19,gold,6);
 g.restore();
 for(let j=0;j<7;j++){let a=j*6.28/7+f*.014;star(300+224*Math.sin(a),509+255*Math.cos(a),21+15*Math.sin(j+f*.19),j%2?white:gold)}
}
function relic(p){
 let {rect,oval,line}=art(p);
 rect(122,469,356,193,'#91a8bf',10,92);rect(96,608,408,55,'#53627a');line([283,485,283,602],26,'#dce5ff');
 for(let x=147;x<479;x+=63)oval(x,635,8,8,'#ffd37f',0);
}
function plaque(p){
 let {rect,label,line,gold,white}=art(p);
 rect(25,377,550,242,'#152b43',8,12);label('MODENA',473,79,white);line([100,499,500,499],5,gold);label('1325',582,76,gold)
}
const places=['town','town','town','well','well','town',...Array(7).fill('field'),'gallery'];
const views=[[7.7,1.83,1.1],[4.8,1.36,1.51],[6.7,1.32,1.16,0,3],[10.3,1.78,1.6],[6.55,1.55,1.85],[10.24,1.8,.87,0,-3],[16.8,1.46,10.4,0,0,18.2],[12.3,1.35,3.25],[4.3,1.39],[10,1.36,3.2,0,4],[10.5,1.57,1.22,0,-4],[5.7,1.54,1.22,0,-4,4.42],[8.45,1.74,1],[9.5,1.61,2.16,0,0,6.6]];
const jumps=[3,6,13],beats=[97,202,272,431,522,573,822,896,928,980,1105,1196,1427];
export function actorsAt(f,T){
 const {i,u,a,list,put,fx}=stage(f,T);
 function guard(x,z,s,blue,mood='mad',run=false,roll=0,flip=blue){
 put(man,x,z,s,{med:true,blue,mood,run,flip,tan:list.length%4===2},0,roll)}
 function loot(x,y,z,s){put(bucket,x,z,s,{fx:true},y-1.02*s)}
 switch(i){
 case 0:
 guard(-.79,-.7,1.12,false);guard(.79,-.7,1.12,true);loot(0,.94,.54,1.32);break;
 case 1:
 for(let j=-2;j<=2;j++)put(relic,j*.53,-Math.abs(j)*.33,.65,{},-.44,j*.09);
 loot(0,1.45,.22,1.59+.25*M.back(ramp(f,187,203)));break;
 case 2:for(let s of [-1,1])guard(s*.76,0,1.12,s>0,'mad',false,s*(.05+.075*M.back(ramp(f,262,274))),s<0);break;
 case 3:
 for(let j of [-1,1])guard(j*(1.66-u*.46),.25,.91,true,'shock',true,j*.18,j>0);
 loot(0,1.45,-.61,.86);break;
 case 4:{
 let r=M.back(ramp(f,411,434));guard(.91,.41,.86,true,'',false,.11);
 loot(-.13+.35*r,1.33+.85*r,.27,.99);break}
 case 5:
 for(let j=-1;j<=1;j++)guard(j*1.23,-Math.abs(j)*.78+u*.48,1,true,'',true,-.045);
 loot(0,2.54,.44,1.13);break;
 case 6:
 for(let row=3;row>=0;row--)for(let j=-3;j<=3;j++)
 guard(j*.97+(row%2-.5)*.32,1.96-row*1.93+u*.89,.866,false,'mad',true,-.043);
 break;
 case 7:
 for(let j=-3;j<=3;j++)guard(j*.83,-Math.abs(j)*1.15,.85,true,j===0?'shock':'mad');break;
 case 8:guard(-.06,0,1.02,true,'shock');fx('fxSweat',.18,1.63,.12,1.32);fx('fxExclaim',-.59,2.15,.17,.71);break;
 case 9:{
 let chase=M.smooth(ramp(f,922,970)),rush=M.back(ramp(f,876,908));
 for(let j=-1;j<=1;j++)guard(j*.93+chase*j*.72,-1.45+chase*2.4,.91,false,'shock',true,(.07+chase*.32)*j);
 for(let s of [-1,1])guard(s*(1.89-.69*rush+.55*chase),.32,1.02,true,'mad',true,s*.26,s===1);
 fx('fxSpeedlines',0,1.6,.82,2.45);if(f>=928)fx('fxDust',0,.28,1,1.3);break}
 case 10:
 for(let j=0;j<3;j++)guard(-1.4+j*1.06+u*.51,-1.6+j*.83,.87+j*.07,j===0,j?'shock':'mad',true,-.19,false);
 fx('fxDust',-.62,.11,.56,1.12);fx('fxSpeedlines',0,1.49,.6,2.21);break;
 case 11:loot(0,1.61,0,1.76);break;
 case 12:
 guard(-.79,0,1.09,true,'',false,-.045,false);guard(.79,-.37,.95,false,'shock',false,.05,true);
 loot(-.14-.56*M.back(ramp(f,1184,1205)),2.66,.15,1.16);fx('fxSweat',.96,1.37,.25,1);break;
 case 13:
 loot(0,1.84,.06,1.27+.044*M.spring((f-1427)/30));
 put(plaque,0,.788,.94,{fx:true},-.44);break;
 }return list
}
