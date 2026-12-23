import fs from 'node:fs';
import {createRequire} from 'node:module';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {drawB2Stickman,registerBundledFonts,handArrow} from '../../vendor/stickman-video-director/skills/directing-stickman-videos/scripts/b-code-motion-kit.mjs';
const root='../../vendor/stickman-video-director/skills/directing-stickman-videos';
const {createCanvas}=createRequire(new URL(root+'/package.json',import.meta.url))('@napi-rs/canvas');
registerBundledFonts(root);
const read=file=>JSON.parse(fs.readFileSync('work/'+file,'utf8'));
const {cuts,frames}=read('cuts.json'),{words}=read('words.b2.json');
const C=createCanvas(1080,1920),g=C.getContext('2d');
const k='#352c26',paper='#f5ecd9',white='#fffcf1',red='#bc5140',navy='#354c64',sea='#8ebbbc',sage='#799477',sun='#efba53',pink='#eda087',brown='#a96546',wood='#c38652';
const {sin,cos,PI}=Math,cl=v=>Math.min(1,Math.max(0,v)),ease=x=>cl(x)**2*(3-2*cl(x));
let f,t,i,u,seed=459,stars,stripes,ships;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const at=(n,d=10,lead=2)=>ease((f-Math.round(words[n].start*30)+lead)/d);
function loc(x,y,s,a,fn){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);fn();g.restore()}
function paint(path,c,w=2,edge=k){if(c){g.fillStyle=c;g.fill(path)}if(w){g.lineWidth=w;g.strokeStyle=edge;g.stroke(path)}}
const {Path2D}=createRequire(new URL(root+'/package.json',import.meta.url))('@napi-rs/canvas');
function path(d,c,w=2,edge=k){paint(new Path2D(d),c,w,edge)}
function el(x,y,rx,ry,c,w=2,edge=k,a=0){let p=new Path2D();p.ellipse(x,y,rx,ry,a,0,2*PI);paint(p,c,w,edge)}
function rect(x,y,w,h,c,l=2,r=2,edge=k){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,c,l,edge)}
function poly(v,c,w=2,edge=k){let p=new Path2D();p.moveTo(...v[0]);for(let xy of v.slice(1))p.lineTo(...xy);if(c)p.closePath();paint(p,c,w,edge)}
function line(x,y,X,Y,w=2,c=k){poly([[x,y],[X,Y]],null,w,c)}
function txt(str,x,y,size=22,c=k){g.font=size+'px ComicNeueBold';g.fillStyle=c;g.textAlign='center';g.fillText(str,x,y)}
function grain(){
 let p=createCanvas(1080,1920),a=p.getContext('2d'),im=a.createImageData(1080,1920);
 for(let j=0;j<im.data.length;j+=4){let n=rand();im.data[j]=im.data[j+1]=im.data[j+2]=n>.52?255:41;im.data[j+3]=Math.floor(rand()*16)}
 a.putImageData(im,0,0);a.lineWidth=.9;
 for(let j=0;j<11000;j++){let x=rand()*1080,y=rand()*1920;a.strokeStyle=j%2?'#63422318':'#fffce638';a.beginPath();a.moveTo(x,y);a.lineTo(x+rand()*8,y+rand()*3-1);a.stroke()}
 return p
}
const texture=grain();
function cloud(x,y,s){
 loc(x,y,s,0,()=>{path('M-99 0 Q-101 -18 -72 -18 Q-58 -50 -29 -40 C-13 -90 51 -70 49 -33 Q76 -38 83 -13 Q110 -12 112 0 Z',white,1.4,'#9b8e76');line(-50,8,43,8,1,'#af9e83')})}
