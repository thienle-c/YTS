"""Encode each source JPEG exactly once in sequence and audit decoded streams."""
import hashlib
import json
import re
import subprocess
from pathlib import Path
import numpy as np
from imageio_ffmpeg import get_ffmpeg_exe

FF = [get_ffmpeg_exe(), "-nostdin", "-hide_banner", "-nostats", "-xerror", "-n"]
from rtx_path import ROOT
MAIN = "minute_twist_baseline_v1_1_rtx3060"
CLIPS = {MAIN: (0,600,30), "slowmo_run": (240,60,15), "slowmo_reaction": (300,60,15),
         "slowmo_prop": (480,60,15), "slowmo_crowd": (360,60,15)}


def source(start, fps):
    return ["-framerate", str(fps), "-start_number", str(start), "-i", str(ROOT/"frames/f%04d.jpg")]


def audit(movie, first, count, fps):
    # Decode sequentially. Inspect the original decoded image before thumbnail scaling.
    filters = "showinfo,blackdetect=d=0,freezedetect=n=0.0005:d=0.4,scale=108:192:flags=area,format=gray"
    tail = ["-frames:v", str(count), "-pix_fmt", "gray", "-f", "rawvideo", "-"]
    res = subprocess.run(FF+["-i",str(movie),"-vf",filters,"-fps_mode","passthrough"]+tail[2:],
                         capture_output=True,check=True)
    log = res.stderr.decode(errors="replace")
    streams = [line.strip() for line in log.split("Stream mapping:")[0].splitlines() if "Stream #" in line]
    assert len(streams)==1 and all(k in streams[0] for k in ("h264","yuv420p","1080x1920",f"{fps} fps")), streams
    duration = re.search(r"Duration: 00:00:([0-9.]+)",log)
    assert duration and float(duration[1])==count/fps
    info = re.findall(r"Parsed_showinfo_\d+ @ [^]]+\]\s+n:\s*(\d+).*?pts_time:\s*(\S+).*?checksum:([0-9A-F]+)",log)
    assert len(info)==count and all(int(n)==i and abs(float(t)-i/fps)<.0001 for i,(n,t,_) in enumerate(info))
    checks = [v[2] for v in info]
    duplicate = [i for i,c in enumerate(checks) if c in checks[:i]]
    spans = [line for line in log.splitlines() if "black_start" in line or "freeze_start" in line]
    decoded = np.frombuffer(res.stdout,np.uint8).reshape(count,-1)
    raw = subprocess.check_output(FF+["-v","error"]+source(first,fps)+["-vf","scale=108:192:flags=area,format=gray"]+tail)
    ref = np.frombuffer(raw,np.uint8).reshape(count,-1)
    assert ref.shape==decoded.shape==(count,108*192)
    # Record potential order anomalies instead of assuming adjacent frames are distinct at low resolution.
    error = np.abs(ref.astype(np.int16)-decoded).mean(1)
    near = []
    for offset in [-1,1]:
        shifted = np.abs(np.roll(ref,offset,axis=0).astype(np.int16)-decoded).mean(1)
        near.extend(i for i in range(count) if 0<=i-offset<count and shifted[i]<error[i])
    with movie.open("rb") as file:
        head=file.read(1024*1024)
    assert 0<head.find(b'moov')<head.find(b'mdat')
    return dict(streams=streams,frames=len(info),fps=fps,seconds=float(duration[1]),first=first,
                last=first+count-1,faststart=True,ordered_pts=True,duplicates=duplicate,spans=spans,
                max_thumbnail_error=float(error.max()),closer_neighbor=near)


def main():
    data=json.loads((ROOT/"render.json").read_text())
    assert [x["f"] for x in data["rows"]]==list(range(600)) and not data["errors"]
    paths=sorted((ROOT/"frames").glob("*.jpg"))
    assert [x.name for x in paths]==[f"f{i:04}.jpg" for i in range(600)]
    digests=[hashlib.sha256(x.read_bytes()).hexdigest() for x in paths]
    print("Unique JPEG hashes",len(set(digests)),flush=True)
    qa={"source_duplicates":[i for i,h in enumerate(digests) if h in digests[:i]],"clips":{}}
    for name,(first,count,fps) in CLIPS.items():
        movie=ROOT/"out"/(name+".mp4")
        if not movie.exists():
            tmp=ROOT/"out"/(name+".partial.mp4")
            subprocess.run(FF+["-v","error"]+source(first,fps)+["-map","0:v:0","-frames:v",str(count),
                "-an","-sn","-c:v","libx264","-preset","slow","-threads","8","-crf","17",
                "-vf","scale=in_range=full:out_range=limited,format=yuv420p","-color_range","tv",
                "-pix_fmt","yuv420p","-movflags","+faststart",str(tmp)],check=True)
            tmp.rename(movie)
        qa["clips"][name]=audit(movie,first,count,fps)
        print(name,qa["clips"][name],flush=True)
    (ROOT/"video_qa.json").write_text(json.dumps(qa,indent=2)+"\n",encoding="utf8")
    if qa["source_duplicates"] or any(c[k] for c in qa["clips"].values() for k in ("duplicates","spans","closer_neighbor")):
        raise SystemExit("Review video_qa.json before sealing")


if __name__=="__main__":
    main()
