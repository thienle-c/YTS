"""Check sequential captures, repetition, annotation metadata and file provenance."""
from pathlib import Path
from rc4_metrics import old,rc
from compare_versions import digest,verify
import numpy as np
from PIL import Image
import json,sys

base=old.parents[1]
repo=base.parents[1]


def read(p):
    return json.loads(p.read_text(encoding="utf8"))


def seal(folder,data):
    with (folder/"manifest.json").open("x",encoding="utf8") as file:
        json.dump(data,file,indent=2,allow_nan=False)
        file.write("\n")
    with (folder/"manifest.sha256").open("x") as file:
        file.write(digest(folder/"manifest.json")+"  manifest.json\n")
    print(folder.name,len(verify(folder)["outputs"]))


def check(root,prior):
    m=read(root/"metrics.json")
    diag=read(root/"out/diagnostics.json")
    assert len(m["frames"])==len(diag)==600 and not m["errors"]
    assert all(row["f"]==i and not row["glError"] for i,row in enumerate(m["frames"]))
    assert all(row["characters"]==30 for row in m["frames"][360:420])
    assert all(row["lod"][0]==2000 for row in diag[:120])
    det=read(root/"determinism.json")
    assert len(det)==36
    for f,row in det.items():
        for i,sha in enumerate(row["png"]):
            assert digest(root/".cache/repeat"/str(i)/(f+".png"))==sha
    if root.name=="locked":
        assert len(read(root/"summary.json")["cameraMatches"])==10
    prev=None
    delta=[]
    for i in range(600):
        p=root/f"frames/f{i:04}.jpg"
        with Image.open(p) as image:
            assert image.size==(1080,1920)
            image.draft("RGB",(135,240))
            a=np.asarray(image.convert("L"),dtype=np.float32)
        assert a.mean()>5
        if i%60:
            delta.append((float(np.abs(a-prev).mean()),i))
        prev=a
    contacts=[]
    for row in diag[240:300]:
        for leg,foot in zip(row["rig"]["legs"],row["rig"]["feet"]):
            if foot["contact"]:
                contacts.append(float(np.linalg.norm(np.subtract(leg[-1],foot["target"]))))
    grip=[]
    prev_foot={}
    slip=[]
    for row in diag[240:300]:
        x,y,z=row["actor"]
        for j,k in enumerate(row["rig"]["feet"]):
            if k["contact"]:
                u=(row["rig"]["legs"][j][-1][0]-300)*.00225
                a=row["yaw"]
                point=np.array([x+np.cos(a)*u,z-np.sin(a)*u])
                if j in prev_foot:
                    slip.append(float(np.linalg.norm(point-prev_foot[j])))
                prev_foot[j]=point
            else:
                prev_foot.pop(j,None)
    for row in diag[499:540]:
        x,y,z=row["actor"]
        a,b=row["rig"]["arms"][1][-1]
        u=(a-300)*.00225
        hand=[x+u*np.cos(row["yaw"]),y+(975-b)*.00225,z-u*np.sin(row["yaw"])]
        camera=np.reshape(row["camera"],(4,4),order="F")
        matrix=np.reshape(row["projection"],(4,4),order="F")@np.linalg.inv(camera)
        def project(p):
            q=matrix@[*p,1]
            return q[:2]*[540,960]/q[3]
        grip.append(float(np.linalg.norm(project(hand)-project(row["anchor"]["point"]))))
    stats=dict(worstLumaChange=sorted(delta,reverse=True)[:8],minLumaChange=min(delta),stanceSamples=len(contacts),
               maxAnkleErrorLocal=max(contacts),maxGripErrorPx=max(grip),maxStanceDriftMeters=max(slip),exact=sum(v["exact"] for v in det.values()),
               visual=sum(v["visual"] for v in det.values()),states=sum(all(v["state"].values()) for v in det.values()))
    print(root.name,stats)
    if (root/"manifest.json").exists():
        assert read(root/"regression.json")==json.loads(json.dumps(stats))
        verify(root)
        return
    (root/"regression.json").write_text(json.dumps(stats,indent=2)+"\n")
    env=read(root/"environment.json")
    for path,sha in env["source"].items():
        assert digest(repo/path)==sha,path
    if "--seal" in sys.argv:
        raw=read(root/"render.json")
        assets={p.relative_to(root).as_posix():digest(p) for p in sorted(root.rglob("*")) if p.is_file() and ".cache" not in p.parts}
        seal(root,dict(version=rc.name+"-"+root.name,stage="full",created=env["started"],commit=env["commit"],
             env=env["webgl"],options=env["options"],shots=raw["shots"],config=raw["config"],keyframes=raw["frames"],
             frames=list(range(600)),hashes={**env["source"],**tools},outputs=assets,
             states={str(r["f"]):r["hashes"] for r in read(root/"repeat.json")["records"] if r["i"]==0},
             determinism=stats,versions=prior["versions"],lighting="engine-v2/lighting/card.mjs"))


tools={p.relative_to(repo).as_posix():digest(p) for p in [*sorted((base/"tools").glob("rc4_*.*")),*sorted((repo/"Stickman Skill/kit/v2").rglob("*.mjs")),*sorted((repo/"Stickman Skill/kit/v2/scene").glob("*.js")),*sorted((base/"tests").glob("rc4*.mjs")),repo/"pipeline/render.mjs",*(repo/"Stickman Skill/kit"/p for p in ("tools/setup.sh","tests/smoke.py","tests/smoke_v2.py"))]}
if __name__=="__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    prior=verify(old)
    assert len(prior["outputs"])==792
    for k,h in prior["hashes"].items():
        assert digest(repo/k)==h
    for mode in ("locked","cinematic","quality"):
        check(rc/mode,prior)
    if (rc/"manifest.json").exists():
        verify(rc)
    elif "--seal" in sys.argv:
        control=rc/"control-rc3"
        if not (control/"manifest.json").exists():
            control_env=read(control/"environment.json")
            control_files={p.relative_to(control).as_posix():digest(p) for p in sorted(control.rglob("*")) if p.is_file()}
            seal(control,dict(version="rc3-control",env=control_env["webgl"],options=control_env["options"],
                              hashes=control_env["source"],outputs=control_files))
        qa=read(rc/"video_qa.json")
        assert len(qa)==7 and all(not c["duplicates"] and not c["spans"] and all(not p["closerNeighbor"] for p in c["panes"]) for c in qa.values())
        assets=[*sorted(p for p in (rc/"out").rglob("*") if p.is_file()),rc/"video_qa.json",rc/"locked/manifest.json",rc/"cinematic/manifest.json",rc/"quality/manifest.json",rc/"before.json",rc/"browser.json",rc/"contact.json",rc/"probe.json",rc/"warm.json",rc/"control-rc3/manifest.json",rc/"control-rc3/environment.json",rc/"control-rc3/metrics.json",rc/"integration.json"]
        seal(rc,dict(version=rc.name,hashes=tools,outputs={p.relative_to(rc).as_posix():digest(p) for p in assets},
                     reference=digest(old/"manifest.json")))
