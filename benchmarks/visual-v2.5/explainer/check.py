"""Measure seek reproducibility, projected text, mechanics and resource use."""
import hashlib
import json
from pathlib import Path
import sys
import math
import numpy as np
from PIL import Image

root = Path('explainer/runs') / sys.argv[1] if __name__=='__main__' else None
base = Path('runs') / sys.argv[2] if __name__=='__main__' else None


def load(path: Path) -> dict:
    """Read benchmark JSON."""
    return json.loads(path.read_text(encoding='utf8'))


def digest(path: Path) -> str:
    """Return SHA-256 of file bytes."""
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def diff(a: Path,b: Path) -> dict:
    """Compare decoded RGBA pixels including alpha."""
    with Image.open(a) as left, Image.open(b) as right:
        delta=np.abs(np.asarray(left.convert('RGBA'),dtype=np.int16)-np.asarray(right.convert('RGBA'),dtype=np.int16))
    return dict(count=int(delta.any(axis=2).sum()),peak=int(delta.max()),percent=100*delta.any(axis=2).mean())


def seek(folder: Path,name: str) -> dict:
    """Compare ascending samples with reverse, seeded and fresh-session draws."""
    ref={}
    errors=[]
    comparisons=0
    for suffix in ['','fresh']:
        path=folder/(name+suffix)
        m=load(path/'metrics.json')
        assert not m['errs'] and 'RTX 3060' in m['env']['gpu']
        rows=m['rows']
        n=len(rows) if suffix else len(rows)//3
        order=[r['f'] for r in rows]
        assert order[:n]==sorted(set(order))
        if not suffix:
            assert order[n:2*n]==order[:n][::-1] and sorted(order[2*n:])==order[:n]
        else:
            assert order==list(ref)
        for i,r in enumerate(rows):
            f=r['f']
            png=path/f'frames/f{i:04}.png'
            if f not in ref:
                ref[f]=(r,png)
                continue
            rr,other=ref[f]
            comparisons+=1
            result=diff(png,other)
            same=digest(png)==digest(other)
            if not same or r['state']!=rr['state'] or result['count']:
                errors.append(dict(f=f,order=suffix or i//n,sha=same,state=r['state']==rr['state'],**result))
    return dict(samples=list(ref),comparisons=comparisons,errors=errors)


def report() -> None:
    """Export raw evidence before reporting any gate failure."""
    (root/'final').mkdir(exist_ok=True)
    perf={}
    layouts={}
    for folder,label in [(base,'old')]+[(root,x) for x in ['new','A','B2','C2','D2','library2','delivery','soakExp']]:
        m=load(folder/label/'metrics.json')
        rows=m['rows']
        assert not m['errs'] and len(rows)==m['count'] and 'RTX 3060' in m['env']['gpu']
        assert all(not c['geometries'] and not c['textures'] for c in m['closed'])
        if label!='soakExp':
            assert all(i==r['f'] and abs(float(m['offset'])+i/60-r['t'])<1e-9 for i,r in enumerate(rows))
            assert all(a['hash']!=b['hash'] for a,b in zip(rows,rows[1:]))
        if label in ['A','delivery','new']:
            mech=[r['mechanical'] for r in rows if 'mechanical' in r]
            assert len(mech)==480
            assert all(abs(v['link']-.74)<1e-9 and abs(v['theta']+v['driven']-math.pi/16)<1e-9 for v in mech)
            assert np.allclose(np.diff([v['x'] for v in mech]),.85/60)
        boxes=[r['layout'] for r in rows if 'layout' in r]
        layouts[label]=dict(frames=len(boxes),texts=sum(len(b['texts']) for b in boxes),
            maxOverlap=max((b['maxOverlap'] for b in boxes),default=None),
            issues=[[r['f'],r['layout']['issues']] for r in rows if r.get('layout',{}).get('issues')])
        expected={'A':480,'B2':360,'C2':360,'D2':360,'library2':720,'delivery':480,'new':480,'soakExp':960}
        assert len(boxes)==expected.get(label,0)
        times=[r['wall'] for r in rows]
        perf[label]=dict(frames=len(rows),seconds=m['seconds'],fps=len(rows)/m['seconds'],mean=np.mean(times),
            median=np.median(times),p95=np.percentile(times,95),warnings=m['warnings'],closed=m['closed'],
            samples=len(m['memory']),peakMiB={key:max((s[key] for s in m['memory']),default=0)/1048576
            for key in ['rss','Dedicated Usage','Shared Usage']})
        print(label,*[round(x,2) for x in list(perf[label].values())[:6]],*[round(x) for x in perf[label]['peakMiB'].values()],layouts[label]['texts'])
    replay={s:seek(root,s) for s in ['seekFilm','seekLegacy','seekCPU']}
    replay['story']=seek(base,'seekD')
    replay['v2F419']={s:diff(base/f'f419/false-{s}.png',base/f'f419/true-{s}.png') for s in ['map','frame']}
    baseline=Path('runs/r01')
    changed=[]
    for line in (baseline/'manifest.sha256').read_text(encoding='utf8').splitlines():
        h,rel=line.split('  ',1)
        if digest(Path('../..')/rel)!=h:
            changed.append(rel)
    assert sum(line.endswith('.mp4') for line in (baseline/'manifest.sha256').read_text().splitlines())==31
    for name in ['mix_raw.wav','words.json','work/phrases.json','work/PLAN.md']:
        assert digest(baseline/'delivery'/name)==digest(root/'delivery'/name)
    sheet=load(root/'delivery/work/qa_sheet.json')
    assert not sheet['estimated'] and {0,1500,1680,1799}.issubset(sheet['frames'])
    assert -15<=sheet['lufs']<=-13 and sheet['true_peak_dbtp']<=-1.5
    print('baseline changes',changed)
    for name,value in [('timing-memory',perf),('overlap',layouts),('seek',replay),('baseline-changes',changed)]:
        (root/'final'/(name+'.json')).write_text(json.dumps(value,indent=2))
    print({n:[v.get('comparisons'),len(v.get('errors',[]))] for n,v in replay.items()},replay['v2F419'])
    assert not any('/runs/r01/' in x for x in changed)
    assert not any(v['issues'] for v in layouts.values())
    assert not any(v.get('errors') for v in replay.values())


if __name__=='__main__':
    report()