function bird(x,y,s){loc(x,y,s,0,()=>{let h=sin(t*5+x)*6-7; path('M-15 '+h+' Q-6 -9 0 0 Q6 -10 15 '+h,null,2)})}
function sky(y=326){
 el(411,y-110,55,55,'#f2c465',0);
 cloud(59+u*23,y-107,.81);cloud(465-u*18,y-71,.63);cloud(225+u*13,y-188,.43);
 for(let j=0;j<3;j++)bird(212+35*j+u*44,y-102-17*(j%2),.6+j*.13);
 for(let j=0;j<2;j++){
 let v=[[-150,y+130]];for(let x=-150;x<=700;x+=20)v.push([x,y+35*j-24+sin(x*.022+j)*22+cos(x*.046)*8+rand()*8]);v.push([700,y+130]);poly(v,j?'#87a192':'#a5b8b4',1.4,'#5a7068')}
}
function pine(x,y,s){
 loc(x,y,s,0,()=>{line(0,0,0,-80,4,brown);for(let h of [0,21,42]){let w=26-h*.26;poly([[-w,-12-h],[0,-62-h],[w,-12-h],[7,-16-h],[6,-10-h],[0,-13-h],[-8,-10-h],[-7,-16-h]],h?'#668a75':'#537663',1.5)}})}
function water(y){
 rect(-180,y,900,1080,sea,0);line(-100,y,700,y,1.6,'#52777c');
 for(let j=0;j<165;j++){let x=rand()*750-100+sin(t*1.4+j)*6,Y=rand()*(1010-y)+y+4;line(x,Y,x+rand()*41+3,Y+.6*sin(j+t),rand()*1.5+.6,j%3?'#63949b':'#e9e9c9')}
}
function star(x,y,r,c){let v=[];for(let j=0;j<10;j++){let a=PI*j/5,b=r*(j%2?.42:1);v.push([x+sin(a)*b,y-cos(a)*b])}poly(v,c,0)}
// Front face, hoist left. Use a clipped saltire with a counterchanged red diagonal.
function flag(x,y,w,us){
 loc(x,y,w/180,.018*sin(t*3),()=>{
 rect(0,0,180,100,us?white:'#223f69',0,0);
 if(us){
 for(let j=0;j<13;j++){rect(0,j*100/13,180,100/13+.18,j%2?white:'#b9473b',0,0);stripes++}
 rect(0,0,81,700/13,'#28476b',0,0);
 for(let j=0;j<5;j++){let n=j%2?6:7;for(let m=0;m<n;m++){star(7+m*11.15+(j%2?5.57:0),6.2+10.35*j,4.95,white);stars++}}
 }else{
 g.save();g.beginPath();g.rect(0,0,180,100);g.clip();
 for(let a of [1,-1]){loc(90,50,1,a*Math.atan2(50,90),()=>{rect(-125,-10,250,20,white,0,0);rect(-125,0,125,6.66,'#be3f38',0,0);rect(0,-6.66,125,6.66,'#be3f38',0,0)})}
 for(let [b,c] of [[33,white],[20,'#be3f38']]){rect(90-b/2,0,b,100,c,0,0);rect(0,50-b/2,180,b,c,0,0)}
 g.restore()}
 rect(0,0,180,100,null,2,0)
 })}
function pole(x,y,h,w,us){rect(x-3,y-5,6,h+5,wood,1.8);el(x,y-8,6,6,sun,1.7);flag(x+3,y,w,us)}
function sparks(x,y,a=0){loc(x,y,1,a,()=>{for(let j=-1;j<2;j++)line(12+j*4,j*11,30+j*6,j*23,3.1,red)})}
function potato(x,y,s,a=0){loc(x,y,s,a,()=>{
 path('M-29 3 Q-30 -12 -15 -16 Q0 -24 16 -15 C35 -10 34 12 16 16 Q-2 19 -12 18 Q-29 17 -29 3Z','#e0ac59',2.3);
 path('M-26 7 Q-10 19 27 1 Q23 17 8 16 Q-18 21 -26 7','#c48a40',0);
 for(let [X,Y] of [[-12,-9],[3,5],[14,-6],[-19,7],[18,6]])el(X,Y,1.65,1.23,'#83562e',0);
 line(-17,-9,-11,-12,1.9,'#ffdc91')})}
