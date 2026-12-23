"""Validate the exported press and assemble a fresh copy of the synthetic sandbox."""
import hashlib
import json
from pathlib import Path
import shutil
import sys
import subprocess

import imageio_ffmpeg
from PIL import Image

repo = Path(__file__).resolve().parents[3]
base = repo/'benchmarks/visual-v2.5'
runs = base/'explainer/runs'
output = runs/sys.argv[1]
clip = output/'final'
original = runs/'e01/delivery'
film = output/'delivery'


def validate() -> None:
    """Check the full native sequence and independent seek sessions."""
    sys.path.insert(0,str(base/'explainer'))
    from check import seek
    m = json.loads((clip/'metrics.json').read_text())
    rows = m['rows']
    assert len(rows)==240 and m['fps']==60 and not m['errs'] and not m['warnings']
    assert len({r['hash'] for r in rows})==240
    assert m['env']['assets']['meshes']==102
    assert len(m['env']['assets']['clips'])==17
    assert len(m['env']['assets']['materials'])==6
    assert not any(sum(c.values()) for c in m['closed'])
    for i,r in enumerate(rows):
        path=clip/f'frames/f{i:04}.jpg'
        assert r['f']==i and abs(r['t']-i/60)<1e-8
        assert not r['layout']['issues'] and len(r['layout']['objects'])==5
        assert abs(r['x']-.7*(i/60-2))<1e-4
        assert hashlib.sha256(path.read_bytes()).hexdigest()==r['hash']
        with Image.open(path) as im:
            assert im.size==(1080,1920)
            im.verify()
    assert abs(rows[120]['stamp']-.80)<1e-4
    result=seek(output,'seekPress')
    assert not result['errors'] and result['comparisons']>=45
    (output/'seek.json').write_text(json.dumps(result,indent=2))


def assemble() -> None:
    """Insert frames [1020,1260) without rewriting the existing sandbox."""
    (film/'frames').mkdir(parents=True)
    (film/'work').mkdir()
    for i in range(1800):
        src=clip/f'frames/f{i-1020:04}.jpg' if 1020<=i<1260 else original/f'frames/f{i:04}.jpg'
        shutil.copyfile(src,film/f'frames/f{i:04}.jpg')
    for name in ['work/PLAN.md','work/phrases.json','words.json','mix_raw.wav']:
        shutil.copyfile(original/name,film/name)
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-n','-framerate','60','-i',
                    clip/'frames/f%04d.jpg','-c:v','libx264','-crf','16','-preset','veryfast',
                    '-pix_fmt','yuv420p','-movflags','+faststart',output/'press.mp4'],check=True)
    sheet=Image.new('RGB',(1080,960))
    for j,i in enumerate([0,60,100,120,126,150,190,239]):
        with Image.open(clip/f'frames/f{i:04}.jpg') as im:
            sheet.paste(im.resize((270,480)),(270*(j%4),480*(j//4)))
    sheet.save(output/'press.jpg',quality=95)
    subprocess.run([sys.executable,repo/'Stickman Skill/kit/tools/finish_video.py','impossible_press',
                    '--episode','7'],cwd=film,check=True)


if __name__=='__main__':
    validate()
    if 'check' not in sys.argv:
        assemble()
