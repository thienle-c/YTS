"""Build review media from the pilot only. Run after pilot_temporal.py."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
from PIL import Image, ImageDraw, ImageFont, ImageOps
from final_video import ff

root = Path(__file__).resolve().parents[1]/"versions/pilot"
t, out = root/"runtime", root/"out"
probe = shutil.which("ffprobe") or next((root.parent/"v2.9-integrated/rc4/runtime/probe").rglob("ffprobe.exe"))


def sheet(name, cols, size, panels):
    w,h=size
    image=Image.new("RGB",(w*cols,(h+60)*(len(panels)//cols)),"#18162a")
    draw=ImageDraw.Draw(image)
    for j,(caption,source,box) in enumerate(panels):
        x,y=(j%cols)*w,(j//cols)*(h+60)
        with Image.open(source) as im:
            tile=ImageOps.fit(im.crop(box) if box else im,size)
            image.paste(tile,(x,y))
        draw.text((x+14,y+h+13),caption,font=ImageFont.truetype("arialbd.ttf",25),fill="#ffdf92")
    image.save(out/(name+".webp"),quality=95)


def video(name,pattern):
    subprocess.run([*ff,"-v","error","-framerate","30","-i",str(t/"transitions"/pattern),
                    "-c:v","libx264","-crf","16","-pix_fmt","yuv420p",str(out/name)],check=True)


def verify():
    reports={}
    for name,count in [("pilot_sandbox",720),("pilot_sandbox_with_captions",720),
                       ("transition_test",168),("action_library_pilot",60),("shot07_difference",60)]:
        file=out/(name+".mp4")
        meta=json.loads(subprocess.check_output([probe,"-v","error","-show_entries",
            "stream=codec_type,codec_name,width,height,nb_frames,duration,avg_frame_rate","-of","json",file]))
        v=next(v for v in meta["streams"] if v["codec_type"]=="video")
        assert int(v["nb_frames"])==count and v["avg_frame_rate"]=="30/1"
        if count==720:
            assert (v["width"],v["height"])==(1080,1920)
        subprocess.run([*ff,"-v","error","-i",str(file),"-f","null","-"],check=True)
        reports[name]=dict(streams=meta["streams"],sha256=hashlib.sha256(file.read_bytes()).hexdigest())
    (root/"media.json").write_text(json.dumps(reports,indent=2))


if __name__=="__main__":
    def jpg(n):
        return t/f"clean/dispatch/frames/f{n:04}.jpg"
    sheet("pilot_environment_sheet",3,(450,800),[(label,jpg(n),None) for n,label in
        [(125,"01   Market Street"),(219,"02   City Archive"),(402,"03   Civic Square")]])
    sheet("pilot_character_sheet",3,(450,630),[
        ("Mara   /   Courier",jpg(43),(0,130,1080,1642)),
        ("Archivist",jpg(241),(528,455,1068,1211)),
        ("Mayor",jpg(569),(0,130,1080,1642))])
    sheet("props",5,(300,388),[(who+" / "+obj,t/f"{i}-{j}.png",(38,512,770,1459))
        for i,who in enumerate(["Hero","Guard","Villager"])
        for j,obj in enumerate(["Small","Large","Book","Bag","Handles"])])
    video("transition_test.mp4","%d.jpg")
    video("action_library_pilot.mp4","a%d.jpg")
    subprocess.run([*ff,"-v","error",*[arg for q in ("Balanced","Quality")
        for arg in ("-framerate","30","-start_number","360","-i",str(t/"delta"/(q+"%d.png")))],
        "-filter_complex","vstack","-c:v","libx264","-crf","10","-pix_fmt","yuv420p",
        str(out/"shot07_difference.mp4")],check=True)
    verify()