function pig(x,y,s,head,food=false){
 loc(x,y,s,0,()=>{
 path('M-90 -66 C-133 -58 -134 -98 -113 -93 C-97 -89 -117 -72 -127 -91 Q-134 -103 -141 -96',null,3);
 for(let a of [-60,45])for(let j of [-1,1]){
 loc(a+j*12,-16,1,j*sin(4*t)*.055,()=>{rect(-10,-17,20,40,j<0?'#d67c70':pink,2.2,5);path('M-10 14 L-2 15 L0 18 L3 14 L10 14 L10 23 L-10 23 Z','#695047',1.6)})}
 el(0,-67,99,64,pink,2.6);path('M-91 -46 Q-17 -4 74 -47 Q8 28 -91 -46','#d78373',0);
 for(let a of [-58,-40,-24])line(a,-101,a-4,-109,1.8);
 loc(72,-75+head*27+sin(4*t)*2,1,head*.42,()=>{
 path('M10 -41 Q49 -87 52 -70 L51 -25Z','#d88472',2.5);
 el(0,0,59,56,'#f3a58c',2.6);
 path('M-46 -23 Q-75 -45 -66 '+(-72+sin(t*6)*4)+' Q-32 -74 -16 -47 Q-19 -29 -46 -23',pink,2.6);
 path('M-44 -33 Q-59 -49 -58 -63 Q-33 -56 -26 -45Z','#cf7269',0);
 el(-13,9,13,6,'#e98277',0);
 for(let a of [-1,32]){if(f%88<3)line(a-4,-10,a+4,-10,2.6);else el(a,-10,3.2,4.9,k,0)}
 el(45,9,27,18,'#ee8e80',2.4);
 for(let a of [39,56])el(a,9,3.9,6.1,'#804444',0);
 path('M8 26 Q17 39 33 31',null,2.4);
 if(food)potato(43,39+sin(t*12)*2,.72,.3);
 })})}
