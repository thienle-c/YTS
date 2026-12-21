from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
frames=sorted(Path('stills/final').glob('f*.jpg'))
qa=Image.new('RGB',(9*117,7*207))
for i,p in enumerate(frames):
    with Image.open(p) as im:
        assert im.size==(1080,1920)
        qa.paste(im.resize((115,204)),(i%9*117,i//9*207))
qa.save('work/check.jpg',quality=90)
def frame(n):
    return Image.open(f'stills/final/f{n:04d}.jpg')
frame(263).crop((60,270,1020,640)).save('work/flags.png')
tiles=[103,164,263,351,425,462,523,609,684,716,835,940,1033,1068,1129,1250]
labels='01 02 03 04 05 06 07 08 09A 09B 10 11 12A 12B 13 14'.split()
sheet=Image.new('RGB',(1778,3306),'#101b31')
draw=ImageDraw.Draw(sheet)
font=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',23)
for i,(num,label) in enumerate(zip(tiles,labels)):
    x,y=i%4*442+10,i//4*824+10
    sheet.paste(frame(num).resize((432,768),Image.Resampling.LANCZOS),(x,y))
    light='DAY' if num<550 else 'GOLDEN' if num<984 else 'TWIST'
    draw.text((x+6,y+791),label,font=font,fill='#ffcf46',anchor='lm')
    draw.text((x+90,y+791),f'{num/30:05.2f} s',font=font,fill='white',anchor='lm')
    draw.text((x+425,y+791),light,font=font,fill='#a3d9ff',anchor='rm')
sheet.save('contact_sheet.jpg',quality=95,subsampling=0)
sheet.resize((720,1339)).save('work/review.jpg',quality=93)
