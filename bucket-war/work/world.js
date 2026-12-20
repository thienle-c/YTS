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
function fortress(name,night){
 set(name);
 block(0,-.13,0,70,.26,60,night?'stone':'dirt',night?5:14);
 block(0,1.91,-10,25,3.82,1.1,'stone');
 for(let j=-13;j<=13;j++)block(j*.92,4,-10,.53,.71,1.09,'stone');
 for(let x of [-3.4,3.4,-9,9]){
 block(x,3.3,-9.3,2.12,6.6,2.8,'stone');
 block(x,6.22,-9.3,2.52,.48,3.2,'stone');
 for(let a=-1;a<=1;a++)block(x+a*.91,6.82,-7.98,.61,.85,.55,'stone');
 for(let y of [2.1,4.8])block(x,y,-7.86,.29,.86,.09,light('#ffb753'));
 flag(x,8.63,-9,x<0?'red':'#276ed6')}
 block(0,1.24,-9.3,3.29,2.5,.39,'door');
 ball(0,2.46,-9.3,1.64,1.33,.19,'door');
 for(let j=-4;j<=4;j++)block(j*.34,1.66,-9,.045,3.32,.04,'iron');
 for(let j=0;j<3;j++)block(0,.6+j,-8.98,3.16,.09,.07,'iron');
 for(let j=-5;j<=5;j++){
 let x=j*2.17,h=4.91+Math.cos(j*2)*1.53;
 block(x,h/2,-14,2,h,2,'plaster');
 tube(x,h+1,-14,0,2.43,'red',1.64);
 for(let y=3;y<h;y+=1.1)block(x,y,-12.97,.36,.72,.1,'window')}
 if(night){
 ball(-1.36,7.64,-13,.94,.94,.94,light('#ffe7ad'));
 for(let j=0;j<85;j++)ball(10*Math.sin(j*47),6+j%11*.65,-17,.032,.032,.032,light('#ffecca'))}
}
fortress('town',true);
fortress('well',true);
tube(0,.46,-.73,.83,.92,'stone');tube(0,.9,-.73,.91,.18,'marbleTop');tube(0,1,-.73,.71,.03,'window');
for(let x of [-.85,.85])block(x,1.44,-.86,.12,2.88,.16,'beam');
block(0,2.83,-.86,2.22,.17,.23,'beam');
tube(0,2.46,-.86,.022,.74,'bronze');
fortress('field',false);
set('gallery');
block(0,-.14,0,28,.28,26,'marble',4);
block(0,3,-5,19,8,.35,'#b2d9dc');
for(let x of [-3.6,-1.72,1.72,3.6]){
 block(x,2.9,-4.59,1.26,4.77,.21,'#255066');block(x,2.95,-4.45,1.08,4.42,.12,light('#b8edff'));
 block(x,2.9,-4.35,.061,4.51,.1,'marbleTop')}
block(0,1.92,-4.44,2,5,.15,'#1e4660');
for(let x of [-1.54,1.54]){
 tube(x,.51,.5,.04,1,'bronze');tube(x,.04,.5,.19,.08,'iron');ball(x,1.01,.5,.095,.095,.095,'bronze')}
block(0,.54,0,1.84,1.08,1.52,'marble');
block(0,1.1,0,1.94,.12,1.59,'#294653');
block(0,2.94,0,1.94,.12,1.59,'#294653');
for(let x of [-.9,.9])for(let z of [-.73,.73])block(x,2,z,.044,1.8,.044,'#4b8b9b');
tube(0,1.195,0,.55,.092,'bronze');
let glass=block(0,2,.74,1.8,1.81,.02,new THREE.MeshBasicMaterial({color:'#83efff',transparent:true,opacity:.086,depthWrite:false}));
glass.userData.ndSkip=true;glass.castShadow=false;glass.renderOrder=8;
for(let j of [0,1]){
 let m=block(-.67+j*.122,2.49,.77,.062-j*.032,.63,.01,light('#efffff'));m.rotation.z=-.42;m.userData.ndSkip=true;m.castShadow=false}