function person(x,y,s,type,act='',face=1,walk=false){
 const tilt=.047*sin(t*3+x*.009)+(type==='farm'?.11:0),ph=t*9+y;
 let R=[38,-93],L=[-35,-89],re=[24,-120],le=[-24,-120];
 if(act==='point'){R=[47+26*at(46),-111-48*at(46)+sin(t*4)*4];re=[38,-146]}
 if(act==='worry'){R=[29,-188];re=[49,-135]}
 if(act==='wave'){R=[55+18*sin(t*6),-210];re=[41,-168]}
 if(act==='halt'){R=[49,-143-at(87)*55];re=[39,-144];L=[-41,-172+at(87)*72];le=[-42,-138]}
 if(walk){R=[29+sin(ph)*26,-102];L=[-30-sin(ph)*26,-101]}
 loc(x,y+sin(t*3+y)*s,s,0,()=>{
 g.scale(face,1);
 drawB2Stickman(g,{x:0,footY:0,gaze:1,blink:(f+Math.round(y))%103<3,smile:act==='wave',frown:act==='worry'||act==='point',walkPhase:ph,walkAmp:walk?.89:0,tiltHead:tilt,leftHand:L,leftElbow:le,rightHand:R,rightElbow:re,ink:k,white});
 if(type==='army'||type==='navy'||type==='clerk'){
 let c=type==='clerk'?'#73574a':navy;
 path('M-12 -157 Q0 -165 12 -157 L17 -83 L-17 -83Z',c,1.7);
 line(0,-151,0,-84,.9);
 for(let a=0;a<4;a++)el(4,-144+15*a,1.75,1.75,sun,.55);
 if(type==='army'){
 poly([[-13,-154],[-9,-157],[16,-109],[15,-100]],'#d4b28b',1.2);
 rect(-16,-105,32,6,'#5c473e',1,0);
 for(let j of [-1,1]){
 let a=ph+(j===1?0:PI),fx=j*(17*(1-(walk?.89:0)*.35))+sin(a)*18*(walk?.89:0),fy=-Math.max(0,-cos(a))*9*(walk?.89:0);
 let leg=[[0,-82],[fx*.52+(walk?2.67:0),(-82+fy)/2+fy*.35],[fx,fy]];
 poly(leg,null,6.4,k);poly(leg,null,3.6,'#8aabc1');line(fx,fy,fx+6,fy,4.7)}
 }
 if(type==='navy'){poly([[-8,-158],[0,-137],[9,-158]],white,1);line(-6,-150,6,-150,3)}
 }else{
 path('M-11 -159 L10 -159 L10 -151 L5 -144 L-10 -149 Z',red,1.6);
 poly([[-5,-149],[-18,-133],[-5,-137],[1,-148]],red,1.2)}
 loc(0,-198,1,tilt,()=>{
 if(type==='farm'){
 path('M-25 -24 L-20 -43 Q-10 -49 16 -46 L24 -24Z','#e5b869',1.8);
 rect(-23,-31,46,8,brown,1.2);el(0,-22,43,5.5,'#edc57c',1.7);
 for(let n=0;n<5;n++)line(-16+n*6,-40,-18+n*6,-36,.7,brown)}
 if(type==='army'){
 path('M-25 -18 L-29 -39 L22 -34 L27 -20Z',navy,2);path('M-2 -20 L38 -18 Q34 -12 13 -14Z',k,1);line(-24,-23,22,-23,1,'#97a8af')}
 if(type==='clerk'||type==='navy'){
 rect(-20,-56,40,36,type==='navy'?'#39414a':'#59473d',1.9);rect(-21,-31,42,9,navy,1);el(0,-22,33,4,k,1);
 path('M-7 4 Q1 0 6 4 Q12 0 20 5 Q11 10 6 6 Q0 10 -7 4',type==='navy'?'#b3aba1':'#775642',1)}
 });
 if(act==='point'){
 rect(65,R[1]-6,27,37,white,1.2);
 for(let d of [2,6,10])line(70,R[1]+d,86,R[1]+d,.9);
 el(79,R[1]+22,4,4,red,.8)}
 if(act==='halt'){
 loc(...L,.85,-.7+at(87)*1.55,()=>{rect(-58,-5,74,10,wood,1.6);rect(-60,-8,9,16,sun,1.4);rect(3,-7,14,14,sun,1.3)});
 if(f>922){for(let d=-2;d<3;d++)line(R[0],R[1],R[0]+d*3,R[1]-8+Math.abs(d),1.9);sparks(R[0]+10,R[1],-.6)}}
 })
}
function garden(){
 sky(358);rect(-120,431,830,640,'#b5b975',0);
 for(let j=-2;j<14;j++)pine(j*53,447+sin(j)*7,.6+rand()*.75);
 loc(123,441,.97,0,()=>{
 rect(-87,-86,162,95,'#bd7051');for(let j=1;j<=6;j++)line(-85,-85+j*13,75,-85+j*13,1.3,'#844735');
 rect(20,-154,22,62,wood);poly([[-102,-85],[-58,-140],[40,-140],[90,-85]],navy);
 rect(-21,-64,38,72,'#7c513a');for(let X of [-59,45]){rect(X-12,-59,28,31,'#ffe1a5');line(X+2,-59,X+2,-29);line(X-12,-44,X+16,-44)}})
 for(let j=0;j<25;j++){let x=rand()*620-40,y=453+rand()*90;line(x,y,x+7,y-4,1.3,sage)}
 for(let y of [471,500])rect(-100,y,800,12,'#c79c6e',1.6);
 for(let x=-70;x<640;x+=84){poly([[x,523],[x,454],[x+8,445],[x+16,453],[x+16,523]],'#dab687',1.7);el(x+8,478,2,2,k,0)}
 path('M-100 622 Q200 578 700 622 L700 1100 L-100 1100Z','#ce9d70',1.6,'#926043');
 for(let j=0;j<105;j++){let X=rand()*640-50,Y=rand()*445+636;line(X,Y,X+rand()*13,Y-2,1.5,'#9b6949')}
 for(let x of [-30,45,473,561,100,412,255])plant(x,770+45*cos(x),1.36)
}
function plant(x,y,s){
 loc(x,y,s,sin(t*2+x)*.03,()=>{for(let j of [-1,1,0])loc(0,0,1,j*.88,()=>{path('M0 0 Q-26 -20 0 -48 Q26 -26 0 0Z',j===0?'#779958':'#658054',1.5);line(0,0,0,-36,1)});el(0,2,25,4,'#ae7852',0)})}
