// Original metre-scale modular parts. +Y up, front +Z. Rotations around Z.
export function models(){
 const assets={}
 let pieces
 const start=(name)=>pieces=assets[name]=[]
 const b=(c,x,y,z,w,h,d,r=0,k='box')=>pieces.push({k,c,p:[x,y,z],s:[w,h,d],r})
 const wheel=(c,x,y,z,d,t)=>b(c,x,y,z,d,d,t,0,'disc')
 const post=(c,x,y,z,w,h)=>b(c,x,y,z,w,h,w,0,'rod')
 const ball=(c,x,y,z,w,h=w,d=w)=>b(c,x,y,z,w,h,d,0,'orb')
 const ink='#25243d',iron='#31465a',brass='#efa43b',shine='#ffdb73',cream='#ffedc7',red='#cf3c35',pine='#137575',oak='#a9502c',blue='#31769a'
 start('envelope')
 b(cream,0,0,0,.62,.37,.05)
 for(const i of [-1,1])b('#db8e55',.15*i,.094,.029,.36,.014,.01,.53*i)
 wheel(red,0,0,.046,.115,.028);wheel(brass,0,0,.064,.055,.012)
 start('clock')
 for(const [c,z,d] of [[ink,0,2.12],[brass,.06,2],[cream,.12,1.81]])wheel(c,0,0,z,d,.13)
 for(let i=0;i<60;i++){
  const a=i*Math.PI/30
  b(iron,-.77*Math.sin(a),.77*Math.cos(a),.192,i%5?.014:.055,i%5?.053:.16,.016,a)
 }
 b(ink,-.106,.24,.217,.088,.56,.045,.42)
 wheel(red,0,0,.264,.148,.05)
 start('gear')
 wheel(brass,0,0,0,1,.18);wheel(iron,0,0,.06,.77,.13)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  b(brass,-.526*Math.sin(a),.526*Math.cos(a),0,.128,.123,.17,a)
  if(!(i%2))b(brass,0,0,.137,.072,.82,.041,a)
 }
 wheel(shine,0,0,.157,.28,.095);wheel(ink,0,0,.218,.15,.07)
 start('lever')
 b(brass,0,.53,0,.12,1.07,.105);ball(red,0,1.06,0,.28);wheel(iron,0,0,0,.27,.15)
 start('pendulum')
 b(brass,0,-.76,0,.055,1.52,.06);wheel(shine,0,-1.5,0,.54,.24)
 start('belt')
 b(ink,0,0,0,4,.42,.74);b(pine,0,0,.37,4,.26,.08)
 for(let i=-6;i<=6;i++){wheel(iron,i*.3,0,.44,.255,.08);wheel(shine,i*.3,0,.49,.096,.04)}
 start('sorter')
 b(iron,0,1.48,0,2.34,2.96,1.1)
 for(const i of [-1,1]){
  b(pine,i*1.11,1.45,.56,.23,2.86,.25)
  for(let j=0;j<6;j++)wheel(brass,i*1.11,.3+j*.47,.713,.084,.06)
  post(brass,i*.77,3.21,0,.23,.74);ball(red,i*.77,3.64,0,.31)
 }
 for(const y of [.18,2.86])b(brass,0,y,.55,2.63,.24,1)
 b(brass,0,1.35,.58,1.9,.79,.19);b(ink,0,1.35,.69,1.68,.53,.11)
 for(let i=-2;i<=2;i++)wheel(i===2?red:shine,i*.3,2.41,.61,.17,.13)
 start('crate')
 b(oak,0,.48,0,.94,.94,.94)
 for(let i=-2;i<=2;i++)b('#c3773c',.18*i,.47,.48,.164,.88,.046)
 for(const i of [-1,1])b(brass,0,.48,.54,.086,1.18,.062,i*.785)
 start('cart')
 b(oak,0,.62,0,1.84,.52,1)
 for(let i=-2;i<=2;i++)b('#e79047',i*.34,.62,.52,.313,.5,.07)
 for(const s of [-1,1]){wheel(ink,.58*s,.32,.57,.63,.17);wheel(brass,.58*s,.32,.68,.36,.085)}
 b(iron,1.25,.71,0,1.07,.075,.1,.36)
 for(let i=-3;i<=3;i++)ball(i%2?red:brass,i*.235,.91+(i%2)*.062,0,.31)
 start('mailbox')
 post(red,0,.6,0,.57,1.18);ball(red,0,1.18,0,.61,.32,.61)
 post(ink,0,.11,0,.68,.22);b(ink,0,1,.28,.39,.087,.05)
 start('books')
 for(let i=0;i<4;i++){b([red,blue,pine,oak][i],0,.11*i,0,.54,.105,.36);b(cream,0,.11*i,.177,.5,.067,.022)}
 start('building')
 b('#ec9860',0,2.9,0,3.92,5.8,3)
 for(const y of [.18,2.77,5.7,5.96])b(cream,0,y,0,4.04,.16,3.38)
 for(const x of [-1.25,0,1.25])for(const y of [1.27,4.18]){
  b(oak,x,y,1.53,1.04,1.98,.14);b(iron,x,y,1.63,.86,1.74,.07)
  b('#65a5ad',x,y+.38,1.68,.78,.84,.052)
  b(brass,x,y,1.74,.054,1.79,.04)
 }
 for(let j=0;j<13;j++)b(j%2?cream:red,(j-6)*.306,2.47,1.93,.307,.35,.99)
 start('lamp')
 post(iron,0,1.38,0,.105,2.75);post(ink,0,.28,0,.24,.56)
 post(brass,0,2.48,0,.43,.11);ball(cream,0,2.77,0,.46,.5,.46);post(iron,0,3.07,0,.38,.13)
 start('tree')
 post(oak,0,1,0,.28,2)
 for(const i of [-1,0,1])ball(i?'#28726a':'#63a161',.52*i,2.57-.54*Math.abs(i),0,1.33,1.77,1.33)
 start('rock');ball('#77818e',0,.22,0,1,.64,.72)
 start('track')
 for(const i of [-1,1])b(iron,0,.13,i*.58,4,.13,.135)
 for(let j=0;j<8;j++)b(oak,j*.5-1.75,.04,0,.24,.08,1.8)
 start('bridge')
 b(iron,0,-.28,0,4,.52,2.2)
 for(const i of [-1,1]){b(iron,1.5*i,-1.8,0,.41,3,1.9);b(brass,.82*i,-1.32,1,.16,2.58,.13,.71*i)}
 start('locomotive')
 b(red,0,.6,0,4.5,.35,1.43);b(pine,.42,1.31,0,3,1.16,1.28)
 b(iron,-1.43,1.66,0,1.38,1.97,1.5);b(brass,-1.43,2.63,0,1.71,.15,1.74)
 b(cream,-1.43,2,.77,.84,.76,.06)
 post(ink,1.5,2.19,0,.37,.86);post(brass,1.5,2.61,0,.56,.14)
 post(brass,.3,1.95,0,.55,.36)
 for(let j=-2;j<=2;j++){wheel(ink,.83*j,.43,.77,.84,.16);wheel(red,.83*j,.43,.88,.63,.09);wheel(brass,.83*j,.43,.94,.26,.09)}
 b(cream,0,.49,1,3.42,.084,.07)
 return assets
}
