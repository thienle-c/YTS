from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import sys
check=len(sys.argv)>1
frames=sorted(Path('work/checks' if check else 'stills').glob('*.jpg'))
w=162 if check else 360
h=w*16//9
cols=7
out=Image.new("RGB",(cols*(w+12)+12,((len(frames)+cols-1)//cols)*(h+45)+10),"#f9f5ea")
draw=ImageDraw.Draw(out)
font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',17)
for j,p in enumerate(frames):
 x=12+j%cols*(w+12);y=10+j//cols*(h+45)
 with Image.open(p) as im:
  assert im.size==(1080,1920)
  out.paste(im.resize((w,h),Image.Resampling.LANCZOS),(x,y))
 n=int(p.stem[1:])
 draw.text((x+5,y+h+8),f'{j+1:02}    /    {n/30:05.2f} s',font=font,fill='#553e30')
if not check:out.save('contact_sheet.jpg',quality=96,subsampling=0)
out.thumbnail((1400,1300))
out.save('work/check.jpg' if check else 'work/mini.jpg',quality=92)