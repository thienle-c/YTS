from PIL import Image, ImageDraw, ImageFont,ImageChops
from pathlib import Path
import json
def frame(n):
    return Image.open(f'stills/approved-look/f{n:04d}.jpg')
tiles=[106,164,311,427,510,629,775,909,992,1023,1099,1220,1334,1404,1448,1568]
labels='01 02 03 04 05 06 07 08 09A 09B 10 11 12 13 14 15'.split()
for path in Path('stills/approved-look').glob('*.jpg'):
    with Image.open(path) as im:
        assert im.size==(1080,1920)
        if 1361<=int(path.stem[1:])<1465:
            r,g,b=im.split()
            assert ImageChops.difference(r,b).getextrema()[1]<4
        im.load()
w=json.load(open('words.json'))
assert [x['w'] for x in w]==Path('script.txt').read_text().split()
assert all(x['s']<=x['e']<=y['s'] for x,y in zip(w,w[1:]))
assert not list(Path('.').rglob('*.mp4'))
sheet=Image.new('RGB',(1778,3306),'#101b31')
draw=ImageDraw.Draw(sheet)
font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',23)
for i,(num,label) in enumerate(zip(tiles,labels)):
    x,y=i%4*442+10,i//4*824+10
    sheet.paste(frame(num).resize((432,768),Image.Resampling.LANCZOS),(x,y))
    light='DAY' if num<575 else 'GOLDEN' if num<1270 else 'MONO' if 1361<=num<1465 else 'TWIST'
    draw.text((x+6,y+791),label,font=font,fill='#ffcf46',anchor='lm')
    draw.text((x+90,y+791),f'{num/30:05.2f} s',font=font,fill='white',anchor='lm')
    draw.text((x+425,y+791),light,font=font,fill='#a3d9ff',anchor='rm')
sheet.save('contact_sheet.jpg',quality=95,subsampling=0)
sheet.resize((720,1339)).save('work/review.jpg',quality=93)

for n,box,name in [(629,(55,650,1025,1210),'helmet'),(1404,(0,450,1080,1300),'coat'),(1220,(0,540,1080,1360),'silhouette')]:
    frame(n).crop(box).save('work/'+name+'.jpg',quality=97,subsampling=0)
