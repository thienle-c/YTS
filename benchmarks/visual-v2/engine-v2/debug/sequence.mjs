import {direct,avoid} from '../camera/director.mjs'
// Fixture choreography only. Never used by locked comparison.
const plans=[
 {margin:11,zoom:-3},{margin:11,arc:.06},{margin:9,zoom:-3},
 {margin:4,dolly:-.42},{lead:.12,crane:.18,margin:3},{dolly:-.54,margin:1},
 {crane:.4,margin:9},{arc:.14,roll:-1.3,tilt:.15},{dolly:-.42,margin:4},{crane:.45,arc:-.12}
]
export function sequence(c,f){
 const i=Math.floor(f/60),u=f%60/59
 if(i<3){c.look[0]*=.18;c.look[1]-=.166}
 if(i===5)c.look[1]+=.14
 if(i===8)c.look[0]+=.08
 return avoid(direct(c,{u,...plans[i]}),[[-3,-10,3],[5,-14,4],[-6,-8,1],[2.5,-8,1]])
}
