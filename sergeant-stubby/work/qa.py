from pathlib import Path
from PIL import Image,ImageDraw
import sys
frames=sorted(Path("stills",sys.argv[1]).glob('f*.jpg'))
qa=Image.new("RGB",(1140,222*((len(frames)+9)//10)))
d=ImageDraw.Draw(qa)
for i,p in enumerate(frames):
    im=Image.open(p)
    assert im.size==(1080,1920)
    x=i%10*114;y=i//10*222
    qa.paste(im.resize((112,199)),(x,y))
    d.text((x,y+200),p.stem,fill="white")
qa.save("work/grid.jpg",quality=92)