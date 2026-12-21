"""Reconstruct measured chain endpoints against object transform and final raster."""
import json
from PIL import Image
import numpy as np
from final_video import rc


def measure(root):
    """Compare geometry, rendered pixels, and camera-compensated stance motion."""
    data=json.loads((root/"out/diagnostics.json").read_text())
    grips=[]
    stance=[]
    prior={}
    for f,row in enumerate(data):
        if not (240<=f<300 or 480<=f<540):
            continue
        camera=np.array(row["camera"]).reshape(4,4).T
        proj=np.array(row["projection"]).reshape(4,4).T@np.linalg.inv(camera)
        def pixel(p):
            v=proj@np.r_[p,1.]
            return (1+v[:2]/v[3]*[1,-1])*[540,960]
        im=np.array(Image.open(root/f"frames/f{f:04}.jpg"),dtype=float)
        if f>=480:
            prop=np.array(row["crate"]).reshape(4,4).T
            for side,chain in zip([-1,1],row["chains"]):
                a,b,c=np.array(chain)
                lengths=[np.linalg.norm(a-b),np.linalg.norm(c-b)]
                # Inner surface of the palm versus physical side of the .49 m box.
                inside=c-side*.054*prop[:3,0]
                target=(prop@np.array([side*.49/2,.165,-.085,1]))[:3]
                x,y=np.rint(pixel(c)).astype(int)
                patch=im[y-7:y+8,x-7:x+8]
                color=np.median(patch.reshape(-1,3),axis=0)
                # Test the actual span from palm centre into the wooden face.
                tx=int(pixel(target)[0])-side*9
                span=im[y-4:y+5,min(x,tx):max(x,tx)+1]
                warm=(span[:,:,0]>span[:,:,2]+25) & (span[:,:,0]>90)
                grips.append(dict(f=f,side=side,locked=f>=501,arm=lengths,
                     metres=float(np.linalg.norm(inside-target)),px=float(np.linalg.norm(pixel(inside)-pixel(target))),
                     palmRGB=color.tolist(),warmColumns=int(warm.any(axis=0).sum()),columns=span.shape[1],
                     height=prop[1,3]))
            continue
        for i,foot in enumerate(row["rig"]["feet"]):
            if not foot["contact"]:
                prior.pop(i,None)
                continue
            x,y,z=row["actor"]
            u,v=row["rig"]["legs"][i][-1]
            world=np.array([x+(u-300+15)*.00225,y+(975-v-24)*.00225,z])
            a,b=pixel(world)
            width=abs(pixel(world+[71*.00225,0,0])[0]-a)
            left=round(a-width*.51)
            area=im[round(b)-2:round(b)+3,left:round(a+width*.51)]
            # Bright leather seam between dark purple edge strokes.
            score=area[:,:,0].mean(0)
            mask=(score>95)&(area[:,:,0].mean(0)>area[:,:,2].mean(0)+30)
            # Discard background beyond the dark sole outline on both sides.
            mid=len(mask)//2
            lo=hi=mid
            while lo>0 and mask[lo-1]:
                lo-=1
            while hi+1<len(mask) and mask[hi+1]:
                hi+=1
            xs=np.arange(lo,hi+1) if hi-lo>width*.55 else []
            center=(xs.max()+xs.min()+1)/2+left if len(xs) else None
            sample=dict(f=f,i=i,width=width,detected=center is not None)
            if center is not None:
                pos=world+[(center-a)/width*71*.00225,0,0]
                if i in prior:
                    old,rig=prior[i]
                    sample["imageRatio"]=float(np.linalg.norm(pixel(old)-pixel(pos))/width)
                    sample["rigRatio"]=float(np.linalg.norm(pixel(rig)-pixel(world))/width)
                prior[i]=pos,world
            stance.append(sample)
    locked=[x for x in grips if x["locked"]]
    assert len(locked)==78
    print(root.name, max(x["px"] for x in locked),max(x["metres"] for x in locked),
          min(x["warmColumns"]/x["columns"] for x in locked),len(stance),
          sum(not x["detected"] for x in stance),max(x.get("imageRatio",0) for x in stance))
    return dict(grip=grips,stance=stance)


if __name__=="__main__":
    report={m:measure(rc/m) for m in ["cinematic","quality","locked"]}
    (rc/"contact.json").write_text(json.dumps(report,indent=2))
