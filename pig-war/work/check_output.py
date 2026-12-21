"""Check timing, encoded output and master identity for the approved episode."""
from pathlib import Path
from hashlib import sha256
import json
import re
import subprocess
from PIL import Image

def digest(p: Path) -> str:
    return sha256(p.read_bytes()).hexdigest()

mp4=Path("out/pig-war.mp4")
thumb=Path("out/thumb_pig_war.jpg")
assert thumb.read_bytes()==Path("frames/f1250.jpg").read_bytes()
assert digest(Path("voice.mp3"))=="9fd7e23821b92cbe9cf3d1ea2e681100d3cfb15ae7892f790723c675b26e6cf9"
words=json.loads(Path("words.json").read_text())
assert [w["w"] for w in words]==Path("script.txt").read_text().split()
ass=Path("work/captions.ass").read_text(encoding="utf-8")
assert 'Style: Default,Impact,100,' in ass and '&H0000D7FF&' in ass
events=[line.split(",",9) for line in ass.splitlines() if line.startswith("Dialogue:")]
assert len(events)==len(words)
assert all(l[2]<=r[1] for l,r in zip(events,events[1:]))
assert all("}"+w["w"]+"{" in e[-1] for e,w in zip(events,words))
log=Path("work/qa.log").read_text(encoding="utf-8")
assert "freeze_start" not in log and "black_start" not in log
assert "1080x1920" in log and "30 fps" in log and "48000 Hz, stereo" in log
assert "Video: h264" in log and "Audio: aac" in log
frames=int(re.findall(r'frame=\s*(\d+)',log)[-1])
peak=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',log)[-1])
lufs=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',log)[-1])
assert frames==1287 and abs(lufs+14)<=1 and peak<=-1
for i in (0,103,164,263,351,425,462,523,609,716,835,940,1033,1068,1129,1250,1286):
    frame=f'f{i:04}.jpg'
    assert Image.open(Path("frames")/frame).size==(1080,1920)
info=dict(file=str(mp4),bytes=mp4.stat().st_size,sha256=digest(mp4),voice_unchanged=True,
    resolution=[1080,1920],frames=frames,fps=30,seconds=frames/30,classic_events=len(events),
    LUFS_I=lufs,true_peak_dBTP=peak,black_spans=0,freeze_spans=0,thumb_clean_frame=1250)
Path("out/qa.json").write_text(json.dumps(info,indent=2))
print(info)
