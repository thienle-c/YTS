"""Join per-frame render data to timestamped process and GPU counters."""
from pathlib import Path
import csv
import hashlib
import json
import math
import statistics as st
import numpy as np
from PIL import Image

from rtx_path import ROOT as D


def load(file):
    return json.loads((D/(file+'.json')).read_text())


def write(file,data):
    (D/(file+'.json')).write_text(json.dumps(data,indent=2,allow_nan=False)+'\n',encoding='utf8')


def summary(rows,elapsed,samples):
    times=sorted(r['wall'] for r in rows)
    n=len(rows)
    keys=['calls','triangles','active','characters','redraws','textures','geometries','readEncode','diskMs','submit','ms']
    return dict(wallMs=elapsed,fps=n*1000/elapsed,mean=st.mean(times),median=st.median(times),
        p95=times[math.ceil(n*.95)-1],p99=times[math.ceil(n*.99)-1],min=times[0],max=times[-1],
        fastest=min(rows,key=lambda r:r['wall'])['f'],slowest=max(rows,key=lambda r:r['wall'])['f'],
        means={k:st.mean(r[k] for r in rows) for k in keys},
        peaks={k:max(s[k] for s in samples) for k in ('rssMiB','dedicatedMiB','sharedMiB','gpuPct','cpuPct','procPct')},
        glErrors=sum(r['glError']!=0 for r in rows),shaderWarnings=sum(r['shaderWarnings'] for r in rows),
        redraws=sum(r['redraws'] for r in rows),hits=sum(r['active']-r['redraws'] for r in rows))


def metrics():
    data=load('render')
    env=load('environment')
    rows=data['rows']
    assert [r['f'] for r in rows]==list(range(600)) and len(env['warmup'])==30
    samples=[]
    for prev,s in zip(data['samples'],data['samples'][1:]):
        if not rows[0]['time']<=s['time']<=rows[0]['time']+data['totalMs']:
            continue
        samples.append(dict(sampleTime=s['time'],rssMiB=s['rss']/2**20,
            dedicatedMiB=s['Dedicated Usage']/2**20,sharedMiB=s['Shared Usage']/2**20,
            gpuPct=s['Utilization Percentage'],cpuPct=s['cpu'],
            procPct=(s['procMs']-prev['procMs'])*100/(s['time']-prev['time'])/env['threads']))
    for r in rows:
        mid=r['time']+r['wall']/2
        r.update(min(samples,key=lambda s:abs(s['sampleTime']-mid)))
        r['sampleDeltaMs']=r['sampleTime']-mid
        r['nodeMiB']=r.pop('nodeRSS')/2**20
        r['hits']=r['active']-r['redraws']
    shots=[]
    for i,shot in enumerate(data['shots']):
        batch=rows[i*60:(i+1)*60]
        end=rows[(i+1)*60]['time'] if i<9 else float('inf')
        subset=[s for s in samples if batch[0]['time']<=s['sampleTime']<end]
        shots.append(dict(name=shot['name'],**summary(batch,sum(r['wall'] for r in batch),subset)))
    result=dict(total=summary(rows,data['totalMs'],samples),shots=shots,
        sampleCount=len(samples),warnings=data['warnings'],errors=data['errors'],frames=rows)
    write('metrics',result)
    with (D/'metrics.csv').open('w',newline='') as output:
        writer=csv.DictWriter(output,fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)
    print(result['total'])
    for s in shots:
        print(s['name'],*(round(s[k],3) for k in ['wallMs','mean','median','p95','p99','min','max','fps']),s['redraws'])


def determinism():
    info=load('repeat')
    assert not info['errors'] and len(info['records'])==30
    report={}
    for f in info['orders'][0]:
        states=[r['hashes'] for r in info['records'] if r['f']==f]
        paths=[D/'.cache/repeat'/str(i)/f'{f}.png' for i in range(3)]
        png=[hashlib.sha256(p.read_bytes()).hexdigest() for p in paths]
        images=[np.asarray(Image.open(p).convert('RGBA')) for p in paths]
        rgba=[hashlib.sha256(a.tobytes()).hexdigest() for a in images]
        diffs=[]
        for a,b in [(0,1),(0,2),(1,2)]:
            delta=np.abs(images[a].astype(np.int16)-images[b])
            changed=int((delta.max(axis=2)>0).sum())
            diffs.append(dict(pair=[a,b],pixels=changed,pct=100*changed/(1080*1920),maximum=int(delta.max())))
        equal={k:len({s[k] for s in states})==1 for k in states[0]}
        exact=len(set(png))==len(set(rgba))==1 and all(not d['pixels'] for d in diffs)
        visual=all(equal.values()) and all(d['pct']<=.001 and d['maximum']<=1 for d in diffs)
        print(f,exact,visual,max(d['pixels'] for d in diffs),max(d['maximum'] for d in diffs),[k for k,v in equal.items() if not v])
        report[f]=dict(exact=exact,visual=visual,state=equal,png=png,rgba=rgba,diffs=diffs)
    write('determinism',report)


if __name__=='__main__':
    metrics()
    if (D/'repeat.json').exists():
        determinism()
