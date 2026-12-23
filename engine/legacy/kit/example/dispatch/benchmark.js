// Each location is a persistent scene group. No village geometry is created.
export function village({THREE:T,world,M,add,box}){
 world.userData.customSet=true
 const materials=new Map()
 function mat(c){
  if(typeof c!=='string')return c
  if(!materials.has(c))materials.set(c,new T.MeshToonMaterial({color:c}))
  return materials.get(c)
 }
 function group(parent=world){const g=new T.Group();parent.add(g);return g}
 const street=group(),archive=group(),plaza=group(),sets={street,archive,plaza}
 const block=(g,c,x,y,z,w,h,d)=>add(box(w,h,d),mat(c),x,y,z,g)
 const rod=(g,c,x,y,z,r,h)=>add(new T.CylinderGeometry(r,r,h,16),mat(c),x,y,z,g)
 const ball=(g,c,x,y,z,r)=>add(new T.SphereGeometry(r,18,14),mat(c),x,y,z,g)
 const gold='#efaf43',navy='#244260',ivory='#ffdfab',teal='#36777b',brick='#b55443'
 function lamp(g,x,z){
  rod(g,navy,x,1.3,z,.052,2.6)
  rod(g,navy,x,.2,z,.13,.4)
  rod(g,gold,x,2.52,z,.17,.09)
  ball(g,'#fff0ac',x,2.77,z,.235)
  rod(g,navy,x,3.01,z,.09,.14)
 }
 function clock(g,x,y,z,size){
  const dial=(c,r,d)=>{const m=rod(g,c,x,y,z+d,r,.08);m.rotation.x=Math.PI/2}
  dial(navy,size,0);dial(ivory,size*.9,.07)
  for(let n=0;n<12;n++){
   const a=n*Math.PI/6
   block(g,navy,x+.73*size*Math.sin(a),y+.73*size*Math.cos(a),z+.135,.042,.083,.03).rotation.z=-a
  }
  block(g,navy,x,y+.22*size,z+.18,.049,.46*size,.045)
  block(g,brick,x+.16*size,y,z+.19,.34*size,.065,.035)
 }
 for(const g of [street,archive,plaza])block(g,g===archive?M.plank:'#b4967d',0,-.1,0,42,.2,32)
 for(let j=-4;j<=4;j++){
  const x=j*3.6,col=[brick,'#d59a65','#458c94'][Math.abs(j)%3]
  block(street,col,x,2.5,-4,3.55,5+Math.abs(j%3),2)
  block(street,ivory,x,2.9,-2.93,3.57,.18,.22)
  block(street,navy,x,.98,-2.91,1.8,1.96,.19)
  for(const a of [-1,0,1]){
   block(street,'#89c7ca',x+a,3.88,-2.92,.68,1.18,.16)
   block(street,ivory,x+a,3.24,-2.78,.82,.12,.22)
  }
  for(let a=-3;a<=3;a++)block(street,a%2===0?ivory:teal,x+a*.44,2.22,-2.54,.445,.16,1.15).rotation.x=.28
  if(j%2===0)lamp(street,x+1.46,-1.39)
  block(street,'#897571',x,.035,-2.17,3.6,.07,1.57)
  for(const a of [-1.8,0])rod(street,navy,x+a,.18,2.42,.042,.36)
  block(street,navy,x,.28,2.42,3.6,.09,.11)
 }
 block(archive,'#34505b',0,2.8,-3.4,14,5.6,.3)
 for(const side of [-1,1]){
  block(archive,M.wood,side*3.6,2,0,.3,5,7)
  for(let j=0;j<5;j++){
   block(archive,M.beam,side*1.97,.42+j*.65,-2.91,2.32,.115,.45)
   for(let q=0;q<12;q++){
    const h=.32+((q*13+j*7)%5)*.05
    block(archive,[brick,navy,ivory,teal,'#864165'][(q+j)%5],side*1.97-1+q*.178,.49+j*.65+h/2,-2.9,.16,h,.27)
   }
  }
 }
 clock(archive,0,2.84,-3,.57)
 const stand=block(archive,M.beamDark,-.22,.3,.1,.66,.6,.53)
 const book=group(archive)
 book.name='lift-prop'
 book.userData.grips=[[-.245,.158,-.04],[.245,.158,-.04]]
 block(book,'#953148',0,.16,0,.49,.32,.14)
 block(book,gold,-.186,.16,.074,.034,.31,.012)
 block(book,ivory,.025,.18,.077,.245,.124,.014)
 block(book,brick,.025,.18,.09,.155,.024,.01)
 block(book,gold,0,.03,.075,.485,.022,.016)
 block(plaza,'#cf835d',0,2.7,-7,13,5.4,2)
 block(plaza,navy,0,1.75,-5.85,2.25,3.5,.35)
 for(const x of [-5,-3.5,-2,2,3.5,5]){
  rod(plaza,ivory,x,2.25,-5.25,.32,4.5)
  for(const y of [.2,4.32])block(plaza,'#dbb881',x,y,-5.25,.88,.4,.88)
 }
 block(plaza,ivory,0,4.67,-5.3,12,.38,1.1)
 clock(plaza,0,4.2,-4.9,.87)
 for(const s of [-1,1]){
  lamp(plaza,2.23*s,-2.95)
  rod(plaza,navy,s*2.8,1.94,-3.6,.056,3.88)
  block(plaza,brick,2.8*s,2.68,-3.6,.82,1.91,.08)
  block(plaza,gold,2.8*s,2,-3.54,.82,.12,.04)
  for(let i=0;i<6;i++)ball(plaza,teal,s*(1.8+i*.39),.18,2.83,.36)
 }
 const flags=[]
 for(let i=-9;i<=9;i++){
  const m=add(new T.ConeGeometry(.22,.52,3),mat([teal,brick,gold][(i+9)%3]),i*.47,3.08+.014*i*i,-2.8,plaza)
  m.rotation.z=Math.PI;flags.push(m)
 }
 return (s,f)=>{
  for(const name in sets)sets[name].visible=s.set===name
  stand.visible=book.visible=s.show
  book.position.set(-.22+s.carry,.6+.26*s.lift,.1)
  flags.forEach((m,i)=>m.rotation.x=.18*Math.sin(f*.14+i*.72))
 }
}
