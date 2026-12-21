"""Seal a completed RTX run, preserving the original input hashes."""
import json
import subprocess
import shutil
from pathlib import Path
from compare_versions import digest, verify
from rtx_path import ROOT, BASE
from imageio_ffmpeg import get_ffmpeg_version
import PIL
import numpy


def read(name: str) -> dict:
    return json.loads((ROOT / (name+".json")).read_text(encoding="utf8"))


def main() -> None:
    """Refuse input drift, incomplete QA, or a pre-existing manifest."""
    env,run,repeat,qa,metrics = map(read,("environment","render","repeat","video_qa","metrics"))
    det = read("determinism")
    if len(det)!=10 or len(metrics["frames"])!=600 or len(qa["clips"])!=5 or metrics["errors"]:
        raise ValueError("Incomplete run")
    if qa["source_duplicates"] or any(c[k] for c in qa["clips"].values() for k in ("spans","duplicates","closer_neighbor")):
        raise ValueError("Review QA")
    repo=BASE.parents[1]
    hashes=env["source"].copy()
    for n,sha in hashes.items():
        if digest(repo/n)!=sha:
            raise ValueError("Changed source "+n)
    for f in [*sorted((BASE/"tools").glob("*.*")),BASE/"diagnostics/gpu/run-02/settings.json",BASE/"package.json"]:
        if f.is_file():
            hashes[f.relative_to(repo).as_posix()]=digest(f)
    light=json.loads(subprocess.check_output(["node","--input-type=module","-e",
        "import fs from 'node:fs';const s=fs.readFileSync('web/presets.js','utf8');"
        "const {LIGHTS,night}=await import('data:text/javascript,'+encodeURIComponent(s));"
        "console.log(JSON.stringify({...LIGHTS,mono:{...night,sat:0}}))"],cwd=BASE))
    for name,v in light.items():
        v["fog"]=v["skyHor"]
        if name=="golden":
            v["az"]=-34
    for f,v in det.items():
        for order,sha in enumerate(v["png"]):
            src=ROOT/".cache"/"repeat"/str(order)/(f+".png")
            dest=ROOT/"stills"/"repeat"/str(order)/src.name
            dest.parent.mkdir(exist_ok=True,parents=True)
            if not dest.exists():
                shutil.copyfile(src,dest)
            if digest(dest)!=sha:
                raise ValueError("Repeat PNG mismatch")
    outputs={f.relative_to(ROOT).as_posix():digest(f) for f in sorted(ROOT.rglob("*"))
             if f.is_file() and ".cache" not in f.parts}
    for key in ["metrics.csv","crowd.json",*[f"frames/f{i:04}.jpg" for i in range(600)],
                *[f"out/{n}.mp4" for n in qa["clips"]],*[f"stills/f{i:04}.png" for i in run["frames"]],
                *[f"out/{n}.jpg" for n in ("character_sheet","motion_sheet","lighting_comparison","contact_sheet")]]:
        if key not in outputs:
            raise ValueError(key)
    data=dict(stage="full",version=ROOT.name,created=env["started"],commit=env["commit"],
              config=run["config"],shots=run["shots"],lighting=light,frames=[r["f"] for r in run["rows"]],
              keyframes=run["frames"],env=env["webgl"],adapter=env["gpu"],args=env["args"],argv=env["argv"],
              versions={**{k:env[k] for k in ("chrome","node","python","playwright")},
                        "driver":env["smi"].split(",")[1].strip(),"ffmpeg":get_ffmpeg_version(),
                        "numpy":numpy.__version__,"Pillow":PIL.__version__},
              states={str(r["f"]):r["hashes"] for r in repeat["records"] if r["i"]==0},
              determinism={k:all(v[k] for v in det.values()) for k in ("exact","visual")},
              generatedMainBeforeProbe=env["generated"],renderInputs=list(env["source"]),
              hashes=hashes,outputs=outputs)
    with (ROOT/"manifest.json").open("x",encoding="utf8") as stream:
        json.dump(data,stream,indent=2,allow_nan=False)
        stream.write("\n")
    with (ROOT/"manifest.sha256").open("x",encoding="ascii") as stream:
        stream.write(digest(ROOT/"manifest.json")+"  manifest.json\n")
    print("Verified",len(verify(ROOT)["outputs"]),"outputs",len(hashes),"source hashes",data["determinism"])


if __name__=="__main__":
    main()
