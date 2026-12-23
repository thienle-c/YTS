"""Verify decoded delivery cadence and source frame provenance from the project root."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import imageio_ffmpeg

base = Path('benchmarks/visual-v2.5')
runs = base/'explainer/runs'
out = runs/sys.argv[1]
video = out/'delivery/out/impossible_press.mp4'
probe = next((base/'node_modules/@ffprobe-installer').rglob('ffprobe.exe'))
result = {}
for path,count in [(out/'press.mp4',240),(video,1800)]:
    info = json.loads(subprocess.check_output([probe,'-v','error','-select_streams','v:0',
        '-show_entries','stream=width,height,avg_frame_rate,nb_frames,duration:frame=best_effort_timestamp_time',
        '-of','json',path]))
    v = info['streams'][0]
    assert (v['width'],v['height'],v['avg_frame_rate'])==(1080,1920,'60/1')
    assert len(info['frames'])==int(v['nb_frames'])==count and float(v['duration'])==count/60
    assert all(abs(i/60-float(row['best_effort_timestamp_time']))<1e-6 for i,row in enumerate(info['frames']))
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-xerror','-i',path,'-f','null','-'],check=True)
    result[path.name] = dict(stream=v,sha256=hashlib.sha256(path.read_bytes()).hexdigest())
for i in range(1800):
    src = out/f'final/frames/f{i-1020:04}.jpg' if 1020<=i<1260 else runs/f'e01/delivery/frames/f{i:04}.jpg'
    assert src.read_bytes()==(out/f'delivery/frames/f{i:04}.jpg').read_bytes()
qa = json.loads((out/'delivery/work/qa_sheet.json').read_text())
assert {0,1500,1680,1799}.issubset(qa['frames']) and not qa['estimated']
assert -15<=qa['lufs']<=-13 and qa['true_peak_dbtp']<=-1.5
(out/'videos.json').write_text(json.dumps(result,indent=2))
print('PASS decoded media, PTS, source frames, markers and audio')
