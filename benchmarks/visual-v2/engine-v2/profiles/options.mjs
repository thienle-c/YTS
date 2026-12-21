export const flags=['lightingV2','characterDesignV2','multiAngleV2','facialAnimationV2','bodyRigV2','secondaryMotionV2','environmentV2','particlesV2','cameraV2','performanceV2']
export function options(phase=0,overrides={}){
 const o=Object.fromEntries(flags.map((name,i)=>[name,phase>=[1,2,3,4,5,5,6,6,7,8][i]]))
 return Object.assign(o,{style:'B',light:'B',quality:'Balanced'},overrides)
}