function ship(x,y,s,num){
 ships++;loc(x+sin(t*.9+num)*5,y+sin(t*2.1+num)*4,s,.018*sin(t*2+num),()=>{
 el(1,4,134,9,'#527f83',0);
 for(let j=0;j<4;j++)el(0-j*13+sin(t+j)*5,-93-j*8,12+j*3,8+j*2,'#a4918080',0);
 rect(-16,-93,16,61,'#985138');rect(-18,-98,20,9,k,1);
 for(let [X,H,S] of [[-74,111,.74],[22,153,1],[83,125,.77]]){
 line(X, -H,X,-25,4.5);line(X,-H+8,-129,-35,1.2);line(X,-H+9,147,-56,1.2);
 loc(X,-H+11,S,0,()=>{for(let j=0;j<3;j++){
 let w=23+j*7,Y=j*31;line(-w-4,Y,w+4,Y,3);
 path('M-'+w+' '+Y+' q8 13 -2 28 q'+w+' -6 '+(2*w+5)+' 1 q-6 -15 -3 -29Z',j===2?'#e6cda4':white,1.8);
 line(0,Y+2,0,Y+22,1.2,'#bbac95')}})
 }
 line(95,-23,148,-56,3);
 path('M-125 -46 Q-30 -30 129 -42 L103 -4 Q7 6 -104 -3Z','#394551',2.7);
 path('M-119 -34 Q-4 -21 122 -31 L116 -21 Q0 -10 -114 -25Z',paper,1.6);
 for(let j=-6;j<7;j++)rect(j*17-4,-24-j*j*.19,8,8,k,0,1);
 line(-118,-1,116,0,2.5,white);line(-91,10,83,10,1.8,white)})}
function fleet(){
 sky(245);water(310);
 [[110,404,.62],[418,395,.62],[279,484,.8],[108,578,.81],[382,661,1.05]].forEach(([x,y,s],j)=>ship(x,y,s,j))
}
function island(){
 sky(284);water(350);
 el(270,501,236,67,'#78a6a5',0);el(270,485,217,68,'#d8b076');
 el(270,470,213,61,'#97aa6b');
 for(let j=0;j<11;j++)pine(117+30*j,455+16*sin(j),.52+rand()*.71);
 pole(72,277,208,168,false);pole(305,277,208,168,true)
}
function coastMap(){
 rect(-150,-100,900,1200,'#bed5ce',0);
 for(let x=0;x<640;x+=54)line(x,0,x,1000,.9,'#9bbbb5');
 for(let y=0;y<1000;y+=54)line(-60,y,650,y,.9,'#9bbbb5');
 path('M-70 82 L38 154 60 202 125 275 108 302 155 344 145 390 180 413 173 460 215 495 194 522 150 502 130 523 77 487 39 442 -60 400Z','#a7b98b');
 path('M360 -80 L347 120 398 211 386 260 461 355 442 413 406 419 447 472 431 531 481 584 463 668 389 715 492 970 660 1080 650 -100Z','#a7b98b');
 path('M-80 591 L32 560 119 591 188 569 315 612 362 654 374 709 304 653 326 739 397 818 375 1050 -80 1020Z','#a7b98b');
 path('M236 381 L263 379 286 407 273 429 286 452 279 473 262 460 235 453 221 416Z','#d99757',2.2);
 for(let [x,y,r] of [[299,353,19],[332,380,14],[315,425,12],[203,328,11],[183,290,15],[355,484,17],[218,373,7],[377,536,13]])el(x,y,r*.7,r*1.43,'#9fb787',1.6,k,-.58)
 loc(87,388,1,.8,()=>txt('VANCOUVER ISLAND',0,0,16));
 txt('WASHINGTON',149,667,19);txt('TERRITORY',149,690,17);
 txt('SAN JUAN',261,237,34);txt('ISLAND',261,268,23);
 handArrow(g,258,282,238,304,253,357,at(20,16),red,3);
 let p=new Path2D();p.ellipse(255,425,50,68,-.36,0,2*PI*at(21,23));paint(p,null,3.5,red);
 line(468,110,468,174);poly([[459,136],[468,103],[477,136],[468,132]],navy);txt('N',468,93,19)
}
function deck(y){
 rect(-80,y,710,420,'#c39168',1.6);
 for(let j=0;j<11;j++)line(-80,y+33*j,640,y+33*j,1.4,'#8c6147');
 for(let j=-1;j<7;j++)rect(j*107,y-133,15,133,wood,2);
 rect(-80,y-135,720,18,brown)
}
function cannon(){
 loc(147,704,1,-.06,()=>{
 poly([[-220,-25],[16,-121],[99,-82],[22,-29],[-210,-3]],wood,3);
 loc(0,-127,1,-.18,()=>{
 rect(-59,-22,220,45,'#566065',3,16);rect(132,-28,31,56,'#3f494a',3,5);
 for(let x of [-35,19,101])rect(x,-25,9,50,'#444747',2,2);line(31,-13,95,-13,3,'#9eaba3')});
 el(0,-65,67,67,'#c38f53',3);el(0,-65,55,55,'#f0c887',2);
 for(let j=0;j<10;j++)line(0,-65,54*cos(j*PI/5),-65+54*sin(j*PI/5),6,'#8b633d');
 el(0,-65,15,15,navy)})}
