"""Collect pilot evidence without touching previous reports."""
import json
import shutil
import statistics
from pathlib import Path
from final_repeat import check

dest=Path(__file__).resolve().parents[1]/"versions/pilot"
runtime=dest/"runtime"


def read(path):
    return json.loads(path.read_text())


def collect():
    results={}
    for mode in ("locked","cinematic","quality"):
        root=runtime/mode
        if not (root/"determinism.json").exists():
            check(root)
        source=root/"determinism.json"
        shutil.copyfile(source,dest/source.with_name(mode+".json").name)
        rows=read(source)
        results[mode]=dict(state=sum(all(v["state"].values()) for v in rows.values()),
                           visual=sum(v["visual"] for v in rows.values()),
                           exact=sum(v["exact"] for v in rows.values()),
                           failed={f:v["diffs"] for f,v in rows.items() if not v["exact"] or not v["visual"]})
        for png in (root/"out").glob("diff*.png"):
            shutil.copyfile(png,dest/"out"/(mode+"-"+png.name))
    for version in ("rc3","final"):
        seconds=[]
        for j in range(1,4):
            folder=runtime/f"{version}-performance-cinematic-{j}"
            record=read(folder/"render.json")
            assert not record["errors"] and len(record["rows"])==600
            assert "3060 Laptop GPU" in read(folder/"environment.json")["webgl"]["renderer"]
            seconds.append(record["totalMs"]/1000)
        results[version]=dict(seconds=seconds,median=statistics.median(seconds))
    results["overheadPct"]=100*(results["final"]["median"]/results["rc3"]["median"]-1)
    assert results["overheadPct"]<=15
    samples=[point["px"] for case in read(dest/"props.json") for pose in case["samples"] for point in pose]
    assert len(samples)==150
    results["gripMaxPx"]=max(samples)
    results["cleanSmoke"]=[s for s in (runtime/"clean/build.log").read_text(encoding="utf8").splitlines() if s.startswith("PASS ")]
    assert read(dest/"pilot_qa.json")["completed"]
    (dest/"results.json").write_text(json.dumps(results,indent=2))


if __name__=="__main__":
    collect()
