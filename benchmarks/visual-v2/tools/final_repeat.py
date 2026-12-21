"""Verify decoded RGBA, encoded PNG and independent scene-state components."""
import hashlib,itertools,json
import numpy as np
from PIL import Image
from final_metrics import rc
from compare_versions import digest


def check(root):
    def read(name):
        return json.loads((root/name).read_text())
    data=read('repeat.json')
    records=data['records']+read('fresh.json')['records']
    result={}
    for f in data['orders'][0]:
        states=[v['hashes'] for v in records if v['f']==f]
        assert len(states)==4
        same={k:len({s[k] for s in states})==1 for k in states[0]}
        paths=[root/f".cache/repeat/{i}/{f}.png" for i in range(4)]
        png=list(map(digest,paths))
        arr=[np.array(Image.open(p).convert('RGBA')) for p in paths]
        pixels=[hashlib.sha256(a.tobytes()).hexdigest() for a in arr]
        diffs=[]
        for i,j in itertools.combinations(range(4),2):
            if pixels[i]==pixels[j]:
                continue
            delta=np.abs(arr[i].astype(np.int16)-arr[j])
            mask=delta.max(2)>0
            diffs.append(dict(pair=[i,j],changed=int(mask.sum()),pct=100*float(mask.mean()),maximum=int(delta.max()),
                              mean=float(delta.mean()),bboxYX=[np.argwhere(mask).min(0).tolist(),np.argwhere(mask).max(0).tolist()]))
            Image.fromarray(np.minimum(delta[:,:,:3]*48,255).astype('uint8')).save(root/f'out/diff-{f}-{i}-{j}.png')
        result[f]=dict(png=png,rgba=pixels,state=same,diffs=diffs,exact=not diffs and len(set(png))==1,
                       visual=all(same.values()) and all(x['maximum']<=1 and x['pct']<=.001 for x in diffs))
    assert len(result)==36
    (root/'determinism.json').write_text(json.dumps(result,indent=2))
    print(root.name,[f for f,v in result.items() if not v['exact'] or not v['visual']],flush=True)


if __name__=='__main__':
    for mode in ['locked','quality','cinematic']:
        check(rc/mode)
