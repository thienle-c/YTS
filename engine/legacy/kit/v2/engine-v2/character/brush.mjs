export const ink='#2a1733'
export function brush(g){
 g.lineCap=g.lineJoin='round'
 function draw(fill,w=10,col=ink){
  if(fill){g.fillStyle=fill;g.fill()}
  if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 }
 function oval(x,y,w,h,c,b,s){
  g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);draw(c,b,s)
 }
 function path(spec,c,b=10,s=ink){
  const p=new Path2D(spec)
  if(c){g.fillStyle=c;g.fill(p)}
  if(b){g.lineWidth=b;g.strokeStyle=s;g.stroke(p)}
 }
 function line(points,c,w){
  g.beginPath();for(const [x,y] of points)g.lineTo(x,y);draw(null,w,c)
 }
 function tube(pts,c,w){line(pts,ink,w+16);line(pts,c,w)}
 function rect(x,y,w,h,r,c,b){g.beginPath();g.roundRect(x,y,w,h,r);draw(c,b)}
 return {oval,path,line,tube,rect}
}
