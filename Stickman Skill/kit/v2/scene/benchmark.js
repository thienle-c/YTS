// Scene fixture only. All materials and primitives come from kit/engine/main.js.
export function village({THREE, world, M, add, box, tbox, house, pine, cypress, rng}) {
  const slab = (w,h,d,m,x,y,z,parent=world) => add(tbox(w,h,d),m,x,y,z,parent)
  add(box(160,.2,160),M.grass,0,-.12,0,world,{cast:false})
  add(box(36,.05,4.6),M.dirt,0,-.025,0,world,{cast:false})
  house(-2.95,-10,4.2,4,3.6,.12,M.plank)
  house(5,-14,5,5,4.2,-.28,M.plank)
  house(0,-23,4,4,3,0)
  for(const x of [-6,-4.8,2.5,7]) cypress(x,-8,4+rng()*3)
  pine(2,-11,4.5)
  for(let i=0;i<20;i++) cypress(40*rng()-20,-17-rng()*12,4+5*rng())
  for(let i=0;i<10;i++){
    const h=add(new THREE.SphereGeometry(7+5*rng(),18,10),i%2?M.hill:M.hillFar,
      i*8-36,-1,-31-rng()*12,world,{cast:false})
    h.scale.y=.6+rng()*.4
  }
  for(let i=-2;i<=2;i++){
    const h=13+rng()*8
    add(new THREE.ConeGeometry(12,h,7),M.mount,i*15,h/2,-56,world,{cast:false})
    add(new THREE.ConeGeometry(3.6,h*.3,7),M.snow,i*15,.86*h,-56,world,{cast:false})
  }
  function fence(x,z,count,parent=world) {
    for(let i=0;i<=count;i++) slab(.13,1,.14,M.beam,x+i*1.35,.5,z,parent)
    for(const y of [.34,.77]) slab(count*1.35,.12,.09,M.beam,x+count*.675,y,z+.09,parent)
  }
  fence(-10,-5.45,15)
  const front=new THREE.Group()
  world.add(front)
  fence(-3.35,2.9,2,front)
  fence(.76,2.9,2,front)
  for(let i=0;i<24;i++){
    const r=.1+rng()*.27
    const rock=add(new THREE.DodecahedronGeometry(r),M.stone,(i%2?1:-1)*(1.4+6*rng()),0,
      i<12?2.4+rng():-2.6-rng(),world)
    rock.scale.y=.65
  }
  const crate=new THREE.Group(), lid=new THREE.Group()
  world.add(crate)
  slab(.49,.38,.41,M.plank,0,.19,0,crate)
  for(const x of [-.205,.205]) slab(.055,.38,.43,M.beamDark,x,.19,0,crate)
  slab(.15,.047,.055,M.beamDark,-.18,.055,.217,crate); lid.position.set(0,.38,-.21)
  crate.add(lid)
  slab(.52,.06,.44,M.beam,0,.03,.22,lid)
  const stand=slab(.55,.76,.5,M.beamDark,0,.38,0)
  return s=>{
    front.visible=s.front
    stand.visible=s.liftScene
    crate.visible=s.liftScene||s.surprise
    stand.position.set(.175,.38,.07)
    crate.position.set(s.liftScene ? .175 : -.39, s.liftScene ? .76+.39*s.lift : 0, s.liftScene ? .07 : .32)
    lid.rotation.x=-s.open*1.89
  }
}
