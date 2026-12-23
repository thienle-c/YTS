"""Original offline score and word timing. Only synthetic test projects."""
from pathlib import Path
import json
import os
import sys
import subprocess
import time
import wave
import shutil
import numpy as np
from imageio_ffmpeg import get_ffmpeg_exe

kit=Path('../../Stickman Skill/kit/tools').resolve()
sys.path.insert(0,str(kit))
from video_qa import samples
from finish_video import master

lines=[
 (0,'One last delivery.'),(2,'Before the bell!'),(4,'Mara ran.'),(7,'Mind the cart!'),
 (9,'Last stop.'),(11,'One tiny letter.'),(13,'One enormous machine.'),
 (15,'Through the rollers.'),(17,'Past the gears.'),(19,'One sharp turn.'),
 (21,'A final swing.'),(23,'Delivered!'),(25,'To the man'),(26.5,'right beside her.'),(28,'Just in time.')]



def inputs(folder,seconds):
    (folder/'work').mkdir(exist_ok=True)
    (folder/'out').mkdir(exist_ok=True)
    words=[]
    for j,(s,line) in enumerate(lines):
        if s>=seconds:break
        stop=min(lines[j+1][0] if j<len(lines)-1 else seconds,seconds)
        for i,w in enumerate(line.split()):
            d=(stop-s-.29)/len(line.split())
            words.append(dict(w=w,s=s+.055+i*d,e=s+.055+(i+.92)*d))
    meta=dict(schema_version=2,fps=60,timebase='1/60',duration_seconds=seconds,
              frame_count=seconds*60,frames30=seconds*30,twist_frame=1500 if seconds==30 else 39,
              outro_frame=1680 if seconds==30 else 99)
    (folder/'work/phrases.json').write_text(json.dumps(meta,indent=2))
    (folder/'words.json').write_text(json.dumps(words,indent=2))
    assert not samples(seconds*60,meta)['estimated']
    sr=48000
    audio=np.zeros(sr*seconds)
    rng=np.random.default_rng(231)
    def note(s,hz,d,gain,kind='bell'):
        n=int(s*sr)
        if n>=len(audio):return
        x=np.arange(min(len(audio)-n,round(d*sr)))/sr
        phase=2*np.pi*hz*x
        env=np.minimum(1,x*400)*np.exp(-x*4.8/d)
        y=np.sin(phase)+.37*np.sin(2.007*phase)+.2*np.sin(3.01*phase)
        if kind=='tap': y=.53*rng.standard_normal(len(x))+.65*np.sin(phase)
        if kind=='slide': y=np.sin(phase*(1-.56*x/d))
        audio[n:n+len(x)]+=y*env*gain
    for j in range(seconds*4):
        s=j/4
        root=[146.83,174.61,196,220,146.83,164.81,130.81,110][j//8%8]
        if s<24 or s>=26:
            note(s,root*[1,3,2,4,1,2,2.5,3][j%8],.32,.113 if j%2==0 else .057)
            if not j%2:note(s,root/2,.47,.12)
        if 2<s<10 or 15<s<23:note(s,115 if s<10 else 770,.102,.088,'tap')
    for j in range(4):note(j*.5,1350+j%2*510,.11,.21,'tap')
    for s in [7.6,9.1,13.74,19.8,22.1]:note(s,676,.47,.17,'slide')
    for s in [9.65,14.55,19.85,22.88,25.78]:note(s,94,.27,.225,'tap')
    for f in [440,554.37,659.26]:note(26.18,f,2.8,.082)
    for j,hz in enumerate([392,493.88,587.33,783.99]):note(28+j*.28,hz,1.14,.18)
    with wave.open(str(folder/'mix_raw.wav'),'wb') as stream:
        stream.setparams((1,2,sr,0,'NONE',''))
        stream.writeframes((audio*28500/max(abs(audio))).astype('<i2').tobytes())


if __name__=='__main__':
    run=Path('runs')/sys.argv[1]
    folder=run/(sys.argv[2] if len(sys.argv)>2 else 'delivery')
    ff=[get_ffmpeg_exe(),'-nostdin','-hide_banner','-nostats','-xerror','-n']
    inputs(folder,30)
    shutil.copyfile('PLAN.md',folder/'work/PLAN.md')
    start=time.perf_counter()
    for title,ep,src in [('delivery',7,folder),('classic',6,folder)]:
        subprocess.run([sys.executable,kit/'finish_video.py',title,'--episode',str(ep)],cwd=src,check=True)
        (src/'work'/f'{title}.json').write_bytes((src/'work/qa_sheet.json').read_bytes())
    print('finish both',time.perf_counter()-start)
