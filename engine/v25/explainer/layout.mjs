export const safe={edge:46,caption:[102,1180,978,1505],mobileWidth:360,minMobile:13,minContrast:4.5}
export function overlap(a,b){
 const area=r=>Math.max(1,(r[2]-r[0])*(r[3]-r[1]))
 const span=i=>Math.max(0,Math.min(a[i+2],b[i+2])-Math.max(a[i],b[i]))
 return span(0)*span(1)/Math.min(area(a),area(b))
}
export function contrast(a,b){
 const lum=hex=>hex.match(/[0-9a-f]{2}/ig).reduce((v,h,i)=>{
  const n=parseInt(h,16)/255
  return v+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
 },0)
 const values=[lum(a),lum(b)].sort((a,b)=>a-b)
 return (values[1]+.05)/(values[0]+.05)
}
export function domBox(el,stage){
 const r=el.getBoundingClientRect(),s=stage.getBoundingClientRect()
 return [(r.left-s.left)*1080/s.width,(r.top-s.top)*1920/s.height,(r.right-s.left)*1080/s.width,(r.bottom-s.top)*1920/s.height]
}
export function project(v,camera){
 const p=v.clone().project(camera)
 return [(p.x+1)*540,(1-p.y)*960]
}
export function worldBox(T,object,camera){
 const b=new T.Box3().setFromObject(object),x=[],y=[]
 for(const a of [b.min.x,b.max.x])for(const h of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
  const [u,v]=project(new T.Vector3(a,h,z),camera);x.push(u);y.push(v)
 }
 return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]
}
export function inspect(texts,objects=[],zone=safe){
 const issues=[]
 let maxOverlap=0
 const clipped=([l,t,r,b])=>l<zone.edge||r>1080-zone.edge||t<zone.edge||b>1920-zone.edge
 for(const [i,item] of texts.entries()){
  const {box,font,fg,bg,text}=item
  if(clipped(box))issues.push(['edge',text])
  if(font*zone.mobileWidth/1080<zone.minMobile)issues.push(['mobile',text])
  if(contrast(fg,bg)<zone.minContrast)issues.push(['contrast',text])
  if(overlap(box,zone.caption)>0)issues.push(['caption',text])
  for(const other of texts.slice(0,i)){
   const ratio=overlap(box,other.box);maxOverlap=Math.max(maxOverlap,ratio)
   if(ratio>0)issues.push(['text',text,other.text,ratio])
  }
  for(const obj of objects)if(overlap(box,obj)>0)issues.push(['object',text])
 }
 for(const obj of objects){
  if(overlap(obj,zone.caption))issues.push(['caption-object'])
  if(clipped(obj))issues.push(['object-edge'])
 }
 return {issues,maxOverlap,texts,objects}
}
