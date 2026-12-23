"""Collect trial evidence and seal only completed artifacts, never prior versions."""
import json
from pathlib import Path
from statistics import median,mean
import sys
from final_metrics import rc,metrics,verify,digest
from PIL import Image
import numpy as np

base=rc.parents[2]
repo=base.parents[1]


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def trials():
    report={}
    for version in ("rc3","rc4","final"):
        results=[]
        for i in (1,2,3):
            root=rc/"cinematic" if version=="final" and i==1 else rc/f"runtime/{version}-cinematic-{i}"
            metrics.D=root
            if not (root/"metrics.json").exists():
                metrics.metrics()
            data=read(root/"metrics.json")
            env=read(root/"environment.json")
            assert len(data["frames"])==600 and not data["errors"] and len(env["warmup"])==30
            assert "RTX 3060 Laptop GPU" in env["webgl"]["renderer"] and "Direct3D11" in env["webgl"]["renderer"]
            assert env["options"]["cameraV2"] and env["options"]["quality"]=="Balanced"
            assert all(x["characters"]==30 for x in data["frames"][360:420])
            results.append(dict(total=data["total"],crowd=data["shots"][6],environment=digest(root/"environment.json"),
                              capture=digest(root/"render.json"),chrome=env["chrome"],driver=env["smi"]))
        report[version]=dict(runs=results,medianMs=median(x["total"]["wallMs"] for x in results))
    (rc/"trials.json").write_text(json.dumps(report,indent=2))
    for k,v in report.items():
        print(k,v["medianMs"],median(x["crowd"]["mean"] for x in v["runs"]))


def diagnostics():
    evidence=[]
    for name,stem in [("diagnose","diag"),("primed","primed"),("order","order"),("upload","upload"),("pool","pool")]:
        for row in read(rc/(name+".json")):
            file=rc/f"runtime/{stem}-{int(row['cpu'])}{int(row['warm'])}-{row['f']}.png"
            pixels=np.asarray(Image.open(file).convert("RGBA"))[::-1].copy()
            import hashlib
            assert hashlib.sha256(pixels.tobytes()).hexdigest()==row["data"]
            assert digest(file)==row["png"] and row["gl"]==0
            evidence.append(row["data"])
    print("Raw WebGL and decoded PNG",len(evidence))
    for mode in ["cinematic","quality","locked"]:
        data=read(rc/mode/"summary.json")
        assert data["unique"]==600 and not data["errors"] and data["total"]["glErrors"]==0
        if mode!="locked":
            assert not any(data["flags"].values())
        checks=read(rc/mode/"determinism.json")
        assert len(checks)==36 and all(all(v["state"].values()) for v in checks.values())
        for f,v in checks.items():
            for i,h in enumerate(v["png"]):
                assert digest(rc/mode/f".cache/repeat/{i}/{f}.png")==h
        print(mode,"exact",sum(v["exact"] for v in checks.values()),"visual",sum(v["visual"] for v in checks.values()))
    assert len(read(rc/"stress.json"))==9
    for row in read(rc/"contact.json").values():
        assert all(x["detected"] and x.get("imageRatio",0)<=.02 and x.get("rigRatio",0)<=.02 for x in row["stance"])
        assert all(x["px"]<=3 and x["metres"]<.001 for x in row["grip"] if x["locked"])
    for name,rows in read(rc/"foot.json").items():
        assert all(x["world"] is not None and x.get("ratio",0)<=.02 for x in rows)
    for x in read(rc/"release.json"):
        if x["crate"][13]>.600001:
            assert x["weight"]==1


def seal():
    assert len(read(rc/"probe.json"))==15
    qa=read(rc/"video_qa.json")
    assert len(qa)==8
    for name,item in qa.items():
        assert item["orderedPTS"] and not item["spans"] and not item["duplicates"],name
        print(name,[x["closerNeighbor"] for x in item["panes"]])
    for name in ["classic","production_smoke_final"]:
        result=read(rc/(name+".json"))
        assert {0,325,540,599}<=set(result["frames"])
        assert -15<=result["lufs"]<=-13 and result["true_peak_dbtp"]<=-1.5
    log=(rc/"runtime/clean/log.txt").read_text(encoding="utf8")
    assert "PASS remuxed stress AAC" in log
    (rc/"integration.json").write_text(json.dumps(dict(log=digest(rc/"runtime/clean/log.txt"),
        checks=[s for s in log.splitlines() if s.startswith(("PASS","WebGL mode=","Limiter ","done "))],
        configErrors=log.count("Error: Invalid visual.json"),assetErrors=log.count("Error: Missing asset")),indent=2))
    assert not read(rc/"browser.json")["errors"]
    for mode in ["cinematic","quality","locked"]:
        env=read(rc/mode/"environment.json")
        for key,h in env["source"].items():
            assert digest(repo/key)==h,key
    for folder in [rc.parent/"rc4",rc.parent/"rc3",base/"baseline/v1.1",base/"baseline/v1.1-rtx3060"]:
        verify(folder)
    kit=repo/"Stickman Skill/kit"
    paths=[*kit.joinpath("v2").rglob("*.mjs"),*kit.joinpath("v2/scene").glob("*.js"),kit/"tools/setup.sh",repo/"pipeline/render.mjs",
           *base.joinpath("tools").glob("final_*.*"),base/"tests/final.test.mjs",base/"tests/final_browser.mjs"]
    artifacts=[p for p in rc.rglob("*") if p.is_file() and "runtime" not in p.parts and ".cache" not in p.parts and "manifest." not in p.name]
    with (rc/"manifest.json").open("x") as fp:
        json.dump(dict(version="final-candidate",hashes={p.relative_to(repo).as_posix():digest(p) for p in paths},
                       outputs={p.relative_to(rc).as_posix():digest(p) for p in artifacts}),fp,indent=2)
    (rc/"manifest.sha256").write_text(digest(rc/"manifest.json")+"  manifest.json"+chr(10))
    print(len(verify(rc)["outputs"]))


if __name__=="__main__":
    if not __debug__:
        raise RuntimeError("Assertions required")
    if (rc/"manifest.json").exists():
        print(len(verify(rc)["outputs"]))
    else:
        trials()
        diagnostics()
        if "--seal" in sys.argv:
            seal()
