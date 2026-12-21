from PIL import Image, ImageDraw, ImageFont,ImageChops
from pathlib import Path
import json
def frame(n):
    return Image.open(f'stills/final/f{n:04d}.jpg')
tiles=[77,195,321,396,475,546,614,649,711,775,862,921,937,977,1086,1251]
labels='01 02 03 04 05 06 07 08A 08B 09 10 11A 11B 12 13 14'.split()
for path in Path('stills/final').glob('*.jpg'):
    with Image.open(path) as im:
        assert im.size==(1080,1920)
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
    light='DAY' if num<631 else 'GOLDEN' if num<829 else 'TWIST'
    draw.text((x+6,y+791),label,font=font,fill='#ffcf46',anchor='lm')
    draw.text((x+90,y+791),f'{num/30:05.2f} s',font=font,fill='white',anchor='lm')
    draw.text((x+425,y+791),light,font=font,fill='#a3d9ff',anchor='rm')
sheet.save('contact_sheet.jpg',quality=95,subsampling=0)
sheet.resize((720,1339)).save('work/review.jpg',quality=93)
