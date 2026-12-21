import {brush,ink} from '../character/brush.mjs'
export const marks=['dust','speed','burst','sweat','surprise','question','trail','smoke','splash','emphasis']
export function mark(g,type,t){
 const {oval,line,path}=brush(g)
 g.save();g.translate(300,480)
 if(['surprise','question'].includes(type)){
  g.font='bold 390px Arial';g.textAlign='center';g.strokeStyle=ink;g.lineWidth=29;g.fillStyle='#ffce40'
  const glyph=type==='question'?'?':'!'
  g.strokeText(glyph,0,120);g.fillText(glyph,0,120)
 }else if(type==='sweat')path('M0 -182 Q-190 106 0 129 Q189 104 0 -182','#73ccef',14)
 else for(let i=0;i<7;i++){
  const a=i*2.4,r=58+t*127
  if(['smoke','dust','splash'].includes(type)){
   g.globalAlpha=.78*(1-t*.85)
   oval(r*Math.cos(a),r*Math.sin(a)-t*78,68-i*5,57-i*4,{smoke:'#bfc1d1',dust:'#f8d9aa',splash:'#80d6fc'}[type],4)
  }else if(['trail','speed'].includes(type))line([[-240,i*38-110],[188-i%3*75-t*140,i*38-110]],'#fff5ca',16-i)
  else{g.rotate(2.4);path('M-35 -62 L0 -'+(145+t*90)+' L34 -81',type==='burst'?'#ffbe42':'#fff1b6',9)}
 }
 g.restore()
}
