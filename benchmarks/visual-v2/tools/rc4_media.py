"""Compile library clips and independently verify streams with FFprobe and FFmpeg."""
from rc4_video import rc,out,ff
import json,subprocess,shutil
from fractions import Fraction

probe=shutil.which("ffprobe") or str(next((rc/"runtime/probe").rglob("ffprobe.exe")))
def encode(name,source,count,start=0,fps=30,crop=None):
    target=out/(name+".mp4")
    if target.exists():
        return
    vf=(crop+"," if crop else "")+"scale=in_range=full:out_range=limited,format=yuv420p"
    subprocess.run(ff+["-v","error","-framerate",str(fps),"-start_number",str(start),"-i",str(out/source),"-frames:v",str(count),"-an","-vf",vf,"-c:v","libx264","-crf","17","-movflags","+faststart",str(target)],check=True)

def main():
    encode("action_library_rc4","actions/%03d.jpg",90)
    encode("character_turnaround_rc4","turn/%03d.jpg",180)
    encode("prop_interaction_debug_rc4","overlay_%03d.jpg",60,480)
    for i,name in [(2,"run"),(6,"jump"),(7,"land"),(12,"pickup"),(20,"surprise"),(22,"fall"),(23,"recover")]:
        for speed in [1,4]:
            encode(name+("_quarter" if speed==4 else "_normal"),"actions/%03d.jpg",90,0,30/speed,
                   f"crop=300:400:{300*(i%6)}:{400*(i//6)}")
    report={}
    assert not list(out.glob("*.partial.mp4")), "Wait for encodes to finish"
    for movie in out.glob("*.mp4"):
        record=json.loads(subprocess.check_output([probe,"-v","error","-show_entries","stream=codec_name,width,height,r_frame_rate,nb_frames,duration,pix_fmt","-of","json",str(movie)]))["streams"]
        assert len(record)==1
        v=record[0]
        assert v["codec_name"]=="h264" and v["pix_fmt"]=="yuv420p",v
        n=movie.stem
        fps=7.5 if "quarter" in n else 15 if "slowmotion" in n else 30
        count=300 if "slowmotion" in n else 600 if n.startswith("minute") else 180 if "turnaround" in n else 60 if "debug" in n else 90
        assert int(v['nb_frames'])==count and float(Fraction(v["r_frame_rate"]))==fps and abs(float(v["duration"])-count/fps)<.001,v
        if not n.startswith("minute"):
            subprocess.run(ff+["-v","error","-i",str(movie),"-f","null","-"],check=True)
        report[n]=v
    assert len(report)==24
    (rc/"probe.json").write_text(json.dumps(report,indent=2))
    print(len(report))

if __name__=="__main__":
    main()
