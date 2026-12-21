"""Encode existing sequential sources. Audit all decoded frames including both panes."""
from pathlib import Path
import json, re, subprocess, time
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from imageio_ffmpeg import get_ffmpeg_exe

base=Path(__file__).resolve().parents[1]
import os
candidate="final"

rc=base/"versions/v2.9-integrated"/candidate
out=rc/"out"
old=base/"baseline/v1.1-rtx3060"
ff=[get_ffmpeg_exe(),"-nostdin","-hide_banner","-xerror","-nostats","-n"]


def src(root,first,fps):
    return ["-framerate",str(fps),"-start_number",str(first),"-i",str(root/"frames/f%04d.jpg")]


def audit(file,roots,first,fps,count):
    dual=len(roots)>1
    size="2160x2000" if dual else "1080x1920"
    vf="showinfo,blackdetect=d=0,freezedetect=n=0.0005:d=0.4,"
    if dual:
        vf+="crop=2160:1920:0:80,"
    vf+=f"scale={108*len(roots)}:192:flags=area,format=gray"
    tail=["-pix_fmt","gray","-f","rawvideo","-"]
    r=subprocess.run(ff+["-i",str(file),"-vf",vf,"-fps_mode","passthrough"]+tail,capture_output=True,check=True)
    log=r.stderr.decode(errors="replace")
    streams=[s for s in log.split("Stream mapping:")[0].splitlines() if "Stream #" in s]
    assert len(streams)==1 and all(k in streams[0] for k in ("h264","yuv420p",size,f"{fps} fps")),streams
    info=re.findall(r"Parsed_showinfo_\d+ @ [^]]+\]\s+n:\s*(\d+).*?pts_time:\s*(\S+).*?checksum:([0-9A-F]+)",log)
    assert len(info)==count and all(int(n)==i and abs(float(t)-i/fps)<.0001 for i,(n,t,_) in enumerate(info))
    assert float(re.search(r"Duration: 00:00:([0-9.]+)",log)[1])==count/fps
    with file.open("rb") as fp:
        head=fp.read(1<<20)
    assert 0<head.find(b'moov')<head.find(b'mdat')
    a=np.frombuffer(r.stdout,np.uint8).reshape(count,192,-1)
    panes=[]
    for i,root in enumerate(roots):
        buf=subprocess.check_output(ff+["-v","error"]+src(root,first,fps)+["-vf","scale=108:192:flags=area,format=gray","-frames:v",str(count)]+tail)
        x=np.frombuffer(buf,np.uint8).reshape(count,-1).astype(np.int16)
        y=a[:,:,108*i:108*(i+1)].reshape(count,-1)
        dist=np.abs(x-y).mean(1)
        near=[]
        for step in [-1,1]:
            other=np.abs(np.roll(x,step,axis=0)-y).mean(1)
            near.extend(j for j in range(count) if 0<=j-step<count and other[j]<dist[j])
        panes.append(dict(maxError=float(dist.max()),closerNeighbor=near))
    return dict(stream=streams[0],frames=count,first=first,seconds=count/fps,orderedPTS=True,faststart=True,
                duplicates=count-len(set(t[2] for t in info)),spans=[s for s in log.splitlines() if 'black_start' in s or 'freeze_start' in s],panes=panes)


def main():
    if not __debug__:
        raise RuntimeError("Assertions required")
    out.mkdir(exist_ok=True)
    a,b=rc/"locked",rc/"cinematic"
    q=rc/'quality'
    jobs=[('minute_twist_v2_final',[b],0,30,600),('minute_twist_quality_final',[q],0,30,600),
          ('minute_twist_locked_final',[a],0,30,600),('minute_twist_rc4_vs_final',[rc.parent/'rc4/cinematic',b],0,30,600),
          ('minute_twist_v1_vs_final',[old,a],0,30,600),('minute_twist_balanced_vs_quality_final',[b,q],0,30,600),
          ('minute_twist_final_slowmotion',[b],240,15,300),('prop_interaction_final',[b],480,30,60)]
    header=Image.new("RGB",(2160,80),"#20162b")
    for i,label in enumerate(["V1   /   REFERENCE","V2   /   LOCKED CAMERA"]):
        ImageDraw.Draw(header).text((540+i*1080,40),label,fill=["#ffdc98","#76edce"][i],anchor="mm",font=ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf",36))
    header.save(out/"header.png")
    qa={}
    for name,roots,first,fps,count in jobs:
        video=out/(name+".mp4")
        start=time.monotonic()
        cmd=ff+["-v","error"]
        for root in roots:
            cmd+=src(root,first,fps)
        conv="scale=in_range=full:out_range=limited,format=yuv420p"
        if len(roots)==2:
            header.paste('#20162b',(0,0,2160,80))
            for j,l in enumerate(name.split('twist_')[1].split('_vs_')):
                ImageDraw.Draw(header).text((540+j*1080,40),l.upper(),anchor='mm',font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',38))
            header.save(out/'header.png')
            cmd+=["-i",str(out/"header.png"),"-filter_complex",
                  f"[0:v]{conv}[before];[1:v]{conv}[after];[before][after]hstack,pad=2160:2000:0:80[body];[body][2:v]overlay=0:0:repeatlast=1[v]","-map","[v]"]
        else:
            cmd+=["-map","0:v:0","-vf",conv]
        if not video.exists():
            tmp=out/(name+".partial.mp4")
            subprocess.run(cmd+["-frames:v",str(count),"-an","-sn","-c:v","libx264","-preset","fast","-threads","8","-crf","17","-pix_fmt","yuv420p","-color_range","tv","-movflags","+faststart",str(tmp)],check=True)
            tmp.rename(video)
        elapsed=time.monotonic()-start
        result=audit(video,roots,first,fps,count)
        result["encodeSec"]=elapsed
        qa[name]=result
        (rc/"video_qa.json").write_text(json.dumps(qa,indent=2)+"\n")
        print(name,count,result["duplicates"],result["spans"],result["panes"],flush=True)


if __name__=="__main__":
    main()
