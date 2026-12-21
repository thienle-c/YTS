"""Verify two local manifests and compare matched frames. Never edits either input."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont


def digest(path: Path) -> str:
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def verify(root: Path) -> dict:
    """Verify every declared artifact, including any metrics used below."""
    checksum = root / "manifest.sha256"
    if checksum.exists() and checksum.read_text().split()[0] != digest(root / "manifest.json"):
        raise ValueError("Manifest checksum mismatch")
    meta = json.loads((root / "manifest.json").read_text(encoding="utf8"))
    if not meta["outputs"] or not meta["hashes"]:
        raise ValueError("Empty manifest")
    for name, sha in meta["outputs"].items():
        path = (root / name).resolve()
        if not path.is_relative_to(root.resolve()) or digest(path) != sha:
            raise ValueError(f"Unsafe path or SHA-256 mismatch: {name}")
    if "metrics.json" in meta["outputs"]:
        meta["metrics"] = json.loads((root / "metrics.json").read_text())
    return meta


def warnings(a: dict, b: dict) -> list[str]:
    """Keep historical runs usable, but mark unknown or changed controls."""
    flags = []
    for key in ("width","height","seed","frames","duration","fps","shotLength","cast","jpeg","three"):
        if key not in a["config"] or a["config"][key] != b["config"].get(key):
            flags.append("config/"+key)
    if [s["keys"] for s in a["shots"]] != [s["keys"] for s in b["shots"]]:
        flags.append("camera/timing")
    if a["shots"] != b["shots"] or a.get("lighting") != b.get("lighting"):
        flags.append("shot or lighting metadata different/incomplete")
    for key in ("renderer","attributes","samples","shadowMap"):
        if a["env"].get(key) != b["env"].get(key):
            flags.append("environment/"+key)
    if a.get("versions") != b.get("versions"):
        flags.append("software or driver version different/incomplete")
    for name in sorted(set(a["hashes"]) | set(b["hashes"])):
        if name.endswith(("/story.js","/motion.js","/benchmark.js","/fixture.mjs","/main.js","/roman.js","/toon.ts")):
            if a["hashes"].get(name) != b["hashes"].get(name):
                flags.append("check camera, pose and animation source "+name)
    x,y = a.get("states",{}),b.get("states",{})
    if not x or x.keys()!=y.keys():
        flags.append("runtime camera/pose/animation coverage incomplete")
    for f in x.keys() & y.keys():
        for k in ("camera","projection","pose","animation","world"):
            if not x[f].get(k) or x[f][k]!=y[f].get(k):
                flags.append(f"F{f} {k}")
    return sorted(flags)


def performance(a: dict, b: dict) -> dict:
    """Return signed percent change. Positive time, memory and call deltas cost more."""
    if not all("metrics" in m for m in (a,b)):
        return {"status":"N/A (missing metrics)"}
    def series(m):
        data = m["metrics"]
        return [data["total"],*data["shots"]]
    result = {}
    if len(series(a))!=len(series(b)):
        return {"status":"N/A (shot count mismatch)"}
    for i,(x,y) in enumerate(zip(series(a),series(b))):
        row = {}
        for group,keys in (("",("wallMs","mean","p95","fps")),("means",("calls",)),
                           ("peaks",("rssMiB","dedicatedMiB","sharedMiB"))):
            for key in keys:
                v,w = [(m.get(group,{}) if group else m).get(key) for m in (x,y)]
                row[key] = dict(before=v,after=w,pct=100*(w/v-1) if v and w is not None else None)
        result[str(i) if i else "total"] = row
    return result


def compare(before: Path, after: Path, out: Path, frames: list[int]) -> None:
    roots = [before.resolve(),after.resolve()]
    if any(out.resolve().is_relative_to(p) for p in roots):
        raise ValueError("Output inside input")
    a,b = map(verify,roots)
    flags = warnings(a,b)
    print("Warnings",flags)
    if any("config/"+k in flags for k in ("width","height","fps","frames","duration","shotLength")):
        raise ValueError("Incompatible resolution or timebase")
    frames = frames or sorted(set(a.get("keyframes",a["frames"])) & set(b.get("keyframes",b["frames"])))
    if not frames or len(set(frames))!=len(frames):
        raise ValueError("No common frames or repeated index")
    names = []
    for f in frames:
        options = (f"stills/f{f:04}.png",f"frames/f{f:04}.jpg",f"stills/f{f:04}.jpg")
        name = next((n for n in options if all(n in m["outputs"] and f in m["frames"] for m in (a,b))),None)
        if not name:
            raise ValueError(f"Missing comparable frame {f}")
        names.append(name)
    out.mkdir(parents=True,exist_ok=False)
    font = ImageFont.truetype("arial.ttf",32) if Path("C:/Windows/Fonts/arial.ttf").exists() else ImageFont.load_default()
    sheet = Image.new("RGB",(3*396,((len(names)+2)//3)*380),"#111827")
    for i,(f,name) in enumerate(zip(frames,names)):
        x,y = [Image.open(p/name).convert("RGB") for p in roots]
        w,h=x.size
        if y.size!=x.size or (w,h)!=(a["config"]["width"],a["config"]["height"]):
            raise ValueError("Frame size mismatch")
        diff=ImageChops.difference(x,y)
        diff.save(out/f"diff_{f:04}.png")
        pair=Image.new("RGB",(2*w,h+60),"#111827")
        for j,(pic,label,meta) in enumerate(zip((x,y),("Before","After"),(a,b))):
            pair.paste(pic,(j*w,60))
            ImageDraw.Draw(pair).text((j*w+14,10),f"{label}   {meta['version']}   F{f}",font=font)
        pair.save(out/f"pair_{f:04}.png")
        tile=pair.resize((384,352),Image.Resampling.LANCZOS)
        pos=(i%3*396,i//3*380)
        sheet.paste(tile,(pos[0],pos[1]+20))
        ImageDraw.Draw(sheet).text(pos,f"F{f}     Before {a['version']}     /     After {b['version']}")
    sheet.save(out/"before_after.jpg",quality=95)
    report=dict(versions=[a["version"],b["version"]],verified=[len(m["outputs"]) for m in (a,b)],
                inputs=names,warnings=flags,commonStateFrames=sorted(set(a.get("states",{})) & set(b.get("states",{}))),
                performance=performance(a,b))
    (out/"comparison.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf8")
    print("Verified",report["verified"],"frames compared",len(names))


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before",type=Path)
    parser.add_argument("after",type=Path)
    parser.add_argument("--out",type=Path,required=True)
    parser.add_argument("--frames",default="",help="Comma-separated indices, defaults to common keyframes")
    args=parser.parse_args()
    compare(args.before,args.after,args.out,[int(v) for v in args.frames.split(",") if v])
