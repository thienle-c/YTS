"""Independent checks against exported pixels, streams and benchmark samples."""
import hashlib
import json
import sys
import subprocess
from pathlib import Path
import statistics as st
from itertools import combinations
from collections import defaultdict
import numpy as np
from PIL import Image
from imageio_ffmpeg import get_ffmpeg_exe

run=Path('runs')/sys.argv[1]
ff=get_ffmpeg_exe()
probe=next(Path('node_modules/@ffprobe-installer').rglob('ffprobe.exe'))


def read(label):
    return json.loads((run/label/'metrics.json').read_text())


def digest(path):
    with path.open('rb') as file:
        return hashlib.file_digest(file,'sha256').hexdigest()


def seek():
    grouped=defaultdict(list)
    for label in ('seekD','seekDfresh'):
        for j,r in enumerate(read(label)['rows']):
            grouped[r['f']].append((r,run/label/f'frames/f{j:04}.png'))
    report={}
    for f,items in grouped.items():
        assert len(items)==4
        arr=[np.asarray(Image.open(file).convert('RGBA')) for _,file in items]
        state=len({r['state'] for r,_ in items})==1
        same=len({digest(p) for _,p in items})==1
        hashes=[hashlib.sha256(a.tobytes()).hexdigest() for a in arr]
        delta=0
        pct=0
        for i,j in combinations(range(4),2):
            if hashes[i]==hashes[j]:continue
            d=np.abs(arr[i].astype(np.int16)-arr[j])
            delta=max(delta,int(d.max()))
            pct=max(pct,float((d.max(2)>0).mean())*100)
        report[f]=dict(state=state,exact=same and delta==0,visual=state and delta<=1 and pct<=.001,peak=delta,pct=pct,rgba=hashes[0])
    return report


def performance():
    data={}
    for key in ('vold','base','native','high'):
        rows=[read(key+str(j)) for j in range(1,4)]
        times=[r['seconds'] for r in rows]
        assert all('3060 Laptop' in r['env']['gpu'] and not r.get('errs',r.get('errors')) for r in rows)
        ms=[a['wall'] for r in rows for a in r['rows']]
        assert len(ms)==rows[0]['fps']*9
        data[key]=dict(seconds=times,median=st.median(times),p50=st.median(ms),
                       p95=float(np.percentile(ms,95)),effective=len(ms)/3/st.median(times),mean=st.mean(ms))
    data['overhead']=100*(data['base']['median']/data['vold']['median']-1)
    data['double']=data['native']['median']/data['base']['median']
    data['quality']=data['high']['median']/data['native']['median']
    return data


def foot(rows,first,last):
    windows=[]
    for side in [0,1]:
        footfalls=[]
        for r in rows[first:last]:
            pos=r['feet'][side]
            if abs(pos[1]-.103)<1e-6:
                footfalls.append(pos)
            elif footfalls:
                windows.append(footfalls)
                footfalls=[]
        if footfalls:windows.append(footfalls)
    drift=[np.linalg.norm(np.ptp(np.asarray(w),axis=0))/.636*100 for w in windows if len(w)>2]
    return [len(drift),max(drift)]


def technical():
    a=read('delivery')
    rows=a['rows']
    assert len(rows)==1800 and all(r['t']==i/60 for i,r in enumerate(rows))
    assert all(digest(run/f'delivery/frames/f{i:04}.jpg')==r['hash'] for i,r in enumerate(rows))
    gr=[g for r in rows for g in r['grip']]
    result=dict(seconds=a['seconds'],gpu=a['env']['gpu'],assets=a['env']['assets'],closed=a['closed'],
        repeated=[i for i in range(1,len(rows)) if rows[i-1]['hash']==rows[i]['hash']],
        timings={k:st.mean(r[k] for r in rows) for k in ['evalMs','rigMs','pms','main','post','exportMs','io','wall']},
        memory={k:max(s[k] for s in a['memory'])/2**20 for k in ['rss','Dedicated Usage','Shared Usage']},
        feet={name:foot(rows,start,end) for name,start,end in [('track',240,420),('dodge',420,540),('brake',540,660)]},
        grip=dict(samples=len(gr),max=np.max(gr,axis=0).tolist()),bench=performance(),seek=seek())
    assert len(result['assets']['models'])==18
    ref=json.loads((run/'assets.json').read_text())
    assert digest(run/'delivery.glb')==ref['sha256']
    for name,info in result['assets']['models'].items():
        bounds=ref['assets'][name]['bounds']
        assert info['socket'] and np.allclose(np.subtract(bounds[1],bounds[0]),info['size'],atol=.002),name
    if (run/'soak/metrics.json').exists():
        s=read('soak')
        assert len(s['rows'])==3600 and not s['errs']
        result['soak']=dict(closed=s['closed'],seconds=s['seconds'],warnings=s['warnings'],
            samples=[{k:item[k] for k in ['geometries','textures']} for item in s['rows'][599::600]],
            memory={k:[max(v[k] for v in block)/2**20 for block in np.array_split(s['memory'],6)] for k in result['memory']})
    (run/'technical.json').write_text(json.dumps(result,indent=2))
    print({k:v for k,v in result.items() if k not in ['seek','assets','gpu']})
    print('seek',len(result['seek']),{k:sum(v[k] for v in result['seek'].values()) for k in ['state','exact','visual']})


def videos():
    paths=sorted((run/'review').glob('*.mp4'))+sorted((run/'delivery/out').glob('*.mp4'))
    report=run/'videos.json'
    details=json.loads(report.read_text()) if report.exists() else {}
    for path in paths:
        assert '.partial' not in path.name
        if path.name in details and details[path.name]['sha256']==digest(path):
            continue
        meta=json.loads(subprocess.check_output([probe,'-v','error','-select_streams','v:0','-show_entries',
            'stream=width,height,nb_frames,duration,avg_frame_rate:frame=best_effort_timestamp_time','-of','json',path]))
        stream=meta['streams'][0]
        pts=[float(v['best_effort_timestamp_time']) for v in meta['frames']]
        n,d=map(int,stream['avg_frame_rate'].split('/'))
        assert len(pts)==int(stream['nb_frames']) and max(abs(t-i*d/n) for i,t in enumerate(pts))<.00001,path
        if path.stem in ('clean','delivery','classic'):
            assert len(pts)==1800 and n/d==60 and float(stream['duration'])==30
            assert (stream['width'],stream['height'])==(1080,1920)
        subprocess.run([ff,'-nostdin','-v','error','-xerror','-i',path,'-f','null','-'],check=True)
        details[path.name]=dict(stream=stream,sha256=digest(path))
        (run/'videos.json').write_text(json.dumps(details,indent=2))
        print(path.name,len(pts),flush=True)


if __name__=='__main__':
    if 'videos' in sys.argv:videos()
    else:technical()
