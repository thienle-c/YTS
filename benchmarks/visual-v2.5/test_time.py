"""Exercise legacy conversion, caption layout and native samples."""
from pathlib import Path
import sys
import json
sys.path.insert(0,str(Path('../../Stickman Skill/kit/tools').resolve()))
import video_qa as qa
import pycaps_frames as c
from PIL import Image

legacy=dict(frames30=720,twist_frame=558,outro_frame=630)
meta=qa.convert_legacy(legacy,60)
assert qa.timebase(meta)==(60,1440) and (meta['twist_frame'],meta['outro_frame'])==(1116,1260)
assert qa.timebase(qa.convert_legacy({'frames30':600},60))==(60,1200)
assert qa.timebase(legacy)==(30,720)
assert qa.timebase(qa.convert_legacy(legacy,24))==(24,576)
for invalid in [dict(fps=0),dict(duration_seconds=23),dict(timebase='1/30')]:
    try:qa.timebase({**meta,**invalid})
    except ValueError:pass
    else:raise AssertionError(invalid)
assert all(abs(c.bounce(n,30,30)-c.bounce(n*2,60,60))<1e-9 for n in range(15))
assert (c.BOTTOM_Y-c.LINE_STEP,c.BOTTOM_Y)==(1276,1410)
if len(sys.argv)>1:
    path=Path('runs')/sys.argv[1]
    words=json.loads((path/'delivery/words.json').read_text())
    cache=c.glyphs(words)
    counts={}
    for rate in (24,30,60):
        widths=[]
        for start,end,rows in c.caption_groups(words,rate):
            assert len(rows)<=2 and all(len(' '.join(w['w'] for w in row))<=20 for row in rows)
            for f in range(start,end):
                boxes=c.draw_caption(Image.new('RGB',(1080,1920)),f,end,rows,cache,rate)
                for left,_,right,_ in boxes:
                    assert abs((left+right)/2-540)<=.5 and left>=102 and right<=978
                    widths.append(right-left)
        counts[rate]=[len(widths),max(widths)]
    print(counts)
    (path/'caption_layout.json').write_text(json.dumps(counts))
print('PASS timebase, markers and bounce')
