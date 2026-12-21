"""Extract 1x reviews from original frame ranges and inspect actual encoded samples."""
from v2_video import ff,src,rc,out
import subprocess,json
import cv2
from PIL import Image,ImageDraw


def main():
    if (rc/"manifest.json").exists():
        raise ValueError("sealed")
    jobs={f"{n}_v2":src(rc/"locked",i,30) for n,i in zip(["run","reaction","prop","dialogue"],[240,300,480,180])}
    jobs["action_library"]=["-framerate","30","-i",str(out/"actions/%03d.jpg")]
    for name,args in jobs.items():
        dest=out/(name+".mp4")
        count=48 if name=="action_library" else 60
        if not dest.exists():
            subprocess.run(ff+["-v","error"]+args+["-frames:v",str(count),"-an","-sn","-vf","scale=in_range=full:out_range=limited,format=yuv420p","-c:v","libx264","-crf","17","-color_range","tv","-movflags","+faststart",str(dest)],check=True)
    video={}
    for dest in sorted(out.glob("*.mp4")):
        reader=cv2.VideoCapture(str(dest))
        n=int(reader.get(cv2.CAP_PROP_FRAME_COUNT))
        fps=reader.get(cv2.CAP_PROP_FPS)
        assert fps==(15 if "slowmo" in dest.name else 30)
        assert n==(600 if "minute_twist" in dest.name else 48 if dest.stem=="action_library" else 60)
        index=0
        for_frame=[0,30,90,150,210,270,325,390,450,525,570,599] if n==600 else [0,7,14,21,25,27,30,32,36,41,44,n-1]
        width=324 if dest.stem in ("minute_twist_v1_vs_v2","action_library") else 162
        sheet=Image.new("RGB",(width*6,624),"#1a162a")
        while True:
            ok,frame=reader.read()
            if not ok:
                break
            if index in for_frame:
                j=for_frame.index(index)
                im=Image.fromarray(cv2.cvtColor(frame,cv2.COLOR_BGR2RGB))
                im.thumbnail((width,288))
                x,y=j%6*width,j//6*312
                sheet.paste(im,(x,y))
                ImageDraw.Draw(sheet).text((x,y+289),f'{index}    {fps:g} fps')
            index+=1
        reader.release()
        assert n==index
        video[dest.name]=[index,fps]
        sheet.save(out/("review_"+dest.stem+".jpg"),quality=95)
    (out/"decoded.json").write_text(json.dumps(video,indent=2)+"\n")
    print(video)


if __name__=="__main__":
    main()
