"""Encode native test sequences and labelled A/B reels from unmodified frames."""
from pathlib import Path
import subprocess
import json
import sys
from PIL import Image,ImageDraw,ImageFont
from imageio_ffmpeg import get_ffmpeg_exe

root=Path('runs')/sys.argv[1]
out=root/'review'
out.mkdir(exist_ok=True)
ff=[get_ffmpeg_exe(),'-hide_banner','-nostdin','-loglevel','error','-xerror','-n']
enc=['-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-threads','6','-movflags','+faststart']
actions='idle breathe walk run sprint brake turn look point reach grab lift carry put-down throw catch push pull jump land fall recover dodge duck laugh cry panic shock think argue celebrate wave nod inspect climb stumble release'.split()
lights='B day golden overcast night interior machine twist mono'.split()


def source(label,start=0,rate=None):
    meta=json.loads((root/label/'metrics.json').read_text())
    return ['-framerate',str(rate or meta['fps']),'-start_number',str(start),'-i',str(root/label/'frames/f%04d.jpg')]


def movie(label,name=None,start=0,n=None,scale=None,rate=None):
    file=out/((name or label)+'.mp4')
    if file.exists():return
    args=source(label,start,rate)
    if n:args+=['-frames:v',str(n)]
    if scale:args+=['-vf',scale]
    subprocess.run(ff+args+enc+[str(file)],check=True)
    print(file,flush=True)


def sheet(label,name,frames,cols,w=216,labels=None):
    h=w*16//9
    im=Image.new('RGB',(cols*w,((len(frames)+cols-1)//cols)*(h+34)),'#141628')
    pen=ImageDraw.Draw(im)
    for i,f in enumerate(frames):
        xy=(i%cols*w,i//cols*(h+34))
        with Image.open(root/label/f'frames/f{f:04}.jpg') as src:
            im.paste(src.resize((w,h),Image.Resampling.LANCZOS),xy)
        pen.text((xy[0]+9,xy[1]+h+5),labels[i] if labels else f'F{f:04}',font=ImageFont.truetype('arialbd.ttf',17),fill='#ffcf6c')
    im.save(out/(name+'.webp'),quality=97)


def compare(a,b,name,la,lb):
    target=out/(name+'.mp4')
    if target.exists():return
    bg=Image.new('RGB',(1080,96),'#141628')
    for j,text in enumerate((la,lb)):
        ImageDraw.Draw(bg).text((j*540+270,48),text,font=ImageFont.truetype('arialbd.ttf',28),fill='#ffd78d',anchor='mm')
    bar=root/(name+'.png')
    bg.save(bar)
    graph='[0:v]scale=540:960,fps=60[a];[1:v]scale=540:960,fps=60[b];[a][b]hstack=shortest=1[ab];[2:v]fps=60[cap];[cap][ab]vstack=shortest=1'
    subprocess.run(ff+source(a)+source(b)+['-loop','1','-i',str(bar),'-filter_complex',graph,'-t','2']+enc+[str(target)],check=True)


def debug():
    dest=out/'debug.mp4'
    if dest.exists():return
    meta=json.loads((root/'delivery/metrics.json').read_text())
    with subprocess.Popen(ff+['-f','rawvideo','-s','540x960','-pix_fmt','rgb24','-r','60','-i','-']+enc+[str(dest)],stdin=subprocess.PIPE) as proc:
        for row in meta['rows'][660:780]:
            im=Image.open(root/'delivery'/f"frames/f{row['f']:04}.jpg").resize((540,960))
            d=ImageDraw.Draw(im)
            d.rectangle((51,594,489,749),outline='#7fffc8',width=2)
            d.text((20,28),f"F{row['f']}   |   {row['t']:.3f}s   |   grip {max(g[1] for g in row['grip']):.3f}px",font=ImageFont.truetype('arialbd.ttf',22),fill='white',stroke_width=2,stroke_fill='black')
            proc.stdin.write(im.tobytes())
        proc.stdin.close()
        assert proc.wait()==0


if 'film' in sys.argv:
    movie('slice','vertical_slice')
    movie('delivery','clean')
    movie('delivery','macro_cutaway',900,480)
    movie('delivery','camera_reel',120,780,'scale=540:960')
    movie('delivery','slow_025',420,120,'scale=540:960',15)
    sheet('delivery','contact',sorted(set(range(0,1800,50))|{1500,1680,1799,468,796,1188}),8)
    sheet('delivery','environments',[40,207,593,717,956,1205,1359,1660],4,324)
    debug()
if 'reels' in sys.argv:
    for label in ['turn','actionsB','face','physics','lift','handoffB','sequenceB','camera','stress','directorLab','lightingLock']:
        movie(label)
    movie('turn','turn_slow',rate=15,scale='scale=540:960')
    sheet('turn','turnaround',list(range(0,480,30)),4,270)
    sheet('actionsB','action_library',[i*30+16 for i in range(36)],6,180,actions[:36])
    sheet('lightingLock','lighting',[24*i for i in range(9)],3,270,lights)
    sheet('face','expression',[60*i+32 for i in range(8)],4,216)
    for pair in [('vold1','native1','pilot_vs_layered','V2 PILOT / BILLBOARD','V2.5 / LAYERED'),
                 ('base1','native1','cadence','30 FPS','60 FPS'),
                 ('native1','blur90','shutter90','OFF','90 DEG'),
                 ('native1','blur180','shutter180','OFF','180 DEG'),
                 ('locked','native1','director','LOCKED TRACK','CINEMATIC'),
                 ('simple','native1','prop','PROCEDURAL','BLENDER GLB'),
                 ('native1','high1','quality','BALANCED','QUALITY')]:
        compare(*pair)
if 'mobile' in sys.argv:
    subprocess.run(ff+['-i',str(root/'delivery/out/delivery.mp4'),'-vf','scale=405:720,pad=406:720']+enc+['-c:a','copy',str(out/'mobile.mp4')],check=True)

if 'legacy' in sys.argv:
    movie('dispatch60')
    movie('reference60')
