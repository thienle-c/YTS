
document.body.style='margin:0;background:#e5c89a;display:flex';
for(let [fn,opt] of [[pig,{food:true,dip:0}],[man,{role:'farm',pose:'worry',mood:'shock'}],[man,{role:'army'}],[man,{role:'admiral',mood:'mad'}]]){
 const c=document.createElement('canvas');c.width=270;c.height=540;document.body.append(c);
 const g=c.getContext('2d');g.scale(.45,.45);g.translate(0,100);fn(new Pen(g),{step:0,t:0,f:1400,...opt})
}