"""Validate the local export, including speech drift and source integrity."""
from pathlib import Path
import hashlib
import json
import re
import subprocess
import numpy as np
from PIL import Image

def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()

def audio(path: Path) -> np.ndarray:
    raw = subprocess.check_output(["../../.venv/Scripts/ffmpeg.exe", "-v", "error",
        "-i", str(path), "-vn", "-ar", "8000", "-ac", "1", "-f", "f32le", "-"])
    return np.frombuffer(raw, "<f4")

def offsets(x: np.ndarray, y: np.ndarray) -> list[float]:
    """Measure lag at three points between the output and original waveform."""
    result = []
    for sec in [1, 24, 48]:
        i=sec*8000
        a,b=(s[i:i+32000].astype(float) for s in (x,y))
        c=np.fft.irfft(np.fft.rfft(b,65536)*np.conj(np.fft.rfft(a,65536)))
        lag=int(np.argmax(np.abs(c)))
        if lag>32768:
            lag-=65536
        assert abs(lag)<267, (sec,lag)
        result.append(lag/8)
    return result

def main() -> None:
    mp4=Path("out/sergeant-stubby.mp4")
    thumb=Path("out/thumb_sergeant_stubby.jpg")
    originals=json.loads(Path("work/input_hashes.json").read_text(encoding="utf-8-sig"))
    for rec in originals:
        assert digest(Path(rec["Path"])).upper()==rec["Hash"],rec
    assert thumb.read_bytes()==Path("frames/f0427.jpg").read_bytes()
    words=json.loads(Path("words.json").read_text())
    assert [w["w"] for w in words]==Path("script.txt").read_text().split()
    assert 'on display' not in Path("script.txt").read_text().lower()
    log=Path("work/qa.log").read_text(encoding="utf-8")
    assert "freeze_start" not in log and "black_start" not in log
    assert "1080x1920" in log and "30 fps" in log and "48000 Hz, stereo" in log
    assert "Video: h264" in log and "Audio: aac" in log
    frames=int(re.findall(r'frame=\s*(\d+)',log)[-1])
    peak=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',log)[-1])
    lufs=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',log)[-1])
    assert frames==1615 and abs(lufs+14)<=1 and peak<=-1
    assert len(list(Path("frames").glob("f*.jpg")))==1615
    diffs=[]
    for p in Path("stills/approved-look").glob("*.jpg"):
        actual=Path("frames")/p.name
        if p.read_bytes()!=actual.read_bytes():
            diff=np.abs(np.asarray(Image.open(p),dtype=float)-np.asarray(Image.open(actual))).mean()
            diffs.append(float(diff))
    assert max(diffs,default=0)<1
    rendered=audio(mp4)
    source=audio(Path("voice.mp3"))
    master=audio(Path("mix.wav"))
    assert abs(len(rendered)/8000-frames/30)<1/30
    export=Path('work/export.log').read_text(encoding='utf-8-sig')
    assert "144 active words" in export
    info=dict(file=str(mp4),bytes=mp4.stat().st_size,sha256=digest(mp4),inputs_unchanged=True,
        resolution=[1080,1920],frames=frames,fps=30,seconds=frames/30,caption_engine="pycaps",
        words=len(words),LUFS_I=lufs,true_peak_dBTP=peak,black_spans=0,freeze_spans=0,
        thumb_clean_frame=427,lag_test_seconds=[1,24,48],voice_to_aac_ms=offsets(source,rendered),
        master_to_aac_ms=offsets(master,rendered),max_mean_frame_error=max(diffs,default=0),
        export=export.strip().splitlines())
    Path("out/qa.json").write_text(json.dumps(info,indent=2))
    print(info)

if __name__=="__main__":
    main()
