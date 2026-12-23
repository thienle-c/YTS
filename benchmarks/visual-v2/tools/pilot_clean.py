"""Build a synthetic 24s film in an isolated installation from a Git archive."""
import json, os, sys, subprocess, shutil, time, wave, zipfile
from pathlib import Path
import numpy as np
from PIL import Image
from imageio_ffmpeg import get_ffmpeg_exe

base=Path(__file__).resolve().parents[1]
dest=base/"versions/pilot"
root=dest/"runtime/clean"
out=dest/"out"
kit=root/"source/Stickman Skill/kit"
bash=Path(shutil.which("git")).parents[1]/"bin/bash.exe"
py=sys.executable
assert Path(sys.prefix).resolve()==(root/"env").resolve()
os.environ["YTS_PYTHON"]=Path(py).as_posix()
os.environ["PYTHONNOUSERSITE"]="1"
for key in ("NODE_PATH","PYTHONPATH","RESUME","CPU_WEBGL","WEB","HASH"):
    os.environ.pop(key,None)
ff=get_ffmpeg_exe()
assert Path(ff).is_relative_to(root)
timing={}
report=dict(timing=timing,source="d98a9aa",python=sys.version,ffmpeg=Path(ff).name)


def save():
    (dest/"pilot_qa.json").write_text(json.dumps(report,indent=2))


def run(directory,key,*args):
    start=time.perf_counter()
    p=subprocess.run(args,cwd=directory,text=True,errors="replace",capture_output=True)
    timing[key]=time.perf_counter()-start
    save()
    with (root/"build.log").open("a",encoding="utf8") as log:
        log.write(key+chr(10)+p.stdout+p.stderr)
    print(key,p.returncode,round(timing[key],2),flush=True)
    if p.returncode:raise RuntimeError((p.stdout+p.stderr)[-1000:])
    return p.stdout


def inputs(project):
    lines=["The library lost its rarest book","Mara raced across the city",
           "Who borrowed it last?","The ledger had the answer",
           "Everyone gathered at noon","The mayor demanded a name",
           "It was the mayor!","His fine? Read to everyone."]
    words=[]
    for j,line in enumerate(lines):
        items=line.split()
        for i,w in enumerate(items):
            s=j*3+.14+i*2.62/len(items)
            words.append(dict(w=w,s=s,e=s+2.56/len(items)))
    (project/"words.json").write_text(json.dumps(words))
    (project/"work/PLAN.md").write_text(chr(10).join(lines))
    (project/"work/phrases.json").write_text(json.dumps(dict(frames30=720,twist_frame=558,outro_frame=630)))
    sr=48000
    tracks=np.zeros((3,24*sr))
    for j,w in enumerate(words):
        for channel,frequency,length in [(0,[392,494,587,523,440,330,294][j%7],.21),(1,146.83,.41),(2,1175 if j%6==0 else 784,.045)]:
            a=int(w["s"]*sr);u=np.arange(int(sr*length))/sr
            tracks[channel,a:a+len(u)]+=.28*np.sin(2*np.pi*frequency*u)*np.sin(np.pi*u/length)**2
    for i,data in enumerate(tracks):
        with wave.open(str(project/f"{i}.wav"),"wb") as stream:
            stream.setparams((1,2,sr,0,"NONE","NONE"))
            stream.writeframes((data*32767).astype("<i2").tobytes())


def main():
    if (root/"source").exists() or (root/"dispatch").exists() or (out/"pilot_sandbox.mp4").exists():
        raise FileExistsError("Use a fresh checkout and empty pilot runtime")
    out.mkdir(exist_ok=True)
    if not kit.exists():
        run(base.parents[1],"archive","git","archive","-o",str(root/"source.zip"),report["source"],"--","Stickman Skill/kit","pipeline","engine")
        with zipfile.ZipFile(root/"source.zip") as z:z.extractall(root/"source")
    project=root/"dispatch"
    if not project.exists():run(root,"setup",bash,"source/Stickman Skill/kit/tools/setup.sh","dispatch","v2","balanced","cinematic","dispatch")
    node=Path(run(project,"resolution","node","-p","(()=>{try{return require.resolve('playwright')}catch{return require.resolve('playwright-core')}})()").strip())
    assert node.is_relative_to(root/"node_modules")
    run(root,"pip_check",py,"-I","-m","pip","check")
    inputs(project)
    ids=run(project,"markers",py,"video_qa.py").strip()
    assert {0,558,630,719}<=set(map(int,ids.split(",")))
    run(project,"preview","node","render.mjs","stills",ids)
    im=Image.new("RGB",(1800,1280))
    for i,n in enumerate(map(int,ids.split(","))):
        im.paste(Image.open(project/f"stills/f{n:04}.jpg").resize((180,320)),(180*(i%10),320*(i//10)))
    im.save(out/"pilot_contact_sheet.webp",quality=95)
    if len(list((project/"frames").glob("*.jpg")))!=720:
        result=run(project,"render","node","render.mjs","frames","0-719")
        report["renderer"]=next(s for s in result.splitlines() if "renderer=" in s)
        assert "RTX 3060 Laptop GPU" in report["renderer"] and "Direct3D11" in report["renderer"]
    run(project,"mix",py,"mix.py","0.wav","1.wav","2.wav")
    raw=(project/"words.json").read_bytes()
    run(project,"clean_encode",ff,"-v","error","-y","-framerate","30","-i","frames/f%04d.jpg","-an","-vf",
        "scale=in_range=full:out_range=limited,format=yuv420p","-c:v","libx264","-crf","17","-preset","fast","out/clean.mp4")
    shutil.copyfile(project/"out/clean.mp4",out/"pilot_sandbox.mp4")
    for name,ep in [("pilot_sandbox_with_captions",7),("classic",6)]:
        run(project,name,bash,"finish.sh",name,"--episode",str(ep))
        assert (project/"words.json").read_bytes()==raw
        report[name]=json.loads((project/"work/qa_sheet.json").read_text())
        assert {0,558,630,719}<=set(report[name]["frames"])
        save()
    shutil.copyfile(project/"out/pilot_sandbox_with_captions.mp4",out/"pilot_sandbox_with_captions.mp4")
    run(project,"caption_only",py,"-c","import json,os,pycaps_frames as p; p.render(json.load(open('words.json')),720,open(os.devnull,'wb'))")
    run(project,"qa_only",py,"-c","import json,finish_video as m; from pathlib import Path; m.verify([m.ffmpeg_path(),'-nostdin','-nostats','-hide_banner','-xerror','-y'],Path('out/pilot_sandbox_with_captions.mp4'),720,json.load(open('work/phrases.json')))")
    for name,mode in [("quality",["v2","quality"]),("legacy",[])]:
        run(root,name+"_setup",bash,"source/Stickman Skill/kit/tools/setup.sh",name,*mode)
        if name=="legacy":run(root/name,"v1_frame","node","render.mjs","check","0")
        run(root/name,name+"_smoke",py,str(kit/"tests"/("smoke.py" if name=="legacy" else "smoke_v2.py")))
    report["completed"]=True
    save()


if __name__=="__main__":
    main()
