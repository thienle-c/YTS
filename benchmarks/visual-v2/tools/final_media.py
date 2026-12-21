"""Encode ancillary clips and verify every video using ffprobe and a full decode."""
from final_video import ff,rc,out
import subprocess, json, shutil
from fractions import Fraction


def main():
    probe=shutil.which("ffprobe") or str(next((rc.parent/"rc4/runtime/probe").rglob("ffprobe.exe")))
    for name,source,start,n,fps in [
        ("character_turnaround_final","turn/%03d.jpg",0,360,30),
        ("action_library_final","actions/%03d.jpg",0,90,30),
        ("foot_contact_debug","stride/%03d.jpg",0,90,30),
        ("prop_interaction_debug_final","overlay_%03d.jpg",480,60,30),
        ("prop_interaction_slow","../cinematic/frames/f%04d.jpg",480,60,7.5),
        ("carry_release","release/%03d.jpg",0,135,30)]:
        path=out/(name+".mp4")
        if not path.exists():
            subprocess.run(ff+["-v","error","-framerate",str(fps),"-start_number",str(start),"-i",str(out/source),
                "-frames:v",str(n),"-vf","scale=in_range=full:out_range=limited,format=yuv420p","-c:v","libx264",
                "-preset","fast","-crf","17","-movflags","+faststart",str(path)],check=True)
    videos={}
    for movie in sorted(out.glob("*.mp4")):
        stats=json.loads(subprocess.check_output([probe,"-v","error","-show_entries",
            "stream=codec_name,width,height,r_frame_rate,nb_frames,duration,pix_fmt","-of","json",str(movie)]))["streams"]
        v=stats[0]
        n=movie.stem
        expected={"action_library_final":90,"foot_contact_debug":90,"character_turnaround_final":360,
             "prop_interaction_debug_final":60,"prop_interaction_slow":60,"prop_interaction_final":60,
             "carry_release":135,"minute_twist_final_slowmotion":300}.get(n,600)
        fps=7.5 if n=="prop_interaction_slow" else 15 if n.endswith("slowmotion") else 30
        assert int(v["nb_frames"])==expected and float(Fraction(v["r_frame_rate"]))==fps
        assert abs(float(v["duration"])-expected/fps)<.001 and v["codec_name"]=="h264" and v["pix_fmt"]=="yuv420p"
        if n.startswith("minute_twist") or n=="prop_interaction_final":
            assert json.loads((rc/"video_qa.json").read_text())[n]["frames"]==expected
        else:
            subprocess.run(ff+["-v","error","-i",str(movie),"-f","null","-"],check=True)
        videos[n]=stats
        print(n,expected,flush=True)
    assert len(videos)==15
    (rc/"probe.json").write_text(json.dumps(videos,indent=2))


if __name__=="__main__":
    main()
