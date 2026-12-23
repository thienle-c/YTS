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
function distance(){
 for(let j=-6;j<=6;j++){
 let h=5+2.7*Math.sin(j*5.22);
 tube(j*3,h/2-1,-22,.01,h,'#5c83a4',5);
 tube(j*3,h*.85-.99,-22,.01,h*.3,'snow',1.52);
 ball(j*3,-.45,-15,5,1.6+Math.cos(j*2),3,'#238c69')
 }
}
function waves(){
 block(0,-.27,-4,75,.44,66,light('#077cbb'));
 for(let j=0;j<140;j++){
 let x=randPW()*23-11,z=randPW()*18-13;
 const m=ball(x,-.045,z,.13+randPW()*.64,.008,.02+randPW()*.055,light(j%3?'#18cfdc':'#b3f9ff'));
 m.userData.ndSkip=true;m.castShadow=false;ticks.push(f=>m.position.x=x+.15*Math.sin(f*.06+j))}
 distance()
}
set('islet');waves();
ball(0,-.18,0,2.37,.35,1.71,'#f3ac45');ball(0,-.14,0,2.04,.41,1.39,'#6ab538');
for(let j=-3;j<=3;j++)tree(j*.49,-.81,1.2+Math.cos(j*3)*.56,.04);
set('farm');distance();
block(0,-.18,0,40,.32,32,'#88c43d');
block(0,-.055,.82,9,.11,4.5,'dirt',12);
for(let j=-7;j<8;j++)tree(j*.99,-8,1.9+randPW()*2);
block(-1.88,1.12,-5,3.66,2.24,3.1,'#df4831');
for(let x of [-2.95,-.79]){block(x,1.26,-3.43,.72,.73,.13,'#fff6cb');block(x,1.26,-3.35,.59,.61,.08,'#2f6077');for(let a of [0,1])block(x,1.26,-3.29,a?.66:.05,a?.05:.65,.06,'#fff6cb')}
block(-1.88,.78,-3.38,1,1.54,.18,'beam');
for(let s of [-1,1]){
 block(-1.88+s*.98,2.54,-5,2.58,.21,3.76,'roof').rotation.z=-s*.51;
 block(-1.88+s*.98,2.54,-3.11,2.61,.16,.11,'#fff6db').rotation.z=-s*.51;
 block(-1.88,.77,-3.25,.07,1.7,.08,'#fff6db').rotation.z=s*.54}
