import {cuts,lights} from './cuts.js';
import {camFromKeys,blinkAt,idle,walk,q,M,ramp} from './motion.js';
export const TOTAL=cuts.at(-1), SHOTS=cuts.slice(0,-1);
export const shotAt=f=>SHOTS.findLastIndex(v=>f>=v);
const day={sky:'#fff5ed',ground:'#f2c6a1',hemi:1.65,sun:'#fff2de',sunI:2.1,az:34,el:49,fogNear:7,fogFar:38,skyTop:'#1475c9',skyHor:'#ffefc4',shadowExt:10,sat:1.13};
const night={...day,sky:'#9bc1ff',ground:'#8261c3',hemi:1.1,sun:'#bddfff',sunI:1.35,skyTop:'#101137',skyHor:'#4568ab',fogFar:29};
export const LIGHTS={day,twist:{...night,skyHor:'#161535'},'night-blue':night,golden:{...day,sky:'#ffdba6',ground:'#f27c59',skyTop:'#dc4936',skyHor:'#ffcc68',sun:'#ffb25b',el:24,fogFar:28}};
export function lightFor(i){let l=LIGHTS[lights[i]];return {...l,fog:l.skyHor}}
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
function bear(p,o){
 let {g,k,white,gold,oval,rect,poly,line,label,star,eyes,limb}=art(p);
 let {pose,t,step,f}=o,c='#99502e',dark='#693629',tan='#edac65';
 for(let s of [-1,1]){
 let x=300+s*(99+step*45),y=934-54*Math.max(0,s*step);
 limb([300+s*87,790,x,y-15],116,dark);oval(x,y-14,92,49,c);
 for(let a=-1;a<=1;a++)oval(x+a*34,y+8,9,15,tan,3)}
 oval(300,640,207,256,c,14);oval(300,676,143,169,tan,0);
 const lift=pose==='crate'?M.back(ramp(f,1170,1196)):1;
 for(let s of [-1,1]){
 let x=300+s*219,y=714+step*s*96+t*17;
 if(pose==='fight'||pose==='salute'&&s===1||pose==='mug'&&s===-1)y=338+36*t;
 if(pose==='crate')y=836-171*lift;
 limb([300+s*148,544,x,560,x,y],99,c);oval(x,y,55,61,dark);
 if(y<410){oval(x,y+8,30,26,tan,0);for(let a=-1;a<=1;a++)oval(x+26*a,y-24,9,12,tan,0)}
 }
 g.save();g.translate(0,t*6);
 for(let x of [139,461]){oval(x,192,78,79,c,13);oval(x,195,45,47,'#53283a',0)}
 rect(90,145,420,367,c,14,162);
 eyes(308,95,o.blink,o.mood);
 oval(300,413,113,85,tan,6);
 oval(300,376,57,34,k,4);oval(282,365,16,7,'#86595c',0);
 line([300,405,300,436,278,453,253,439],9);line([300,436,322,453,347,439],9);
 if(o.hat){
 poly([145,182,180,78,390,44,464,139,439,196],'#667345',12);rect(143,153,323,59,'#889453',10,16);
 rect(272,97,64,58,white,6);rect(272,126,64,29,'#da3348',0,2);
 }
 g.restore();
 if(o.hat){
 rect(143,502,314,64,'#ce3035',10,24);line([167,523,431,523],20,white);
 if(pose==='rank'){
 let h=M.back(ramp(f,1343,1360));g.save();g.translate(300,676);g.scale(h,h);
 poly([-100,-99,100,-99,100,30,0,110,-100,30],'#344d43');
 for(let y of [-51,7])line([-70,y,0,y+43,70,y],31,gold);g.restore()}}
 if(pose==='crate'){
 g.save();g.translate(0,167*(1-lift));rect(51,547,498,239,'#b8783d',12);
 for(let y of [581,642,703])line([56,y,543,y],5,dark);
 for(let x of [96,461]){rect(x,543,42,246,'#616052',7);for(let y of [569,765])oval(x+20,y,7,7,white,0)}
 rect(164,614,272,95,dark,0);label('100 LB',681,54,white);
 for(let x of [57,543])oval(x,704,42,59,c);
 g.restore()}
 if(pose==='mug'){g.save();g.translate(0,93*(1-M.back(ramp(f,453,471)))+t*8);
 rect(113,419,113,135,gold,12,39);rect(26,372,144,219,'#f99217',10,20);line([56,430,56,555],16,white);
 for(let x of [55,100,143])oval(x,377,42,36,white,5);g.restore()}
}
function book(p,{f}){
 let {rect,oval,label,line,k,gold,white}=art(p);
 rect(65,191,470,630,'#24493f',14,31);rect(92,221,417,566,'#fff2c3',8);
 label('POLISH ARMY',294,45);line([122,314,476,314],5);
 label('PAYBOOK',399,66);oval(300,505,76,73,'#a65c39');
 for(let x of [251,349])oval(x,462,24,24,'#754332',6);
 for(let x of [273,327])oval(x,504,7,12,k,0);
 oval(300,541,35,25,'#ffcc86',3);oval(300,532,14,10,k,0);
 label('WOJTEK',643,54);label(f>=789?'Nº  ••••  /  22':'22 COMPANY',695,32);
 if(f>=846){rect(134,705,332,64,'#bc3531',4);label('PRIVATE',756,48,white)}
}
const places=[...Array(5).fill('iran'),...Array(5).fill('port'),'battle','battle','battle','stage'];
const views=[[5.93,1.64,1],[6,1,1.55],[7.7,1.43,1.3],[6.5,1.46,1.7,0,4],[5.45,1.77],[7.6,1.76,1.56,0,0,9],[4.12,1.52],[4.4,1.41,1.6,0,-3],[4.25,1.42],[8.42,1.51],[9.7,1.78,2.21,0,-3],[6.17,1.52,1.22],[9.5,1.69,1,0,4],[8.6,1.63,1,0,-3,8.1]];
const jumps=[1,5,10,13],beats=[126,412,474,601,846,1011,1100,1176,1266,1308,1358,1424];
export function actorsAt(f,T){
 const {i,a,u,list,put,fx}=stage(f,T),v=Math.sin(f*.27);
 const B=(x,s,pose,z=0,roll=0)=>put(bear,x,z,s,{pose,hat:i===0||i>=9,run:[2,5,12].includes(i)},0,roll);
 const H=(x,z,pose,mood,s=1,roll=0)=>put(man,x,z,s,{pose,mood,run:[2,5,10].includes(i)},0,roll);
 switch(i){
 case 0:B(0,1.51,'salute');if(f>=126)fx('fxExclaim',.71,3.16,.1,.76);break;
 case 1:H(-.55,0,'','',.94,-.08);B(.51,.42,'salute',.13,.08);if(f>=318)fx('fxExclaim',.54,1.19,.25,.6);break;
 case 2:H(-.76,-.8+u);B(.57,.49+.86*M.smooth(u*1.4),'',-.78+u);break;
 case 3:H(-.65,-.12,'fight','shock',1.05,-.18+.1*v);B(.66,1.21,'fight',0,.18+.1*v);fx('fxSpeedlines',0,1.48,.21,1.91);fx('fxDust',0,.23,.3,.92);break;
 case 4:B(.05,1.43,'mug',0,-.053);break;
 case 5:H(-.79,-.6+u);B(.63,1.32,'',-.7+u);break;
 case 6:H(0,0,'captain','mad');if(f>=601)fx('fxExclaim',-.56,2.15,.03,.77);break;
 case 7:H(-.12,0,'idea');fx('fxExclaim',.52,2.01,.06,.84);break;
 case 8:put(book,0,.1,1.27,{},.04,-.08+.1*u);break;
 case 9:B(-.69,1.26,'salute');H(.71,-.25,'captain','shock');put(book,-.17,.46,.61,{},.28,.12);fx('fxSweat',.91,1.62,.16,1.06);fx('fxExclaim',.81,2.31,.1,.75);break;
 case 10:B(-.95,1.29,'',-.95);for(let j=0;j<3;j++)H(.11+j*.68+.25*u,-j*.48+.23,'shell','mad',.97,-.075);break;
 case 11:B(.05,1.37,'crate',0,.1*(1-M.smooth((f-1171)/20)));if(f>=1176&&f<1196)fx('fxDust',0,.16,.25,.72);break;
 case 12:B(-.63+u*1.31,1.37,'crate',-.42+.85*u,-.115);fx('fxSpeedlines',0,1.48,.66,2.47);break;
 case 13:B(-.53,1.44,'rank');H(.93,-.12,f>=1402?'salute':'','shock',.84);if(f>=1424)fx('fxExclaim',.89,2.06,.12,.84);break;
 }return list
}
