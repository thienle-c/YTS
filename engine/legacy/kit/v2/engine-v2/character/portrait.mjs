import {expression} from '../expressions/face.mjs'
import {angle} from '../rig/facing.mjs'
import {brush,ink} from './brush.mjs'
export function portrait(g,id,o,suit,style){
 const {oval,path,line,rect}=brush(g),skin=suit.skin,hair=suit.hair||'#492636'
 const v=angle(o.headYaw),side=Math.sign(v.sin)||1
 const guard=suit.helmet,cap=suit.cap
 g.save()
 g.translate(300,273+(o.bob||0));g.rotate((o.headTilt||0)*.01745)
 const scale={A:.84,B:.92,C:1.06}[style]
 g.scale(scale*(suit.headWidth||[1,1.05,.94][id%3]),scale*(suit.headHeight||[1,.95,1.04][id%3]))
 for(const s of [-1,1])if(v.side<.48){g.save();g.globalAlpha=Math.min(1,(.48-v.side)/.25);oval(148*s+v.sin*52,32,27,32,skin,9);g.restore()}
 const outline=(guard||suit.squareJaw)?'M-155 -38 Q-145 -158 0 -158 Q154 -158 156 -40 L146 81 Q140 158 56 162 L-58 162 Q-142 156 -148 80Z':'M-159 -5 C-162 -210 163 -210 159 -5 C159 96 88 161 1 161 C-93 161 -159 98 -159 -5Z'
 path(outline,skin,13)
 path('M-149 13 Q-116 166 76 132 Q-99 215 -149 13','#81354640',0)
 path('M-147 -70 Q-55 -30 140 -79 L146 -47 Q-14 -14 -147 -44Z','#82453444',0)
 if(v.cos>-.39){
 g.save();g.globalAlpha=Math.min(1,(v.cos+.39)*4);g.translate(101*v.sin,(o.headPitch||0)*1.1)
 for(const s of [-1,1])if(v.sin*s<.5)oval(s*84,69,26,10,'#df665348',0)
 if(o.facial){expression(g,o,v);g.restore()}else{
 const happy=['grin','smile','happy'].includes(o.expr),shock=o.expr==='shock'
 for(const s of [-1,1]){
  g.save()
  if(s===side&&v.side>.56)g.globalAlpha*=Math.max(0,1-(v.side-.56)*3)
  const x=62*s*(1-.27*v.side),k=o.expr==='stern'?s*12:0
  line([[x-30,-25+k],[x+23,-33-k]],ink,12)
  if(happy||o.blink>.5)path('M'+(x-28)+' 32 q28 -37 56 0',null,11)
  else {oval(x,25,shock?42:29,shock?46:33,'#fff7eb',8);oval(x+10*(o.look||0),26,13,20,ink,0);oval(x+5+10*(o.look||0),18,5,6,'white',0)}
  g.restore()
 }
 g.restore();g.save();g.translate(v.sin*78,o.headPitch||0)
 if(shock)oval(0,102,25,31,ink,0)
 else if(happy){path('M-45 83 Q0 93 45 83 Q6 158 -45 83','#78334a');path('M-33 90 Q0 94 33 90 L24 100 L-25 100Z','white',0)}
 else path('M-21 98 Q0 94 22 96',null,10)
 g.restore()
 }
 if(v.side>.88&&v.cos>-.35){
   const n=v.sin*184;g.save();g.globalAlpha=Math.min(1,(v.side-.88)*9,Math.max(0,(v.cos+.35)*5))
   path('M'+(n*.75)+' 0 Q'+(n*1.15)+' 28 '+(n*.75)+' 42',skin,8);g.restore()
 }
 }
 const back=Math.max(0,Math.min(1,(-.02-v.cos)*2.85))
 if(back>0){
  g.save();g.globalAlpha=back
  path(outline,guard?'#556480':hair,11);g.restore()
 }
 if(v.side>.24){
  g.save();g.globalAlpha=Math.min(1,(v.side-.24)*2.5)
  const x=-side*(71+92*(v.cos<0?-v.cos:v.cos**2))
  oval(x,31,27,35,skin,8);oval(x,34,11,15,'#ae574e',0)
  if(!guard)path('M'+(x-30)+' -93 l50 4 -11 91 -32 -4Z',hair,6)
  g.restore()
 }
 if(suit.beard&&v.cos>0){
   g.save();g.translate(v.sin*69,0);g.scale(.4+.6*v.cos,1)
   path('M-90 90 Q0 173 90 90 Q76 183 0 187 Q-79 181 -90 90',hair,7);g.restore()
 }
 if(suit.age>48&&v.cos>.5)line([[-29,-49],[25,-49]],'#773e4260',3)
 if(guard||cap){
  g.save();g.translate(0,o.hatLift||0);g.rotate(o.hatRoll||0)
  if(guard){
   path('M-166 -83 Q-141 -213 8 -210 Q141 -209 168 -81Z','#7991af',12)
   path('M-155 -92 Q-123 -197 1 -201 Q-96 -152 -77 -91Z','#4c566e',0)
   path('M42 -194 Q120 -163 135 -92 L85 -92 Q78 -154 42 -194','#cbe1eb',0)
   rect(-182,-103,364,36,17,'#e6ac53',10)
   for(const x of [-142,0,142])oval(x,-85,8,8,'#fff3bc',4)
  }else{
   path('M-155 -55 Q-197 -105 -126 -154 Q-80 -197 65 -171 Q203 -158 142 -63Z',cap,12)
   path('M-114 -130 Q-45 -178 74 -154 Q-42 -157 -114 -130','#f1b578',0)
   rect(-158,-96,315,34,15,'#683d37',9)
   path('M-142 -64 l39 1 -28 35Z',hair,6)
  }
  g.restore()
 }else{
  g.save();g.translate(0,o.hairLag||0)
  path('M-153 5 Q-199 -66 -153 -128 L-181 -147 Q-139 -167 -97 -158 Q-41 -200 41 -187 L22 -211 Q102 -195 115 -150 Q190 -124 153 -2 L126 -68 Q45 -58 -11 -107 Q-32 -65 -123 -67 L-138 11Z',hair,12)
  if(suit.curls)for(let i=-2;i<=2;i++)oval(i*57,-146+i*i*8,43,40,hair,5)
  path('M-144 -109 Q-64 -142 -18 -161 Q-51 -110 -144 -109 M6 -148 Q71 -161 120 -100 Q69 -136 6 -148','#d88b4f',0)
  path('M-114 -67 Q-57 -87 -44 -127 Q-69 -107 -128 -91Z','#401e32',0);g.restore()
 }
 g.restore()
}
