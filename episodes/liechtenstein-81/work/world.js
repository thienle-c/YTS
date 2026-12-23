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


const R=P.rng(1866)
function canvasPlane(w,h,x,y,z,paint,pixels=1600){
 const c=document.createElement('canvas');c.width=pixels;c.height=pixels*h/w;
 let g=c.getContext('2d');g.scale(pixels/1600,pixels/1600);
 g.lineJoin='round';g.lineCap='round';paint(g)
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const m=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,alphaTest:.4,fog:false}),x,y,z,root,{cast:false})
 m.userData.ndSkip=true;return m
}
const palette=[
 ['#203055','#638adb','#36539d','#214379','#fdf7e9','#90d9fb','#279392','#127567','#a9db3c','#f7b653'],
 ['#562750','#b75a73','#763871','#582966','#fff0ab','#ffb477','#b24a49','#813052','#e69526','#ffce66'],
 ['#191634','#5950b0','#38348a','#21205b','#e4cfff','#989efa','#553894','#362369','#5745a4','#bc7cd7']]
function ridge(kind,shift){
 let [ink,rock,shade,dark,snow,ice,hill,pine]=palette[kind]
 canvasPlane(32,16,shift,1.16,-15,g=>{
 function poly(arr,col,n=5){
 g.beginPath();for(let i=0;i<arr.length;i+=2)g.lineTo(arr[i],arr[i+1]);g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=ink;g.lineWidth=n;if(n)g.stroke()}
 function peak(x,y,w,h){
 g.save();g.translate(x,y);g.scale(w/300,h/400)
 let sides=[-300,400,-190,224,-157,206,-114,112,-77,93,-18,5,0,0,28,44,63,59,91,128,124,161,151,221,300,400]
 poly(sides,rock)
 poly([0,0,28,44,63,59,91,128,124,161,151,221,300,400,61,400,34,318,65,332,0,189,9,154,-32,182],shade,2)
 poly([-197,400,-39,150,-62,228,-32,205,-105,353,-84,346,-107,400],shade,0)
 poly([65,197,161,329,140,309,220,400,135,400],dark,0)
 poly([-157,206,-114,112,-77,93,-18,5,0,0,28,44,63,59,91,128,124,161,151,221,83,173,42,130,57,178,-4,120,-20,153,-28,107,-99,207,-85,161],snow,4)
 poly([0,5,28,47,60,61,89,130,117,159,144,211,74,157,44,104,18,85,39,146,-8,90,-14,59],ice,0)
 poly([-155,241,-107,207,-174,304],ice,0)
 g.restore()}
 for(let j=0;j<8;j++)peak(j*251,275+65*Math.cos(9*j),270,410)
 peak(435,201,399,519);peak(1070,166,352,551);peak(742,84,398,648)
 poly([0,504,315,448,592,561,778,590,1134,474,1600,551,1600,800,0,800],hill)
 poly([0,527,535,546,883,659,1094,558,1600,502,1600,800,0,800],pine)
 for(let j=0;j<180;j++){
 let x=402+R()*800,y=646-Math.abs(x-850)*.21;poly([x-10,y+42,x,y-R()*44,x+11,y+42],pine,0)}
 },3200)
}
function fir(x,z,h,kind){
 tube(x,.29*h,z,h*.037,h*.57,'#683537')
 for(let j=0;j<3;j++)tube(x,h*(.42+.205*j),z,.004,h*.49,kind===2?['#161440','#1f215d','#323481'][j]:['#103348','#106054','#188968'][j],h*(.197-.033*j))
}
function landscape(name,kind,shift,switchbacks=false){
 set(name);ridge(kind,shift)
 let colors=palette[kind]
 const sunDisk=ball(3,6,-13,1.37,1.37,.08,light(kind===2?'#fff4c8':'#fff693'))
 sunDisk.userData.ndSkip=true;sunDisk.castShadow=false
 ticks.push((f,s)=>{if(s.place!==name)return;let u=s.arc;sunDisk.position.set(3.25-6.55*u,6.77+1.5*Math.sin(Math.PI*u),-13)})
 for(let j=0;j<4;j++){
 const m=canvasPlane(4.35,1.45,0,5.55+(j%3)*1.32,-11-j*.2,g=>{
 g.fillStyle=['#fff8df','#ffcc94','#7862ba'][kind];g.beginPath()
 for(let [x,y,r] of [[220,373,103],[435,325,151],[722,246,230],[975,315,157],[1150,390,83]]){g.moveTo(x+r,y);g.arc(x,y,r,0,6.284)}
 g.fill();g.beginPath();g.roundRect(57,382,1447,94,47);g.fill()},640)
 ticks.push((f,s)=>{if(s.place===name)m.position.x=-14+((f*.012+s.arc*6+7.5*j)%30)})
 }
 block(0,-.25,0,28,.46,22,light(colors[8]))
 if(!switchbacks){
 canvasPlane(18,4.5,0,1.55,-9.8,g=>{
 function fillhill(y,c,ph){
  g.beginPath()
  for(let j=0;j<=1600;j+=8){
   let h=y+55*Math.sin(j*.006+ph)+17*Math.sin(j*.009+ph)-.00022*(j-800)**2
   g.lineTo(j,h)
   if(j%16===0){g.lineTo(j+6,h-12-R()*42);g.lineTo(j+14,h)}}
  g.lineTo(1600,400);g.lineTo(0,400);g.closePath();g.fillStyle=c;g.fill()
 }
 fillhill(187,colors[6],1.63)
 fillhill(263,colors[7],3.6)
 g.fillStyle=['#0dafa9','#ea6842','#8751bd'][kind];g.fillRect(0,315,1600,90)
 for(let t=0;t<48;t++){g.fillStyle=['#6cecbf','#ffb457','#df95e9'][kind];g.fillRect(300+R()*970,323+R()*68,R()*95,5)}
 },2048)
 for(let a of [-1,1])ball(a*4.12,-.2,-5,3.71,.74,3.6,light(kind===2?'#523795':kind===1?'#ce5538':'#58aa37'))
 }
 if(kind===1){
 for(let j=-1;j<=1;j++){
 let shade=ball(0,.024,0,.081,.012,.6,light('#b76232'));shade.userData.ndSkip=true;shade.castShadow=false
 ticks.push((f,s)=>{shade.visible=f>=631&&f<730;let theta=(s.arc-.5)*2.57,r=.34+.41*Math.abs(theta)
 shade.scale.z=r;shade.rotation.y=theta;shade.position.x=.82*j-.12+r*Math.sin(theta);shade.position.z=r*Math.cos(theta)})}}
 
 if(!switchbacks){
 block(0,-.065,0,26,.13,1.17,light(colors[9]))
 for(let j=0;j<32;j++)ball(R()*9-4.5,.009,R()*.9-.45,.025+.065*R(),.009,.026,light(kind===2?'#775294':'#c88141')).userData.ndSkip=true
 }else{
 let trail=[[-2.25,7.44],[1.55,1.6],[-1.54,-.2],[1.34,-2.13],[-1.37,-4.3],[1.05,-6.65],[0,-10]]
 for(let i=1;i<trail.length;i++){
 let [a,b]=trail[i-1],[x,z]=trail[i]
 let m=block((x+a)/2,-.04,(z+b)/2,Math.hypot(x-a,z-b),.095,.51,light(colors[9]));tube(x,-.044,z,.255,.11,light(colors[9])).userData.ndSkip=true
 m.rotation.y=-Math.atan2(z-b,x-a);m.userData.ndSkip=true
 }}
 for(let a of [-1,1]){
 for(let j=0;j<9;j++){
 let x=a*(2.84+R()*3.59),z=-2-j*.84
 ball(x,.05,z,1.44,.37+R()*.46,1.52,light(colors[7]))
 fir(x,z,1.75+R()*2.2,kind)}
 fir(a*2.17,1.85,1.8+(a===1?.66:0),kind)
 for(let j=0;j<6;j++)ball(a*(2.08+R()*.87),.07,.79+j*.73,.62,.21+R()*.34,.62,light(colors[7]))
 }
 let r=P.rng(622);
 for(let j=0;j<72;j++){
 let x=r()*4.6-2.3,z=.84+4*r()
 if(switchbacks&&Math.abs(x)<1.7)continue
 let b=ball(x,-.012,z,.04+r()*.18,.009,.028+r()*.064,light(['#8ec633','#d37b27','#44358e'][kind]));b.userData.ndSkip=true
 }
 for(let i=0;i<21;i++){
 let x=(i%2?1:-1)*(.87+R()*1.34),z=1.12+R()*3.6
 if(switchbacks&&Math.abs(x)<1.43)continue
 let c=kind===2?'#dd8bff':i%3?'#fff7c9':'#ff4763'
 let h=.12+.16*R()
 tube(x,h/2,z,.012,h,'#2e773e')
 ball(x-.036,h*.38,z,.062,.019,.04,'#236c47').rotation.z=-.62
 ball(x+.048,h*.53,z,.062,.022,.04,'#318b43').rotation.z=.56
 for(let j=0;j<5;j++)ball(x+.049*Math.sin(j*1.257),h+.049*Math.cos(j*1.257),z,.044,.044,.03,light(c)).userData.ndSkip=true
 ball(x,h,z+.038,.039,.039,.032,light('#ffab17')).userData.ndSkip=true
 }
}
landscape('alps',0,0);landscape('ridge',0,4.3);landscape('pass',0,2.77,true);landscape('amber',1,-1.33);landscape('dusk',2,1.65)
set('atlas')
block(0,1,-.5,18,20,.3,'plank',4)