block(-1.88,2.46,-5,2,.62,3.1,'#df4831');
for(let x=-6;x<=6;x++)block(x,.43,-2.3,.16,.88,.17,'beam');
for(let y of [.3,.65])block(0,y,-2.4,14,.115,.12,'beam');
for(let j=0;j<35;j++){
 let x=(j%2?1:-1)*(.97+randPW()*2.2),z=randPW()*3.4-1.4;
 for(let s of [-1,0,1])ball(x+s*.1,.16,z,.09,.24,.08,s?'#3d9a31':'#8dc936').rotation.z=-s*.76;
 if(j%3===0)ball(x,.08,z+.12,.21,.13,.13,'#e7992e')
}
set('room');block(0,1,-1.6,12,10,.24,'plank',6);
set('parade');waves();block(0,-.18,0,12,.36,7,'#a4bd37');
for(let j of [-1,1])tree(j*2.1,-1.55,2.6);
function frigate(x,z,s,idx){
 const old=root,ship=new THREE.Group();root.add(ship);root=ship;
 ship.position.set(x,0,z);ship.scale.setScalar(s);ship.rotation.y=idx%2?.21:-.2;
 ball(0,.265,0,1.48,.43,.44,'#252d41');
 block(0,.43,0,2.64,.15,.84,'#fff3b5');block(0,.59,0,2.72,.16,.88,'#713627');
 for(let j=-5;j<=5;j++)block(j*.226,.444,.428,.112,.095,.028,'window');
 tube(-.23,1.13,0,.108,1.05,'#333444');tube(-.23,1.55,0,.123,.18,'#cb3f2a');
 for(let [X,H,W] of [[-.95,1.97,.65],[.16,2.48,.76],[.97,2.09,.63]]){
 tube(X,H/2,0,.032,H,'wood');
 for(let j=0;j<3;j++){
 let y=H-.36-j*.39,w=W*(.72+.14*j);
 if(y<.81)continue;
 block(X,y+.19,.025,w+.19,.035,.047,'wood');
 const geo=new THREE.PlaneGeometry(w,.37,10,6),points=geo.attributes.position;
 for(let a=0;a<points.count;a++){
 const v=points.getY(a),b=points.getX(a);
 points.setXYZ(a,b*(1-v*.49),v+.035*Math.cos(b/w*3.14),.145*Math.cos(v*7.85)+.03*Math.cos(b/w*3.14))}
 geo.computeVertexNormals();
 const sail=add(geo,toon({color:'#ffefd2',emissive:'#705343',side:THREE.DoubleSide}),X,y,.06,root);
 sail.rotation.x=.2;
 ticks.push(f=>sail.rotation.x=.19+.08*Math.sin(f*.08+idx))}
 }
 block(1.35,.72,0,.9,.04,.06,'wood').rotation.z=.32;
 for(let j=0;j<5;j++){let puff=ball(-.26-j*.14,1.76+j*.065,-.24,.12,.12,.12,light('#bbb8b1'));puff.userData.ndSkip=true;ticks.push(f=>puff.position.y=1.77+j*.068+.036*Math.sin(j+f*.1))}
 ticks.push(f=>{ship.position.y=.034*Math.sin(f*.09+idx);ship.rotation.z=.023*Math.sin(f*.055+idx*4)});
 root=old
}
for(let name of ['fleet','shore']){
 set(name);waves();
 let ships=name==='fleet'?[[-1.87,-5.5,.86],[1.87,-5.5,.86],[0,-1.9,.86],[-1.27,1.15,.75],[1.27,1.15,.75]]:[[-2.55,-6.5,.46],[-1.38,-4.5,.46],[0,-6,.52],[1.38,-4.5,.46],[2.55,-6.5,.46]];
 if(ships.length!==5)throw Error('fleet count');
 ships.forEach(([x,z,s],j)=>frigate(x,z,s,j));
 if(name==='shore'){
 block(0,-.16,2,12,.32,6,'#ce983e');
 block(-.63,.44,.33,1.21,.24,.53,'beam');
 let m=tube(-.51,.74,.27,.19,1.48,'#35374b',.22);m.rotation.z=-1.31;
 tube(.16,.923,.27,.226,.14,'#45475d').rotation.z=-1.31;
 for(let z of [.01,.65]){tube(-.87,.425,z,.43,.18,'wood').rotation.x=1.57;
 ball(-.87,.425,z+.103,.33,.33,.055,'bronze');ball(-.87,.425,z+.155,.115,.115,.038,'iron')}
 }}
set('deck');waves();block(0,-.18,0,10,.36,5,'plank',5);
for(let j=-4;j<=4;j++)tube(j*.65,.45,-1.67,.069,.9,'wood');
block(0,.91,-1.67,8,.13,.16,'beam');
tube(-1.43,2.55,-1.91,.115,5.12,'wood');
set('stage');
block(0,-.12,0,30,.24,30,'#222354');
const cone=tube(0,3,-.8,.21,6,new THREE.MeshBasicMaterial({color:'#96edff',transparent:true,opacity:.23,depthWrite:false}),2.28);
cone.userData.ndSkip=true;cone.castShadow=false;
ball(0,.01,0,1.95,.02,1.38,light('#7966ec'));
for(let j=0;j<64;j++)ball(Math.sin(j*71)*4,1+j%13*.49,-4,.036,.036,.036,light('#ffd783'));
