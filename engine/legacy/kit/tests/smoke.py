"""Run offline in a freshly set up, disposable project with the YTS venv."""
import json
import os
from pathlib import Path
import subprocess
import sys
import shutil

TOOLS = Path(__file__).resolve().parents[4] / "pipeline"
sys.path.insert(0, str(Path.cwd()))
import finish_video as finish
import pycaps_frames as caps
from PIL import Image
from video_qa import samples, verify
import numpy as np
import wave

PY = sys.executable
BASH = str(Path(shutil.which("git")).parents[1] / "bin/bash.exe") if os.name == "nt" else "bash"
os.environ["YTS_PYTHON"] = PY.replace("\\", "/")
FF = [finish.ffmpeg_path(), "-nostdin", "-hide_banner", "-nostats", "-xerror", "-y"]
CASES = ["During the Austro-Prussian", "The Smithsonian's National",
         "Robert Conroy befriended", "American troops capture"]


def run(*args: str) -> None:
    subprocess.run(args, check=True)


def layout() -> None:
    words = [{"w": text, "s": i/3, "e": (i+1)/3}
             for i, text in enumerate(" ".join(CASES).split())]
    cache = caps.glyphs(words)
    for i, case in enumerate(CASES):
        group = words[i*3:i*3+3]
        before = json.dumps(group)
        (start, end, rows), = caps.caption_groups(group)
        assert rows == [group[:2], group[2:]]
        assert all(len(" ".join(w["w"] for w in row)) <= 20 for row in rows)
        widths = []
        for f in range(start, start+30):
            layer = Image.new("RGBA", (1080, 1920))
            boxes = caps.draw_caption(layer, f, end, rows, cache)
            assert boxes[0][3] < boxes[1][1]
            for left, top, right, bottom in boxes:
                ink = layer.crop((0, top, 1080, bottom)).getbbox()
                x, _, x2, _ = ink
                assert 102 <= x < x2 <= 978 and abs((x+x2)/2-540) <= .5, (case, f, ink)
                widths.append(x2-x)
        assert json.dumps(group) == before
        print("PASS", case, max(widths))
    assert (caps.BOTTOM_Y-caps.LINE_STEP, caps.BOTTOM_Y) == (1276, 1410)
    assert caps.bounce(2, 10) == 1.1 and caps.bounce(0, 2) <= 1.04


