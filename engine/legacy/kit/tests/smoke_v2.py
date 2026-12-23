"""Synthetic V2 integration exercise in a newly created project."""
from smoke import TOOLS, markers, run, FF, PY, BASH, CASES, layout, checks
from pathlib import Path
import json,subprocess
def main() -> None:
    if any(Path(name).exists() for name in ("frames", "words.json", "mix_raw.wav", "voice.mp3", "fake")) or any(Path("out").iterdir()):
        raise SystemExit("Use an empty new setup only")
    for file in TOOLS.iterdir():
        if file.name == "finish.sh" or file.suffix in (".py", ".mjs"):
            assert Path(file.name).read_bytes() == file.read_bytes(), file
    print("PASS setup")
    markers()
    Path('work/PLAN.md').write_text('Synthetic local visual test. Reaction at 39 and outro at 50.')
    timing = dict(frames30=60, twist_frame=39, outro_frame=50)
    Path("work/phrases.json").write_text(json.dumps(timing))
    planned = subprocess.check_output([PY, "video_qa.py"], text=True)
    assert {0, 39, 50, 59} <= set(map(int, planned.split(",")))
    run("node", "render.mjs", "stills", planned.strip())
    from PIL import Image
    sheet = Image.new("RGB", (1800, 1280))
    for i, f in enumerate(map(int, planned.split(","))):
        with Image.open(f"stills/f{f:04}.jpg") as image:
            sheet.paste(image.resize((180, 320)), (180*(i%10), 320*(i//10)))
    sheet.save("out/plan.jpg")
    run("node", "render.mjs", "frames", "0-59")
    for i in range(3):
        run(*FF, "-v", "error", "-f", "lavfi", "-i", f"sine=f={400+i*130}:d=2", f"{i}.wav")
    run(PY, "mix.py", "0.wav", "1.wav", "2.wav")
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
    layout()
    checks(synthetic_ramp=False)

if __name__=="__main__": main()
