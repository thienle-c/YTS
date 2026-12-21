import {cuts,lights} from './cuts.js';
import {camFromKeys,blinkAt,idle,walk,q,M,ramp} from './motion.js';
export const TOTAL=cuts.at(-1), SHOTS=cuts.slice(0,-1);
export const shotAt=f=>SHOTS.findLastIndex(v=>f>=v);
const day={sky:'#fff5ed',ground:'#f2c6a1',hemi:1.65,sun:'#fff2de',sunI:2.1,az:34,el:49,fogNear:7,fogFar:38,skyTop:'#007bee',skyHor:'#74e8ff',shadowExt:10,sat:1.13};
const night={...day,sky:'#9bc1ff',ground:'#8261c3',hemi:1.1,sun:'#bddfff',sunI:1.35,skyTop:'#101137',skyHor:'#4568ab',fogFar:29};
export const LIGHTS={day,twist:{...night,skyHor:'#472986'},'night-blue':night,golden:{...day,sky:'#ffdba6',ground:'#f27c59',skyTop:'#ec4145',skyHor:'#ffb64d',sun:'#ffb25b',el:24,fogFar:28}};
export function lightFor(i){let l=LIGHTS[lights[i]];return {...l,fog:l.skyHor,...([8,9].includes(i)?{fogNear:15,fogFar:50}:i===7?{fogNear:10,fogFar:32}:{})}}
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
 const data={...opt,blink:blinkAt(f,j)===1&&!(i===13&&f>1229&&f<1259),t:q(Math.sin(f*.13+j)),step:opt.run?phase:0,f};
 list.push({x,y:y+s*(b.bob+(opt.run?.07*Math.abs(phase):0)),z,s,roll:roll+b.tilt*.014,flip:opt.flip,blob:!opt.fx,shadow:!opt.fx,key:fn.name+JSON.stringify(data),draw:p=>fn(p,data,T)})
 }
 function fx(kind,x,y,z,s=1){put(function effect(p){T[kind](p,kind==='fxExclaim'?'!':kind==='fxDust'?(f-a)%21/21:f/30)},x,z,s,{fx:true},y-1.069*s)}
 return {i,a,u,list,put,fx}
}
export const fxAt=()=>[];
function man(p,o){
 const {g,k,white,gold,oval,rect,poly,line,label,star,eyes,limb}=art(p);
 let {mood,role,step,t,pose}=o,army=role==='army',farm=role==='farm',adm=role==='admiral',skin=o.tan?'#cb8054':'#ffca83',
 coat=army?'#1553aa':farm?'#ed5c22':adm?'#143a70':'#902640';
 for(let s of [-1,1]){
 let x=300+s*(67+step*56),y=935-Math.max(0,s*step)*82;
 limb([300+s*51,733,x,y],60,army?'#69baf4':farm?'#534073':'#27395a');
 rect(x-52,y-42,107,78,'#542d29',11,24);line([x-42,y+25,x+43,y+25],12)}
 rect(170,465,260,324,coat,14,50);
 if(farm){
 poly([184,509,226,508,238,601,362,601,378,509,415,509,418,760,182,760],'#3c6398');
 for(let x of [213,388])oval(x,613,12,12,gold,6);
 rect(247,642,106,65,'#5281b2',7)
 }else{
 poly([235,501,300,575,365,501],white,8);
 for(let n=0;n<4;n++)oval(300,584+n*44,10,10,gold,5);
 rect(168,741,264,38,'#50352b',8);rect(269,737,62,47,gold,7)}
 for(let s of [-1,1]){
 let x=300+s*202,y=704+step*s*112+t*12;
 if(pose==='worry'){x=300+s*173;y=418+9*t}
 if(pose==='paper'&&s===1){x=499;y=481+20*t}
 if((pose==='wave'&&s===1)||(adm&&s===1)){x=300+s*(217+t*12);y=adm?615-285*M.back(ramp(o.f,915,926)):367+t*66}
 limb([300+s*101,541,300+s*198,593,x,y],51,coat);
 oval(x,y,36,42,skin);
 if(adm&&s===1){
 for(let j=-1;j<=1;j++)limb([x+j*18,y-17,x+j*28,y-67+12*Math.abs(j)],13,skin);
 oval(x,y,37,42,skin,5)}
 if(pose==='paper'&&s===1){
 rect(383,y-99,190,217,'#ffe396',11,5);
 for(let m=0;m<3;m++)line([409,y-57+m*29,544-m*11,y-57+m*29],10);
 poly([471,y+57,481,y+137,505,y+114,534,y+131,522,y+49],'#c5253b',6);
 oval(498,y+56,34,34,'#ed3d29',7);oval(498,y+56,17,17,gold,0);oval(399,y+45,29,33,skin)}
 }
 g.save();g.translate(0,t*5);
 rect(133,166,334,354,skin,14,130);
 for(let x of [203,397])oval(x,417,31,15,'#f3946c',0);
 eyes(358,73,o.blink,mood);
 if(mood==='shock')oval(300,453,23,32,k);
 else if(mood==='mad')line([261,476,300,456,339,476],14);
 else poly([247,436,353,436,330,477,280,477],white,9);
 if(army){
 poly([127,251,100,117,149,86,454,135,475,251],'#1552a1',14);
 rect(128,203,345,56,'#10326b',10);
 poly([132,243,475,243,512,271,417,294,243,279,133,263],'#21223b',10);
 line([157,117,246,126],10,'#438ce0')
 }else if(farm){
 rect(162,74,279,192,'#ffbc27',12,57);
 for(let j=0;j<7;j++)line([204+29*j,117,184+j*29,143],7,'#cb7428');
 rect(153,169,294,62,'#d73824',10);
 oval(302,242,254,44,'#ffcf47',14);line([99,238,206,226],10,'#ffe684')
 }else{
 rect(149,40,303,202,adm?'#19324a':'#48183e',13,29);
 rect(143,164,314,67,adm?'#126aa6':'#b73e37',8);
 rect(84,216,433,55,'#20203b',13,28);
 for(let s of [-1,1]){let c=adm?'#fff2da':'#66342b';
 poly([300,417,300+s*50,402,300+s*81,430,300+s*110,421,300+s*85,459,300+s*37,458,300,443],c,8)}
 }
 g.restore()
}
function tuber(p,x,y,s,a=0){
 const {g,k,oval,line}=art(p);
 g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
 oval(0,0,96,63,'#d17322',10);oval(-6,-10,86,49,'#ffb32a',0);
 oval(-38,-35,24,8,'#ffe482',0);
 for(let [X,Y] of [[-64,-7],[19,-26],[54,7],[-16,21],[9,39]])oval(X,Y,7,5,'#a04c1a',0);
 g.restore()
}
function spud(p,o){tuber(p,300,809,2.15,1.8*o.t)}
function pig(p,o){
 const {g,k,white,oval,rect,poly,line,eyes}=art(p);
 let c='#ff8691',d='#d83d65',light='#ffadb0',t=o.t;
 for(let s of [-1,1]){
 let x=300+s*119;rect(x-48,760,96,194,c,13,34);rect(x-51,911,102,61,'#763848',11,22);line([x,968,x,946],9)}
 oval(300,738,209,172,d,14);oval(300,722,197,150,c,0);oval(300,763,137,102,light,0);
 for(let s of [-1,1])oval(300+s*171,751+16*t,50,67,d,10);
 g.save();g.translate(300,493+o.dip+9*t);g.rotate(t*.047);g.translate(-300,-493);
 for(let s of [-1,1]){
 g.save();g.translate(300+154*s,367);g.rotate(s*(.18+.1*t));
 poly([-62,-13,-42,-140,0,-183,65,-145,83,-59,58,39],c,13);
 poly([-43,-28,-16,-119,14,-130,54,-62,25,12],d,5);g.restore()}
 rect(52,297,496,396,c,15,178);
 oval(300,527,215,153,light,0);
 for(let s of [-1,1]){
 let x=300+s*107;
 oval(x,452,44,57,white,9);
 if(o.blink)line([x-30,453,x+30,453],15);
 else{oval(x-s*6,459,23,36,k,0);oval(x-s*6-7,443,9,12,'white',0)}
 let a=o.wow?-17:8;line([x-31,380+s*a,x+30,380-s*a],12);
 oval(300+166*s,542,37,20,'#ff6176',0)}
 oval(300,549,114,76,d,12);oval(300,538,100,59,'#ff7683',0);
 for(let x of [256,344])oval(x,546,20,31,'#6b2444',0);
 if(o.wow)oval(300,653,24,23,k,0);else line([242,632,265,651,319,648,347,626],10);
 if(o.food)tuber(p,351,669+Math.sin(o.f*.6)*5,.86,.23);
 g.restore()
}
function banner(p,x,y,w,us){
 const {g,k,poly,line,rect}=art(p);
 g.save();g.translate(x,y);g.scale(w/360,w/360);
 const blue='#103e99',red='#f51d35';
 rect(0,0,360,200,us?'white':blue,0,0);
 if(us){
 let count=0;
 for(let j=0;j<13;j++)rect(0,j*200/13,360,200/13+.15,j%2?'white':red,0,0);
 rect(0,0,157,1400/13,blue,0,0);
 for(let row=0;row<5;row++)for(let col=0;col<7-row%2;col++){
 let X=12+22*col+11*(row%2),Y=12+20.8*row,v=[];
 for(let a=0;a<10;a++){let r=a%2?4.2:10.4;v.push(X+Math.sin(a*Math.PI/5)*r,Y-Math.cos(a*Math.PI/5)*r)}
 poly(v,'white',0);count++}
 if(count!==33)throw Error('Invalid US flag')
 }else{
 g.save();g.beginPath();g.rect(0,0,360,200);g.clip();
 for(let s of [-1,1]){
 g.save();g.translate(180,100);g.rotate(s*Math.atan2(200,360));
 rect(-244,-20,488,40,'white',0,0);
 rect(-244,0,244,13.33,red,0,0);rect(0,-13.33,244,13.33,red,0,0);g.restore()}
 for(let [b,c] of [[66,'white'],[40,red]]){rect(180-b/2,0,b,200,c,0,0);rect(0,100-b/2,360,b,c,0,0)}
 g.restore()}
 rect(0,0,360,200,null,9,0);g.restore()
}
function usflag(p,o){
 const {rect,oval,gold}=art(p);rect(25,84,18,891,'#ad6031',6);oval(34,78,21,21,gold,6);
 banner(p,43,107,515,true)
}
function chart(p,o){
 const {g,k,white,gold,oval,rect,poly,line,label,star}=art(p);
 rect(10,69,580,861,'#ab5329',14,30);
 rect(18,58,564,852,'#ffdb73',11,26);
 rect(37,80,526,805,'#20bdd9',8,9);
 g.save();g.beginPath();g.rect(40,84,520,797);g.clip();
 for(let x=0;x<900;x+=55){line([x,40,x,950],2,'#82e7f0');line([0,x,600,x],2,'#82e7f0')}
 const land=[[-20,155,95,215,140,331,131,347,206,416,190,444,223,514,187,554,134,524,94,539,22,470,-23,436],[389,101,410,221,478,340,455,392,500,460,469,492,498,533,443,624,485,679,459,739,511,846,568,899,630,910,620,54],[-10,633,95,601,162,632,205,613,325,648,368,686,412,768,354,723,410,869,460,902,3,941]];
 for(let v of land){g.save();g.translate(0,12);poly(v,'#287555',6);g.restore();poly(v,'#99d64f',5)}
 for(let [x,y,r] of [[250,389,16],[310,385,14],[360,405,28],[398,452,14],[373,524,13],[405,566,19],[193,352,14]]){
 oval(x,y,r,r*1.34,'#90cb47',5)}
 poly([256,439,286,424,315,461,307,483,331,529,317,564,286,545,254,548,230,485],gold,7);
 if(!o.shake){
 banner(p,61,134,222,false);banner(p,317,134,222,true);
 rect(104,286,390,66,k,0,13);label('SAN JUAN ISLAND',334,34,white);
 g.save();g.translate(125,432);g.rotate(.65);label('VANCOUVER',0,21,k,0);label('ISLAND',24,21,k,0);g.restore();
 label('WASHINGTON',746,31,k,190);label('TERRITORY',781,29,k,190);
 label('N',342,30,k,517);poly([517,349,501,397,517,385,533,397],white,4)
 }else{
 label('SAN JUAN',274,54,k);label('ISLAND',323,46,k);
 for(let X of [155,447])star(X,300,23,white)
 }
 let y=415-135*(1-M.back(ramp(o.f,210,225)))+o.t*5;
 g.save();g.translate(284,y);
 poly([-34,14,0,75,34,14],'#f22b35',6);oval(0,0,39,39,'#f22b35',6);oval(0,0,16,16,'white',4);g.restore();
 if(o.shake){
 let d=M.back(ramp(o.f,990,1007));
 g.save();g.translate(300,581+Math.sin(o.f*.4)*10*d);
 for(let s of [-1,1]){
 g.save();g.translate(s*167*(1-d),0);g.scale(s,1);
 poly([92,-59,370,-119,370,130,91,72],s<0?'#1956c2':'#ad2a43',10);
 rect(82,-61,44,130,white,8,5);
 for(let x of [157,197])oval(x,40,11,11,gold,5);
 poly([85,-44,33,-43,-68,-4,-59,50,16,68,85,49],'#ffc177',9);g.restore()}
 if(d>.8){poly([86,-43,24,-68,-19,-59,-63,-18,-58,1,-35,9,7,-18,52,20,87,-4],'#ffcd8d',8);
 for(let j=0;j<3;j++){g.save();g.translate(-50+28*j,42+6*j);g.rotate(.5);rect(-16,-13,32,53,'#ffd193',6,15);g.restore()}}
 g.restore();
 if(d>.92){for(let x of [175,407])star(x,486,32+o.t*6,'#fffba2')}
 if(o.f>=1049){rect(172,715,256,88,k,0);label('1872',784,69,gold)}
 }
 g.restore()
}
function dateCard(p){const {label,rect,white,k,gold}=art(p);rect(98,398,404,168,k,0,37);label('1859',530,144,gold)}
function gull(p,o){const {line}=art(p);let y=420+o.t*118;line([74,y,188,421,300,520,412,421,526,y],32);line([74,y,188,421,300,520,412,421,526,y],15,'white')}
const places=['islet','farm','room','farm','farm','farm','farm','parade','fleet','shore','deck','room','stage','stage'];
const views=[[7.4,1.41,3.02,0,0,6.62],[5.72,1.37,1.51,0,-3],[6.54,1.93,1.93,0,1,6.18],[7.2,1.26,1.86],[5.32,1.19,1.74,0,3],[4.85,.78,1.21],[7.93,1.37,1.39,0,3],[9.68,1.74,1.12,0,-2],[11.65,.05,8.55,0,0,12.45],[10.82,1.51,5.4,0,-1,10.56],[5.21,1.59,1.16,0,3],[6.51,1.92,1.92,0,-2,6.14],[7,1.38,1.15],[6.38,1.35,1.17,0,-2,5.64]];
const jumps=[3,7,11,13],beats=[102,152,223,360,412,452,519,605,674,831,923,1005,1231];
export function actorsAt(f,T){
 const {i,u,list,put,fx}=stage(f,T);
 const H=(x,z,s,role,pose,mood,flip=false,roll=0)=>put(man,x,z,s,{role,pose,mood,flip,run:pose==='walk'},0,roll);
 const B=(x,z,s,food,wow,dip=0,y=0)=>put(pig,x,z,s,{food,wow,dip},y);
 switch(i){
 case 0:B(0,.48,1.18,true,f>=101,0,.23);put(dateCard,0,-.35,1.13,{fx:true},1.67);
 if(f>100)fx('fxExclaim',.79,2.22,.54,.85);break;
 case 1:B(0,0,1.57,true,true,65*(1-M.back(ramp(f,140,154))));fx('fxExclaim',.86,2.68,.1,.82);break;
 case 2:put(chart,0,0,1.74,{fx:true},.09);break;
 case 3:H(-.56,-.41,1.07,'farm','worry','shock',false,-.05);
 B(.56,.17,.86,false,false,75);if(f>=360)fx('fxExclaim',-.52,2.37,0,.61);break;
 case 4:B(0,0,1.38,f>=399,false,95*(1-M.back(ramp(f,395,411))));
 if(f<399)put(spud,.28,.31,.41,{fx:true},.29);if(f>=400&&f<417)fx('fxDust',-.42,.31,.44,.56);break;
 case 5:put(spud,.33-u*.62,0,1.04,{},.2+.36*Math.abs(Math.sin(2*Math.PI*u))*(1-u),.18*u);
 for(let j=0;j<3;j++)put(gull,-.6+j*.49,-1.71,.42,{fx:true},.61+u*(.78+j*.17));break;
 case 6:H(-.79,-.12,1.07,'clerk','paper','mad');H(.65,0,1.07,'farm','worry','shock',false,-.09);
 fx('fxSweat',.89,1.65,.1,.94);if(f>505)fx('fxExclaim',.57,2.52,.15,.77);break;
 case 7:put(usflag,-.28,-1.27,1.85,{fx:true});
 for(let j=0;j<3;j++)H(-1.25+.98*j+u*.54,.41-j*.49,1.03-j*.05,'army','walk','mad',false,-.055);
 fx('fxDust',-.9,.24,.65,.56);break;
 case 8:if(f>=674&&f<693)fx('fxSpeedlines',0,1.2,.7,3.63);break;
 case 9:H(.89,1.46,.99,'army','worry','shock');fx('fxSweat',1.1,1.64,1.64,1.05);break;
 case 10:H(-.11,0,1.18,'admiral','halt','mad');if(f>=923)fx('fxExclaim',.68,2.28,.16,.91);break;
 case 11:put(chart,0,0,1.74,{fx:true,shake:true},.09);break;
 case 12:H(-.68,0,1.04,'farm','wave','',true);H(.66,0,1.04,'army','wave','');fx('fxSweat',-.47,1.58,.16,.74);break;
 case 13:B(0,0,1.42,true,f>=1231,44*(1-M.back(ramp(f,1218,1232))),.04);
 if(f>=1230)fx('fxSpeedlines',0,1.35,.24,1.98);break;
 }return list
}