function handshake(){
 rect(-110,-160,820,1400,'#c69168',0);
 for(let j=-1;j<9;j++){line(-140,j*136,720,j*136,2,'#915c42');for(let h=0;h<22;h++){
 let y=j*136+rand()*127,x=rand()*620-120;line(x,y,x+rand()*110,y+2,1,'#ad7950')}}
 loc(274,483,.84,-.09,()=>{
 rect(-250,-329,500,658,white,2);g.save();g.beginPath();g.rect(-230,-310,460,620);g.clip();
 loc(-270,-455,1,0,coastMap);g.restore()});
 let q=1-at(97,18),h=10*sin((f-1006)*.27)*at(98);
 loc(270,537+h,1,0,()=>{
 for(let d of [-1,1])loc(d*158*q,0,1,0,()=>{
 g.scale(d,1);poly([[67,-34],[380,-101],[380,69],[67,44]],d<0?navy:'#82604d',3);
 rect(59,-34,24,78,white,2.6,5);for(let a of [103,125])el(a,24,6,6,sun,1.2);
 path('M60 -24 L24 -26 L-36 5 Q-54 28 -24 39 L20 40 L60 27Z','#f8d69f',2.4)
 });
 if(q<.27){path('M59 -26 L18 -43 Q-4 -47 -28 -16 Q-38 -3 -25 2 Q-17 6 5 -13 L40 12','#f8d69f',2.5);for(let j=0;j<3;j++)loc(-27+17*j,31+j*4,1,.5,()=>rect(-8,-8,16,26,'#f8d69f',2,8))}
 });if(f>=1007){sparks(339,449,-.74);sparks(198,457,-2.48)}
}
function render(frame){
 f=frame;t=f/30;i=cuts.findLastIndex(v=>v<=f);u=(f-cuts[i])/(cuts[i+1]-cuts[i]);seed=417;stars=stripes=ships=0;
 g.resetTransform();g.scale(2,2);g.lineCap=g.lineJoin='round';rect(0,0,540,960,paper,0);
 const z=i===8?1.09-.085*ease(u):1.01+.037*ease(u);
 loc(270+sin(u*PI)*3,450,z,0,()=>{g.translate(-270,-450);
 switch(i){
 case 0:
 island();txt('1859',270,147,55);line(216,163,324,163,2,red);
 el(275,534,111,14,'#92704366',0);pig(262,530,.84,.14,true);if(f>95)sparks(398,445,-.53);break;
 case 1:
 sky(370);rect(-60,484,680,600,'#b1bc83',0);el(271,628,208,26,'#657c5555',0);
 pig(265,609,1.67,.74-.81*at(16),true);plant(48,631,1.37);plant(476,651,1.55);
 if(f>151)sparks(468,401,-.85);break;
 case 2:coastMap();break;
 case 3:
 garden();person(166+35*u,654,1.81,'farm',f>=360?'worry':'',1,f<351);
 pig(372,636,.97,.86);if(f>=360)sparks(250,293,-.62);break;
 case 4:
 garden();el(268,655,178,21,'#92664966',0);plant(396,640,1.25);plant(454,648,1.11);
 pig(245,635,1.5,.93-.8*at(38,14),true);
 for(let j=0;j<8;j++){let q=(u+j/8)%1;el(394+q*(71+14*sin(j)),646-96*q*(1-q)*3,4,3,brown,0)}break;
 case 5:
 garden();potato(344-120*u,645+12*ease(u*1.6)-Math.abs(sin(u*10))*24,1.25,u*4);
 for(let j=0;j<5;j++)bird(73+77*j+u*64,364+27*cos(j)-at(43,17)*182,1.25);
 break;
 case 6:
 garden();person(118,667,1.61,'clerk','point');person(399,670,1.66,'farm','worry',-1);
 if(f>=504)sparks(342,335,-2.6);break;
 case 7:
 sky(298);water(385);path('M-70 670 Q145 544 610 595 L650 1100 L-90 1100Z','#adb478',2);
 pole(40,160,490,245,true);
 for(let j=0;j<3;j++)person(87+119*j+101*u,661-j*36,1.47-.12*j,'army','',1,true);break;
 case 8:fleet();break;
 case 9:
 sky(221);water(288);for(let j=0;j<5;j++)ship(66+102*j,353+35*(j%2),.35,j);
 path('M-75 577 Q132 531 680 677 L650 1050 L-80 1050Z','#97a975');
 cannon();person(386,680,1.23,'army','worry',-1);break;
 case 10:
 sky(300);water(396);deck(738);line(35,25,35,603,14,brown);line(35,40,530,566,3);line(35,120,380,572,2);
 person(267,747,2.01,'navy','halt');break;
 case 11:handshake();break;
 case 12:
 sky(380);water(452);deck(646);pole(62,200,190,158,true);pole(318,200,190,158,false);
 person(146,642,1.3,'army','wave');person(395,642,1.24,'navy','wave',-1);line(270,170,270,694,3,white);break;
 case 13:
 sky(350);rect(-50,445,700,600,'#afbd84',0);
 
 let reveal=at(122,18);pig(260,618+310*(1-reveal),1.62,.12+.12*sin(t*4),false);
 path('M-60 673 Q270 592 600 676 L600 1030 L-60 1030Z','#cea074',1.9);
 plant(57,679,1.37);plant(474,651,1.19);el(320,684,52,7,'#af794e',0);potato(321,659,1.45,-.17+reveal*.53);
 if(f>=1231)sparks(436,421,-.9);break;
 }
 });
 g.drawImage(texture,0,0,540,960);
 if([0,7,12].includes(i)&&(stars!==33||stripes!==13))throw Error('US flag');
 if([8,9].includes(i)&&ships!==5)throw Error('fleet');
}
async function preview(){
 const child=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','30','-i','pipe:0','-an','-c:v','h264_nvenc','-preset','p5','-cq','17','-pix_fmt','yuv420p','-movflags','+faststart','motion_preview.mp4'],{stdio:['pipe','inherit','inherit']});
 const ended=once(child,'close');
 for(let n=570;n<840;n++){render(n);if(!child.stdin.write(Buffer.from(C.data())))await once(child.stdin,'drain')}
 child.stdin.end();if((await ended)[0])throw Error('encode')
}
if(process.argv[2]==='preview')await preview();
else{
 const indexes=process.argv[2]==='checks'?cuts.slice(0,-1).flatMap((a,j)=>[a,Math.floor((a+cuts[j+1])/2),cuts[j+1]-1]):frames;
 for(const n of indexes){render(n);fs.writeFileSync((process.argv[2]==='checks'?'work/checks':'stills')+'/f'+String(n).padStart(4,'0')+'.jpg',C.toBuffer('image/jpeg',95))}
 console.log('B2',indexes.length,'stills')
}
