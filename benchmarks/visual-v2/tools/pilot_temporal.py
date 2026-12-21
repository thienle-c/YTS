"""Compare independent sessions, keeping intentional motion separate."""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]/"versions/pilot"
runtime = root/"runtime"
records = json.loads((root/"shadow.json").read_text())
index = {(i["quality"], i["mode"], i["f"]): i for i in records}
dest = runtime/"delta"
dest.mkdir(exist_ok=True)
font = ImageFont.truetype("arial.ttf", 22)


def read(folder, f, suffix=""):
    return np.asarray(Image.open(runtime/folder/f"{f}{suffix}.png").convert("RGB"))


def trace(q, f):
    a, b = (index[q, mode, f] for mode in ("traceCold", "traceWarm"))
    result = {k:a[k]==b[k] for k in a if k!="mode"}
    u,v = [read(q+m,f,"-map") for m in ("traceCold","traceWarm")]
    y,x = np.where((u!=v).any(axis=2))
    h,w = u.shape[:2]
    points = sorted(set(zip(y.tolist(),(x//2).tolist())))
    result["size"] = [w//2,h]
    result["texels"] = len(points)
    marked = Image.new("RGB",(w//2,h),"black")
    pen=ImageDraw.Draw(marked)
    for j,i in points:
        pen.ellipse((i-9,j-9,i+9,j+9),outline="#ffb448",width=2)
        pen.point((i,j),fill="white")
    marked.save(root/"out"/f"shadow-{q}-{f}.png")
    result["examples"] = []
    for j,i in points[:20]:
        uv = [(i+.5)*2/w,(j+.5)/h]
        depths = [sum(float(c)*256**(k-4) for k,c in enumerate(buf[j,i*2:i*2+2].flatten()[:4])) for buf in (u,v)]
        suspects = [[c["id"],c["card"],c["type"]] for c in a["casters"]
                    if all(c["min"][k]<=s<=c["max"][k] for k,s in enumerate(uv))
                    and any(c["min"][2]<=z<=c["max"][2] for z in depths)]
        result["examples"].append([i,j,depths,suspects])
    return result


def run(q):
    rows=[]
    previous = prev_raw = None
    for f in range(360,420):
        a,b = [read(q+m,f).astype(np.int16) for m in ("cold","warm")]
        diff = a-b
        delta = np.abs(diff).max(axis=2)
        y,x = np.nonzero(delta)
        edges = (np.abs(np.diff(a,axis=1,prepend=a[:,:1])).max(2)>12) | (np.abs(np.diff(a,axis=0,prepend=a[:1])).max(2)>12)
        lod = index[q,"cold",f]["lod"]
        row=dict(frame=f,changed=len(x),pct=100*len(x)/delta.size,peak=int(delta.max()),
                 edge=int((edges & (delta>0)).sum()),lodSame=lod==index[q,"warm",f]["lod"],
                 changesFromStart=sum(i!=j for i,j in zip(lod,index[q,"cold",360]["lod"])),actors=len(lod))
        if previous is not None:
            row.update(rawMAD=float(np.abs(a-prev_raw).mean()),residualMAD=float(np.abs(diff-previous).mean()),
                       residualPixels=int(((diff!=previous).any(2)).sum()))
        previous,prev_raw=diff,a
        im=Image.new("RGB",(960,640),"#16152a")
        draw=ImageDraw.Draw(im)
        im.paste(Image.fromarray(a.astype("uint8")).resize((324,576)),(8,52))
        heat=Image.fromarray(np.minimum(np.abs(diff)*48,255).astype("uint8"))
        if len(x) or f in (360,419):
            heat.save(root/"out"/f"{q}-{f}-x48.png")
        i,j=(int(x[0]),int(y[0])) if len(x) else (540,960)
        im.paste(heat.crop((i-48,j-48,i+48,j+48)).resize((576,576),Image.Resampling.NEAREST),(360,52))
        draw.text((16,13),f"{q}  F{f}    |    {len(x)} pixels    |    RGB x48   6x crop   ({i}, {j})",font=font)
        im.save(dest/f"{q}{f}.png")
        rows.append(row)
    return dict(rows=rows,trace={f:trace(q,f) for f in [360,419]})


if __name__=="__main__":
    results={q:run(q) for q in ("Balanced","Quality")}
    (root/"temporal.json").write_text(json.dumps(results,indent=2))
