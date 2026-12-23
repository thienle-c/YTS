"""Audit final streams, caption events, picture continuity and decoded audio."""
import json
import re
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image

def wav(path):
    cmd=['ffmpeg','-v','error','-i',str(path),'-vn','-ac','1','-ar','16000','-f','f32le','-']
    return np.frombuffer(subprocess.check_output(cmd),np.float32)

def audit():
    p=Path.cwd()
    out=p/'out'
    movie=out/(p.name+'.mp4')
    meta=json.loads((out/'probe.json').read_text())
    v,a=meta['streams']
    assert (v['width'],v['height'],v['r_frame_rate'],v['codec_name'])==(1080,1920,'30/1','h264')
    assert (a['codec_name'],a['channels'],a['sample_rate'])==('aac',2,'48000')
    assert abs(float(a['duration'])-float(v['duration']))<1/30
    timing=json.loads(Path('work/phrases.json').read_text(encoding='utf8'))
    words=json.loads(Path('words.json').read_text(encoding='utf8'))
    assert int(v['nb_frames'])==timing['frames30']==round(words[-1]['e']*30)+30
    assert Path('script.txt').read_text(encoding='utf8').split()==[w['w'] for w in words]==' '.join(f['text'] for f in timing['phrases']).split()
    ass=Path('work/captions.ass').read_text(encoding='utf8')
    events=[line for line in ass.splitlines() if line.startswith('Dialogue:')]
    assert len(events)==len(words)
    for line,w in zip(events,words):
        assert r'\c&H0000D7FF&' in line and ('}'+w['w']+'{') in line
        fields=line.split(',')
        assert abs(float(fields[1].split(':')[-1])-w['s'])<.006
    assert all(l.split(',')[2]<=r.split(',')[1] for l,r in zip(events,events[1:]))
    log=Path('work/qa.log').read_text(encoding='utf8',errors='replace')
    assert not re.search('black_start|freeze_start|Error while decoding',log)
    loudness=float(re.findall(r'I:\s+([-\d.]+) LUFS',log)[-1])
    peak=float(re.findall(r'Peak:\s+([-\d.]+) dBFS',log)[-1])
    assert -14.6<=loudness<=-13.4 and peak<=-1.0
    x=wav(movie)
    y=wav('mix.wav')
    n=min(len(x),len(y))
    corr=float(np.corrcoef(x[:n],y[:n])[0,1])
    assert corr>.97
    # Compare saved review frames to their matching full-render frames before burn-in.
    errors=[]
    for path in sorted(Path('stills/review').glob('f*.jpg')):
        def pixels(file):
            with Image.open(file) as image:
                return np.asarray(image.resize((180,320)),dtype=float)
        errors.append(np.mean(abs(pixels(path)-pixels(Path('frames')/path.name))))
    report={'file':movie.name,'streams':meta,'voice_words':len(words),'captions':len(events),'loudness_LUFS':loudness,'peak_dBTP':peak,'audio_correlation_to_master':round(corr,5),'black_spans':0,'freeze_spans':0,'review_frames':len(errors),'max_review_MAE_255':round(float(max(errors)),3),'mix':Path('work/mix.log').read_text(encoding='utf-16' if Path('work/mix.log').read_bytes().startswith(b'\xff\xfe') else 'utf-8').splitlines()[0]}
    (out/'qa.json').write_text(json.dumps(report,indent=2))
    print(report)

if __name__=='__main__':
    audit()
