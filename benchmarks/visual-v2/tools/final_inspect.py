"""Decode requested frames directly from delivered videos for the review."""
from final_video import ff,out,rc
import subprocess
from PIL import Image,ImageDraw


def review(movie,ids,name,columns,width=360,crop=None):
    cmd=ff+["-v","error","-i",str(out/movie),"-vf","select="+"+".join(f"eq(n\\,{f})" for f in ids),
            "-fps_mode","passthrough","-pix_fmt","rgb24","-f","rawvideo","-"]
    raw=subprocess.check_output(cmd)
    n=1080*1920*3
    assert len(raw)==n*len(ids)
    h=width*16//9 if not crop else crop[3]-crop[1]
    sheet=Image.new("RGB",(columns*width,((len(ids)+columns-1)//columns)*(h+24)),"#1c1831")
    draw=ImageDraw.Draw(sheet)
    for i,f in enumerate(ids):
        im=Image.frombytes("RGB",(1080,1920),raw[i*n:(i+1)*n])
        x,y=i%columns*width,i//columns*(h+24)
        sheet.paste(im.crop(crop) if crop else im.resize((width,h)),(x,y))
        draw.text((x+6,y+h+4),f"F{f:03}",fill="#ffc767")
    sheet.save(out/(name+".png"))


if __name__=="__main__":
    movie="minute_twist_v2_final.mp4"
    ids=[0,30,90,150,210,240,255,270,285,299,322,325,327,332,360,390,419,450,570,599]
    for i in [0,1]:
        review(movie,ids[i*10:i*10+10],"mobile"+str(i),5)
    review(movie,[0,30,90,150],"hair",2,480,(300,136,780,476))
    review(movie,[210,270,325,332,390,450,510,525,539],"detail",3,420,(210,710,630,1110))
    if (out/"prop_interaction_final.mp4").exists():
        review("prop_interaction_final.mp4",list(range(60)),"contact_detail",10,270,(298,825,568,1110))
    if (out/"production_smoke_final.mp4").exists():
        review("production_smoke_final.mp4",[30,150,210,270,325,390,450,510,525,570],"captions",5)
