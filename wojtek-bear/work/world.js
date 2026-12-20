const DECK=0, groups={}, ticks=[];
let root;
function set(name){root=groups[name]=new THREE.Group();scene.add(root)}
const mat=c=>typeof c==='string'?(M[c]||toon({color:c})):c;
const block=(x,y,z,w,h,d,c,t=3)=>add(tbox(w,h,d,t),mat(c),x,y,z,root);
const ball=(x,y,z,w,h,d,c)=>{let m=add(new THREE.SphereGeometry(1,24,16),mat(c),x,y,z,root);m.scale.set(w,h,d);return m};
const tube=(x,y,z,r,h,c,b=r)=>add(new THREE.CylinderGeometry(r,b,h,24),mat(c),x,y,z,root);
const light=c=>new THREE.MeshBasicMaterial({color:c});
function flag(x,y,z,c,polish=false){
 tube(x,y/2,z,.034,y,'wood');ball(x,y,z,.08,.08,.08,'bronze');
 for(let i=0;i<(polish?2:1);i++){
 let a=block(x+.59,y-.2-i*.35,z,1.18,polish?.35:.65,.035,i?'red':c);
 ticks.push(f=>a.rotation.x=.14*Math.sin(f*.12+x))}
}
function worldState(S,f){
 for(const [name,g] of Object.entries(groups))g.visible=name===S.place;
 ticks.forEach(fn=>fn(f,S));
 clouds.forEach(c=>c.visible=S.cloud);
}
set('iran');
block(0,-.12,0,70,.24,55,'#eab675');
for(let j=-5;j<=5;j++){
 ball(j*4,-1,-15,6,3+Math.cos(j*3),6,'#d28b57');
 tube(j*5,0,-25,0,14+6*Math.sin(j*2),'#b8795e',7)}
for(let x of [-3.1,2.7]){
 tube(x,1.8,-6,.09,3.6,'wood',.19);
 for(let j=0;j<9;j++){
 let a=j*.698,m=ball(x+Math.cos(a)*.69,3.58,-6+Math.sin(a)*.69,1.01,.138,.31,'#6c943e');m.rotation.y=-a;m.rotation.z=-.24}
}
for(let x of [-1.8,2.2]){
 block(x,.64,-8,3,1.28,3,'plaster');tube(x,1.42,-8,0,2.1,'#b0884d',2.15);block(x,.65,-6.47,.83,1.31,.09,'door')}
flag(-1.23,3.65,-2.1,'#fff',true);
set('port');
block(0,-.17,1,12,.34,6,'plank',4);
block(0,-.62,-9,50,.2,20,'#229bd0');
block(1,.65,-8,13,2.2,3,'#314764');
block(1,2.14,-8,11,.81,3,'#f8efe4');
block(1,2.93,-8,6,.82,2.9,'#f8efe4');
for(let j=-4;j<=5;j++)ball(j,1.16,-6.48,.17,.17,.05,'bronze');
for(let j=-2;j<5;j++)block(j,2.99,-6.52,.56,.43,.1,'window');
for(let x of [-.55,2.11]){tube(x,4,-8,.52,1.52,'red');tube(x,4.76,-8,.54,.44,'window')}
for(let x of [-1.8,1.8])tube(x,.42,-1.75,.14,.9,'wood');
set('battle');
block(0,-.2,0,60,.4,45,'dirt',13);
ball(0,-1,-15,12,5.9,7,'#89503c');
for(let j=-3;j<=3;j++){let h=j===0?3:1.6;block(j,4.4+h/2,-14,1,h,2,'stone');block(j,5.38,-12.96,.3,.67,.13,'window')}
for(let j=0;j<15;j++){
 let x=(j%2?1:-1)*(2+j%4*.47),z=-6-j%3;
 const m=ball(x,1,z,.82,.94,.93,j%3?'#593b42':'#895344');
 ticks.push(f=>{let v=(f*.009+j*.31)%1;m.position.y=.45+v*5;m.position.x=x+v*.6;m.scale.setScalar(.46+v*.72)});
 tube(x,.52,z+.8,0,1.9,light(j%2?'#ff7426':'#ffcb43'),.46)}
for(let s of [-1,1]){
 let x=s*1.52;
 block(x,.66,-2.4,.9,.53,1,'#475042');
 for(let j of [-1,1]){let m=tube(x,.48,-2.4+.45*j,.47,.22,'iron');m.rotation.x=1.571;ball(x,.48,-1.82,.17,.17,.08,'bronze')}
 let gun=tube(x,1.38,-2.4,.18,2.35,'#465045',.23);gun.rotation.z=s*.56;
 let blast=ball(x-s*.69,2.53,-2.4,.4,.4,.4,light('#fff7a2'));
 ticks.push(f=>{let d=Math.min(...[1011,1100,1266,1308].map(a=>Math.abs(a-f)));blast.visible=d<6;blast.scale.setScalar(.71-d*.1);gun.position.y=1.38-Math.max(0,6-d)*.033})}
set('stage');
block(0,-.12,0,30,.24,30,'#222354');
const cone=tube(0,3,-.8,.21,6,new THREE.MeshBasicMaterial({color:'#91cfff',transparent:true,opacity:.23,depthWrite:false}),2.28);
cone.userData.ndSkip=true;cone.castShadow=false;
ball(0,.01,0,1.95,.02,1.38,light('#7486cf'));
for(let j=0;j<64;j++)ball(Math.sin(j*71)*4,1+j%13*.49,-4,.036,.036,.036,light('#ffd783'));
