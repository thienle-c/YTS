
document.body.style='margin:0;background:#e5c89a;display:flex';
for(let [fn,opt] of [[bear,{}],[man,{pose:'captain',mood:'shock'}],[bear,{pose:'rank',hat:true}],[man,{pose:'shell'}]]){
 const c=document.createElement('canvas');c.width=270;c.height=540;document.body.append(c);
 const g=c.getContext('2d');g.scale(.45,.45);g.translate(0,100);fn(new Pen(g),{step:0,t:0,f:1400,...opt})
}