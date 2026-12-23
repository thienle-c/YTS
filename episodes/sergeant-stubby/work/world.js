const DECK=0, groups={}, ticks=[];
let root;
function set(name){root=groups[name]=new THREE.Group();scene.add(root)}
const mat=c=>typeof c==='string'?(M[c]||toon({color:c})):c;
const block=(x,y,z,w,h,d,c,t=3)=>add(tbox(w,h,d,t),mat(c),x,y,z,root);
const ball=(x,y,z,w,h,d,c)=>{let m=add(new THREE.SphereGeometry(1,24,16),mat(c),x,y,z,root);m.scale.set(w,h,d);return m};
const tube=(x,y,z,r,h,c,b=r)=>add(new THREE.CylinderGeometry(r,b,h,24),mat(c),x,y,z,root);
const light=c=>new THREE.MeshBasicMaterial({color:c});
function worldState(S,f){
 for(const [name,g] of Object.entries(groups))g.visible=name===S.place;
 ticks.forEach(fn=>fn(f,S));
 clouds.forEach(c=>c.visible=S.cloud);
}

const randPW=P.rng(507);
function tree(x,z,h,y=0){
 tube(x,y+.18*h,z,.06*h,.4*h,'wood');
 for(let j=0;j<3;j++)tube(x,y+h*(.43+.215*j),z,0,.57*h,['#12614e','#148355','#46aa44'][j],(.28-.05*j)*h)
}

set('port');
block(0,-.21,-1,36,.42,16,'plank',6);
for(let j=-6;j<=6;j++)tube(j*.85,.51,-2,.075,1.02,'wood');
block(0,1.01,-2,15,.14,.16,'wood');
block(0,1.1,-8,28,2.4,4,'#224368');
block(0,2.42,-8,28,.25,4,'#db273a');
block(0,3.1,-8,16,1.18,3,'#ffe6bc');
for(let j=-8;j<=8;j++) ball(j*.94,3.12,-6.5,.24,.24,.07,'#173056')
for(let j of [-2,1.8]){
 tube(j,4.79,-8,.58,2.3,'#dc492b');tube(j,5.83,-8,.6,.44,'#142344');
 for(let i=0;i<5;i++)ball(j+i*.53,6.24+i*.21,-8,.42+i*.06,.42,.56,'#e8e8eb')
}
set('camp');
block(0,-.19,-6,48,.38,32,'#9cc03d');
block(0,.003,-5,3.8,.012,24,'#e6a651');
for(let i=-7;i<=7;i++){
 tree(i*1.35,-10,3+Math.sin(i)*1.7);
 ball(i*3,0,-16,6,2.8+Math.cos(i),4,'#24895d')
}
for(let s of [-1,1]){
 for(let j=0;j<3;j++){
 let x=s*(2.59+j*.56),z=-3-j*2.63;
 tube(x,1.24,z,.04,2.45,'#ffe2a4',1.64);
 block(x,1.36,z,.06,2.75,.06,'wood');
 tube(x,.61,z+.74,.0,1.3,'#734035',.65)
 }}
set('line');
block(0,-.23,-6,40,.46,26,'#985122');block(0,.01,-3,4,.025,14,'plank',4)
for(let j=-6;j<=6;j++){
 ball(j*2,0,-17,4,1.52+Math.sin(j),3,'#86434a');
 for(let a of [-1,1]){
 let x=a*(2.24+Math.abs(j)*.04),z=-j*1.28;
 block(x,.59,z,.24,1.25,1.29,'beam',3);
 block(x-a*.15,.64,z-.59,.17,1.42,.17,'wood');
 for(let k=0;k<2;k++)ball(x,1.32+k*.27,z+k*.35,.49,.21,.81,k?'#ad853e':'#c69d60')
 }
 if(j===0)continue;
 let tr=tube(j*1.5,1.47,-11+Math.sin(j),.045,3+Math.sin(j),'#483435',.18);tr.rotation.z=Math.sin(4*j)*.45;
 tube(j*1.5+.23,2.07,-11+Math.sin(j),.03,1.15,'#483435',.084).rotation.z=-1
}
set('stage');
block(0,-.12,0,30,.24,30,'#222354');
const cone=tube(0,3,-.8,.21,6,new THREE.MeshBasicMaterial({color:'#96edff',transparent:true,opacity:.23,depthWrite:false}),2.28);
cone.userData.ndSkip=true;cone.castShadow=false;
ball(0,.01,0,1.95,.02,1.38,light('#7966ec'));
for(let j=0;j<64;j++)ball(Math.sin(j*71)*4,1+j%13*.49,-4,.036,.036,.036,light('#ffd783'));

set('museum');
block(0,-.16,0,36,.32,30,'#231243');
block(0,3,-6,20,8,.3,'#27275f');
for(let i=-4;i<=4;i++)block(i*1.63,3,-5.78,.09,8,.17,light('#ffbf5a'))
block(0,.46,0,3.1,.93,1.78,'#472a61')
block(0,.92,0,3.15,.09,1.81,light('#ffc55e'))
block(0,3.28,0,3.15,.12,1.81,'#ca873d')
for(let s of [-1,1]){
 block(1.46*s,2.1,.78,.046,2.34,.05,light('#b0f9ff'))
 block(1.46*s,2.1,0,.02,2.34,1.64,new THREE.MeshBasicMaterial({color:'#8cffff',transparent:true,opacity:.21})).userData.ndSkip=true
}
block(0,2.1,-.75,2.93,2.33,.08,'#255975')
block(0,3.16,0,2.85,.04,1.47,light('#ffefb9'))
tube(0,1.55,-.35,.045,1.25,'bronze')
