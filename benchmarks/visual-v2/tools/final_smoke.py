"""Run only inside a new, minimal kit copy with an explicit Playwright dependency."""
from pathlib import Path
import json, os, shutil, subprocess, sys
from final_video import rc, out, ff, base
from PIL import Image

kit = base.parents[1] / "Stickman Skill/kit"
root = rc/"runtime/clean"
bash = Path(shutil.which("git")).parents[1]/"bin/bash.exe"
py = sys.executable
os.environ["YTS_PYTHON"] = Path(py).as_posix()


def command(cwd, *args, reject=None):
    result = subprocess.run(args, cwd=cwd, capture_output=True, text=True, errors="replace")
    text = result.stdout + result.stderr
    with (root/"log.txt").open("a", encoding="utf8") as log:
        log.write(text)
    if reject:
        assert result.returncode and reject in text, text[-500:]
    elif result.returncode:
        raise RuntimeError(text[-1400:])
    print(cwd.name, args[1], result.returncode, flush=True)
    return result.stdout


def setup(name, *args):
    command(root, bash, "kit/tools/setup.sh", name, *args)
    return root/name


def main():
    root.mkdir()
    shutil.copytree(kit.parents[1]/"pipeline",rc/"runtime/pipeline")
    for d in ["tools","engine","tests","v2","vendor","example/soldier"]:
        for p in (kit/d).rglob("*"):
            if p.suffix in (".js",".mjs",".ts",".html",".py",".sh"):
                dst=root/"kit"/p.relative_to(kit)
                dst.parent.mkdir(exist_ok=True,parents=True)
                shutil.copyfile(p,dst)
    shutil.copytree(base/"node_modules/playwright-core",root/"node_modules/playwright-core")
    legacy=setup("legacy")
    command(legacy,"node","render.mjs","check","0")
    a=setup("sample","v2","balanced","cinematic")
    config=a/"visual.json"
    original=config.read_bytes()
    for invalid in [dict(visualEngine="v2",camera="auto"),dict(visualEngine="v2",quality="draft"),dict(visualEngine="v3"),{}]:
        config.write_text(json.dumps(invalid))
        command(a,"node","render.mjs","negative","0",reject="Invalid visual.json")
    config.write_text('{"visualEngine":"v1"}')
    command(a,"node","render.mjs","fallback","0")
    config.write_bytes(original)
    bad=setup("missing","v2","balanced")
    module=bad/"web-v2/engine-v2/rig/solver.mjs"
    module.rename(module.with_suffix(".missing"))
    command(bad,"node","render.mjs","negative","0",reject="Missing asset")
    locked=setup("locked","v2","balanced","locked")
    command(locked,"node","render.mjs","check","30,390,525")
    command(a,"node","render.mjs","middle","510-515")
    timing=dict(frames30=600,twist_frame=325,outro_frame=540)
    (a/"work/PLAN.md").write_text("Ten synthetic shots, 60 frames each. Impact 325, outro 540.")
    (a/"work/phrases.json").write_text(json.dumps(timing))
    ids=command(a,py,"video_qa.py").strip()
    assert {0,325,540,599}<=set(map(int,ids.split(",")))
    command(a,"node","render.mjs","stills",ids)
    sheet=Image.new("RGB",(1800,1280))
    for i,f in enumerate(map(int,ids.split(","))):
        sheet.paste(Image.open(a/f"stills/f{f:04}.jpg").resize((180,320)),(180*(i%10),320*(i//10)))
    sheet.save(out/"production_plan.png")
    command(a,"node","render.mjs","frames","0-599")
    for i in range(3):
        command(a,*ff,"-v","error","-f","lavfi","-i",f"sine=f={400+i*130}:d=20",f"{i}.wav")
    command(a,py,"mix.py","0.wav","1.wav","2.wav")
    words=[dict(w=w,s=i/3,e=(i+1)/3) for i,w in enumerate(("During the Austro-Prussian American troops capture "*10).split())]
    raw=json.dumps(words)
    (a/"words.json").write_text(raw)
    for engine,ep in [("production_smoke_final",7),("classic",6)]:
        command(a,bash,"finish.sh",engine,"--episode",str(ep))
        assert (a/"words.json").read_text()==raw
        shutil.copyfile(a/"work/qa_sheet.json",rc/(engine+".json"))
    shutil.copyfile(a/"out/production_smoke_final.mp4",out/"production_smoke_final.mp4")
    q=setup("quality","v2","quality","cinematic")
    command(q,py,str(root/"kit/tests/smoke_v2.py"))
    command(legacy,py,str(root/"kit/tests/smoke.py"))


if __name__=="__main__":
    main()
