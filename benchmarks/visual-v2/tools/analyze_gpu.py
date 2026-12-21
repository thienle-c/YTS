"""Measure decoded RGBA and file hashes, telemetry and latency of the fixed GPU runs."""
import hashlib
import json
import math
import statistics as stats
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

BASE = Path(__file__).resolve().parents[1] / "diagnostics/gpu"


def read(file):
    return json.loads(file.read_text(encoding="utf-8"))


def timing(rows):
    values = sorted(r["ms"] for r in rows)
    return dict(mean=stats.mean(values), median=stats.median(values),
                p95=values[math.ceil(.95*len(values))-1], fps=len(values)*1000/sum(values))


def telemetry(rec, luid):
    def samples(key):
        return [x for x in rec["telemetry"][key] if rec["start"] <= x["time"] <= rec["end"]]
    counters = samples("counters")
    card = samples("nvidia")
    def peak(field):
        vals = [v for x in counters for k,v in x.items() if luid.lower() in k.lower() and k.endswith(field)]
        if vals:
            return max(vals) / (1 if "Percentage" in field else 1048576)
        return None
    return dict(samples=len(counters), utilization=peak("Utilization Percentage"),
                dedicated=peak("Dedicated Usage"), shared=peak("Shared Usage"),
                nvidia_total_used=max((x["used"] for x in card),default=None),
                nvidia_util=max((x["util"] for x in card),default=None))


def pixels(path):
    with Image.open(path) as im:
        assert im.size == (1080,1920)
        return np.asarray(im.convert("RGBA"))


def difference(a,b):
    diff=np.abs(a.astype(np.int16)-b)
    changed=int(np.count_nonzero(np.any(diff,axis=2)))
    return dict(changed=changed, percent=changed*100/(1080*1920),
                max=int(diff.max()), mean_rgb=float(diff[:,:,:3].mean()),
                mean_shift_rgb=(b[:,:,:3].astype(np.float32)-a[:,:,:3]).mean(axis=(0,1),dtype=np.float64).tolist(),
                alpha_changed=int(np.count_nonzero(diff[:,:,3])))


def compare(run, f):
    a,b=[pixels(run / f"{mode}-{f}.png") for mode in ("Intel","RTX")]
    delta=np.abs(a[:,:,:3].astype(np.int16)-b[:,:,:3])
    sheet=Image.new("RGB",(3240,2000),"#12212c")
    pen=ImageDraw.Draw(sheet)
    font=ImageFont.truetype("arial.ttf",36)
    for i,(name,im) in enumerate([("Intel UHD",a),("RTX 3060 Laptop",b),
            ("Absolute RGB difference x 16",np.minimum(delta*16,255).astype(np.uint8))]):
        sheet.paste(Image.fromarray(im),(i*1080,80))
        pen.text((i*1080+30,18),f"F{f:03}   /   {name}",font=font,fill="white")
    sheet.save(run/f"compare-{f}.png")
    return difference(a,b)


def repeat(run, mode, orders):
    info=read(run/f"repeat-{mode}.json")
    result={}
    for f in orders[0]:
        paths=[run/".cache"/f"repeat-{mode}"/str(i)/f"{f}.png" for i in range(3)]
        frames=list(map(pixels,paths))
        trace=[r for r in info["frames"] if r["f"]==f]
        record=dict(png_sha256=[hashlib.sha256(p.read_bytes()).hexdigest() for p in paths],
                    rgba_sha256=[hashlib.sha256(im.tobytes()).hexdigest() for im in frames],
                    diffs=[difference(frames[i],frames[j]) for i,j in [(0,1),(0,2),(1,2)]])
        if trace:
            record.update(state_match=len({r["state"] for r in trace})==1,
                          varying_cards=[i for i,v in enumerate(zip(*(r["cards"] for r in trace))) if len(set(v))>1])
        result[f]=record
    return result


def report(run):
    complete=read(run/"complete.json")
    settings=read(run/"settings.json")
    modes={}
    for mode in complete["modes"]:
        rec=read(run/f"{mode}.json")
        assert not rec["errors"] and not rec["contextLost"]
        rows=rec["frames"]
        assert len(settings["warm"])==10 and len(rows)==20 and [x["f"] for x in rows]==settings["measured"]
        hardware=settings.get("adapters") or read(BASE/"run-02/settings.json")["adapters"]
        adapter=next(a for a in hardware if a["name"] in rec["env"]["renderer"])
        modes[mode]=dict(timing=timing(rows), telemetry=telemetry(rec,adapter["counter"]),
                         shots={i:timing([r for r in rows if r["f"]//60==i-1]) for i in [1,7,8,10]})
        print(mode,*(round(v,3) for v in modes[mode]["timing"].values()),modes[mode]["telemetry"])
        print("shot means", [round(t["mean"],2) for t in modes[mode]["shots"].values()])
    result=dict(modes=modes,repeat={})
    if "Intel" in modes and "RTX" in modes:
        result["cross_gpu"]={f:compare(run,f) for f in [30,390,450,570]}
        for f,values in result["cross_gpu"].items():
            print(f,values)
    for mode in complete["determinism"]:
        repeated=repeat(run,mode,settings["orders"])
        result["repeat"][mode]=repeated
        for f,r in repeated.items():
            print(mode,f,[v["changed"] for v in r["diffs"]],max(v["max"] for v in r["diffs"]),
                  r.get("state_match"),r.get("varying_cards"))
    (run/"summary.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")


if __name__=="__main__":
    for folder in sorted(BASE.glob("run-*")):
        if (folder/"complete.json").exists():
            report(folder)