def checks(*, synthetic_ramp: bool = True) -> None:
    """Inject faults into copies and check the decoded output independently."""
    for engine in ("test", "classic"):
        pixels = subprocess.check_output(FF + ["-v", "error", "-i", f"out/{engine}.mp4",
            "-frames:v", "1", "-vf", "crop=876:400:102:1150", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"])
        assert sum(value > 210 for value in pixels) > 1000
        print("PASS burned captions", engine)
    original_timing = Path("work/phrases.json").read_bytes()
    for flag, reason in [(["-S"], "PyCaps unavailable"), ([], "Missing frame")]:
        if not flag:
            Path("work/phrases.json").write_text('{"frames30":61}')
        result = subprocess.run([PY, *flag, "finish_video.py", "reject", "--episode", "7"],
                                capture_output=True, text=True)
        assert result.returncode and reason in result.stderr and not Path("out/reject.mp4").exists(), result
        print("PASS rejected", reason)
    Path("work/phrases.json").write_bytes(original_timing)
    run(*FF, "-v", "error", "-f", "lavfi", "-i", "color=black:s=1080x1920:r=30:d=1",
        "-f", "lavfi", "-i", "sine=d=0.6:r=48000", "-af", "volume=7.9", "-c:v", "libx264",
        "-preset", "ultrafast", "-c:a", "aac", "bad.mp4")
    try:
        verify(FF, Path("bad.mp4"), 31, {})
    except RuntimeError as exc:
        for cause in ("black_start", "freeze_start", "AV sync", "LUFS", "true peak", "frames/resolution"):
            assert cause in str(exc), exc
            print("PASS rejected", cause)
    else:
        raise AssertionError("Accepted invalid video")
    run(*FF, "-v", "error", "-stream_loop", "10", "-i", "out/test.mp4",
        "-stream_loop", "10", "-i", "mix.wav", "-map", "0:v", "-map", "1:a",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "long.mp4")
    verify(FF, Path("long.mp4"), 660, dict(twist_frame=610, outro_frame=632))
    indices = json.loads(Path("work/qa_sheet.json").read_text())["frames"]
    assert len(indices) == 40 and {0, 610, 632, 659} <= set(indices)
    with Image.open("out/qa_sheet.jpg") as sheet:
        assert sheet.size == (1800, 1280)
        if not synthetic_ramp:
            raw = subprocess.check_output(FF + ["-v", "error", "-i", "out/test.mp4",
                "-vf", "scale=180:320", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"])
            refs = np.frombuffer(raw, dtype=np.uint8).reshape(60, 320, 180, 3)
            for tile, index in [((0, 0, 180, 320), 0), ((1620, 960, 1800, 1280), 59)]:
                # Independent decode. JPEG chroma loss precludes byte equality.
                errors = np.abs(np.asarray(sheet.crop(tile), dtype=np.float32) - refs).mean((1, 2, 3))
                assert errors.argmin() == index, (index, errors.argmin())
        else:
            assert sheet.getpixel((90, 50))[0] < 75 and sheet.getpixel((1710, 1010))[0] > 200
    print("PASS 22s sheet", indices)


def audio_checks() -> None:
    """Exercise actual AAC with short attacks, ringing impacts and near-limit peaks."""
    sr = 48000
    t = np.arange(2*sr) / sr
    bed = .1 * np.sin(2*np.pi*440*t)
    transient = bed.copy()
    transient[sr:sr+6] = [.98, -.95, .93, .92, -.95, -.94]
    hit = bed.copy()
    tail = t[:sr//4]
    hit[sr:sr+len(tail)] += .88 * np.exp(-70*tail) * np.cos(2*np.pi*3200*tail)
    near = bed.copy()
    near[sr:sr+480] += .34 * np.sin(2*np.pi*700*t[:480])
    retried = False
    for name, signal in (("transient", transient), ("impact", hit), ("near", near)):
        with wave.open("mix_raw.wav", "wb") as wav:
            wav.setparams((1, 2, sr, 0, "NONE", ""))
            wav.writeframes((signal * 32767).astype("<i2").tobytes())
        clean = Path("mix_raw.wav").read_bytes()
        finish.master(FF, 60, Path(f"{name}.m4a"))
        assert Path("mix_raw.wav").read_bytes() == clean
        attempts = json.loads(Path("work/audio_qa.json").read_text())["attempts"]
        last = attempts[-1]["aac"]
        assert abs(last["lufs"] + 14) <= 1 and last["true_peak_dbtp"] <= -1.5
        if attempts[0]["aac"]["true_peak_dbtp"] > -1.5:
            assert attempts[-1]["limiter_dbfs"] < -1.5
            retried = True
        print("PASS", name, len(attempts))
    assert retried, "Expected at least one real AAC overshoot"
    run(PY, "finish_video.py", "stress", "--episode", "6")
    final = json.loads(Path("work/qa_sheet.json").read_text())
    assert final["true_peak_dbtp"] <= -1.5 and abs(final["lufs"] + 14) <= 1
    assert final["true_peak_dbtp"] == last["true_peak_dbtp"]
    print("PASS remuxed stress AAC", final["lufs"], final["true_peak_dbtp"])


def markers() -> None:
    """Check new plan requirements and legacy estimates separately."""
    for twist, outro in ((-1, 8), (9, 8), (5, 10), (True, 6), (1, 6.5)):
        try:
            samples(10, dict(twist_frame=twist, outro_frame=outro))
        except ValueError:
            continue
        raise AssertionError((twist, outro))
    assert samples(10, dict(twist_frame=9, outro_frame=9))["frames"] == list(range(10))
    assert samples(60, {})["estimated"] == ["twist_frame", "outro_frame"]
    assert samples(60, {"twist_frame": 55})["outro"] >= 55
    assert samples(60, {"outro_frame": 45})["estimated"] == ["twist_frame"]
    print("PASS invalid, boundary and legacy markers")


def main() -> None:
    if any(Path(name).exists() for name in ("frames", "words.json", "mix_raw.wav", "voice.mp3", "fake")) or any(Path("out").iterdir()):
        raise SystemExit("Use an empty new setup only")
    for file in TOOLS.iterdir():
        if file.name == "finish.sh" or file.suffix in (".py", ".mjs"):
            assert Path(file.name).read_bytes() == file.read_bytes(), file
    print("PASS setup")
    markers()
    Path("fake").mkdir()
    Path("fake/index.html").write_text("""<link rel="icon" href="data:,"><canvas id="c" width="1080" height="1920"></canvas>
<script>document.querySelector("canvas").getContext("2d");window.ready=true;window.renderFrame=f=>{
let ctx=document.querySelector('canvas').getContext('2d');
ctx.fillStyle='rgb('+ (50+f*3)+',70,120)';ctx.fillRect(0,0,1080,1920)
}</script>""")
    os.environ["WEB"] = "fake"
    run("node", "render.mjs", "frames", "0-59")
    for i in range(3):
        run(*FF, "-v", "error", "-f", "lavfi", "-i", f"sine=f={400+i*130}:d=2", f"{i}.wav")
    run(PY, "mix.py", "0.wav", "1.wav", "2.wav")
    timing = dict(frames30=60, twist_frame=39, outro_frame=50)
    Path("work/phrases.json").write_text(json.dumps(timing))
    planned = subprocess.check_output([PY, "video_qa.py"], text=True)
    assert {0, 39, 50, 59} <= set(map(int, planned.split(",")))
    words = [dict(w=w, s=i/3, e=(i+1)/3) for i, w in enumerate(CASES[0].split())]
    missing = subprocess.run([PY, "finish_video.py", "missing", "--episode", "7"],
                             capture_output=True, text=True)
    assert missing.returncode and "missing words.json" in missing.stderr
    assert not Path("out/missing.mp4").exists()
    print("PASS rejected missing words.json")
    Path("words.json").write_text(json.dumps(words))
    original = Path("words.json").read_bytes()
    Path("words.json").write_text('[{"w":"late","s":3,"e":4}]')
    late = subprocess.run([PY, "finish_video.py", "late", "--episode", "7"],
                          capture_output=True, text=True)
    assert late.returncode and "out-of-range" in late.stderr and not Path("out/late.mp4").exists()
    print("PASS rejected invisible captions")
    Path("words.json").write_bytes(original)
    run(BASH, "finish.sh", "test", "--episode", "7")
    assert Path("words.json").read_bytes() == original
    run(BASH, "finish.sh", "classic", "--episode", "6")
    Path("work/phrases.json").write_text('{"frames30":60}')
    assert subprocess.run([PY, "video_qa.py"], capture_output=True).returncode != 0
    run(BASH, "finish.sh", "legacy")
    assert len(json.loads(Path("work/qa_sheet.json").read_text())["estimated"]) == 2
    Path("work/phrases.json").write_text(json.dumps(timing))
    layout()
    checks()
    audio_checks()


if __name__ == "__main__":
    main()
