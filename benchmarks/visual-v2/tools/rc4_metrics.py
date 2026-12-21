"""Reuse the baseline's aggregation and pixel rules on isolated RC paths."""
import json,sys,types,collections
from pathlib import Path
from compare_versions import verify,digest
import os,re
candidate="rc4"
assert re.fullmatch("rc[0-9]+",candidate)
rc=Path(__file__).resolve().parents[1]/"versions/v2.9-integrated"/candidate
old=rc.parents[2]/"baseline/v1.1-rtx3060"
# Bind the legacy aggregator to the RC only, without importing the V1 writer.
sys.modules["rtx_path"]=types.SimpleNamespace(ROOT=rc)
import collect_metrics as metrics


def main():
    v1=verify(old)
    metrics.D=rc/"control-rc3"
    if not (metrics.D/"manifest.json").exists():
        metrics.metrics()
    for mode in ("locked","cinematic","quality"):
        root=rc/mode
        if (root/"manifest.json").exists():
            raise ValueError("sealed")
        metrics.D=root
        metrics.metrics()

        r=metrics.load('repeat')
        m=metrics.load("metrics")
        diag=metrics.load("out/diagnostics")
        assert len(diag)==600
        cam=[x["f"] for x in r["records"] if str(x["f"]) in v1["states"] and x["i"]==0 and all(x["hashes"][k]==v1["states"][str(x["f"])][k] for k in ["camera","projection"])]
        flags={k:[i for i,row in enumerate(diag) if any(actor[k] for actor in row["view"])] for k in ("clip","overlap")}
        summary=dict(total=m["total"],shots=m["shots"],errors=m["errors"],warnings=m["warnings"],samples=m["sampleCount"],
                     cameraMatches=cam,flags=flags,levels=dict(collections.Counter(h for row in diag for h in row["lod"])),
                     textures=[min(r["textures"] for r in m["frames"]),max(r["textures"] for r in m["frames"]),m["frames"][-1]["textures"]],
                     unique=len({digest(root/f"frames/f{i:04}.jpg") for i in range(600)}))
        (root/"summary.json").write_text(json.dumps(summary,indent=2)+"\n")
        print(mode,cam,summary["textures"],{k:len(v) for k,v in flags.items()})


if __name__=="__main__":
    main()
