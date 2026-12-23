"""Encode and verify independent explainer review files from the benchmark root."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

root = Path('explainer/runs') / sys.argv[1]
out = root / 'final'
def source(label: str) -> str:
    """Select the isolated vector renderer for final exports."""
    return label+'2' if label in ('B','C','D','library') else label

out.mkdir(exist_ok=True)
master = root / 'delivery/out/impossible_delivery.mp4'
ff = imageio_ffmpeg.get_ffmpeg_exe()
probe = next(Path('node_modules/@ffprobe-installer').rglob('ffprobe.exe'))
codec = '-c:v libx264 -threads 5 -crf 16 -preset veryfast -pix_fmt yuv420p -movflags +faststart'.split()


def run(*args: object) -> None:
    """Fail on the first decoder or encoder error."""
    subprocess.run([ff, '-nostdin', '-v', 'error', '-xerror', '-n', *map(str, args)], check=True)


def frames(label: str, start: int = 0) -> list:
    """Use native samples without interpolation."""
    return ['-framerate', 60, '-start_number', start, '-i', root / source(label) / 'frames/f%04d.jpg']


def encode() -> None:
    """Encode once per fresh run."""
    for label in ['A','B','C','D','library','delivery']:
        run(*frames(label), *codec, out / (label+'.mp4' if label!='delivery' else 'clean.mp4'))
        print(label,flush=True)
    run('-i',master,'-vf','scale=360:640:flags=lanczos','-c:a','copy',*codec,out/'mobile.mp4')
    header = Image.new('RGB',(1080,96),'#17243b')
    font = ImageFont.truetype('arialbd.ttf',34)
    draw = ImageDraw.Draw(header)
    for x,title in [(270,'V2.5    /    ORIGINAL'),(810,'V2.5    /    CUTAWAY')]:
        draw.text((x,48),title,'#ffbb4a',font,anchor='mm')
    header.save(out/'header.png')
    run('-loop',1,'-framerate',60,'-i',out/'header.png',*frames('../../../runs/r01/delivery',900),
        *frames('delivery',900),'-filter_complex',
        '[1:v]scale=540:960[a];[2:v]scale=540:960[b];[a][b]hstack[c];[0:v][c]vstack',
        '-frames:v',480,*codec,out/'comparison.mp4')
    for name,indices,cols in [('examples',[(s,i) for s in 'ABCD' for i in [33,125,213,316]],4),
                              ('scenes',[('library',60*i+(15 if i==1 else 35)) for i in range(12)],4)]:
        sheet=Image.new('RGB',(cols*324,len(indices)//cols*576))
        for j,(label,i) in enumerate(indices):
            with Image.open(root/source(label)/f'frames/f{i:04}.jpg') as im:
                sheet.paste(im.resize((324,576)),(324*(j%cols),576*(j//cols)))
        sheet.save(out/(name+'.jpg'),quality=95)


def check() -> None:
    """Validate timestamps and decode all streams including the delivery."""
    report={}
    for video in [master,*out.glob('*.mp4')]:
        data=json.loads(subprocess.check_output([probe,'-v','error','-select_streams','v:0','-show_entries',
            'stream=width,height,nb_frames,duration,avg_frame_rate:frame=best_effort_timestamp_time','-of','json',video]))
        stream=data['streams'][0]
        n={'A':480,'B':360,'C':360,'D':360,'comparison':480,'library':720}.get(video.stem,1800)
        assert len(data['frames'])==int(stream['nb_frames'])==n
        assert (stream['width'],stream['height'])=={'comparison':(1080,1056),'mobile':(360,640)}.get(video.stem,(1080,1920))
        assert stream['avg_frame_rate']=='60/1' and float(stream['duration'])==n/60
        assert all(abs(float(r['best_effort_timestamp_time'])-i/60)<1e-6 for i,r in enumerate(data['frames']))
        run('-i',video,'-f','null','-')
        report[video.name]=dict(stream=stream,sha256=hashlib.sha256(video.read_bytes()).hexdigest())
        print(video.name,n,flush=True)
    assert len(report)==9
    (out/'videos.json').write_text(json.dumps(report,indent=2))


if __name__=='__main__':
    if 'check' not in sys.argv:
        encode()
    check()
