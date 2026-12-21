"""Collect synthetic QA evidence and compare burned captions to clean frames."""
import json
import subprocess
import numpy as np
from PIL import Image
from rc4_video import ff, rc
from compare_versions import digest


def inspect(mode: str) -> dict:
    """Validate the final smoke log and the outputs of an isolated setup."""
    project = rc / "runtime" / ("QA-" + mode)
    log = project / "smoke.log"
    raw = log.read_bytes()
    lines = raw.decode("utf-16" if raw.startswith(b"\xff\xfe") else "utf-8").splitlines()
    assert any(s.startswith("PASS 22s sheet") for s in lines)
    assert not any("Traceback" in s for s in lines)
    result = {"checks": [s for s in lines if s.startswith("PASS")], "log": digest(log)}
    if mode == "v1":
        assert not (project / "visual.json").exists()
        assert any("PASS remuxed stress AAC" in s for s in lines)
        return result
    assert json.loads((project/"visual.json").read_text()) == {"visualEngine":"v2","quality":mode}
    assert (project/"out/plan.jpg").is_file()
    assert len(list((project/"stills").glob("*.jpg"))) == 40
    assert len(list((project/"frames").glob("*.jpg"))) == 60
    assert any("RTX 3060" in s for s in lines)
    result["audio"] = json.loads((project/"work/audio_qa.json").read_text())
    for engine in ("test", "classic"):
        file = project / "out" / (engine + ".mp4")
        data = subprocess.check_output(ff+["-v","error","-i",str(file),"-frames:v","1",
                                            "-pix_fmt","rgb24","-f","rawvideo","-"])
        pixels = np.frombuffer(data, np.uint8).reshape(1920,1080,3)
        ref = np.array(Image.open(project/"frames/f0000.jpg"), dtype=float)
        delta = np.abs(ref-pixels).max(2)
        changed = int((delta[1150:1550,102:978] > 100).sum())
        assert changed > 1000
        result[engine] = {"sha256":digest(file),"changedCaptionPixels":changed}
    return result


if __name__ == "__main__":
    results = {mode:inspect(mode) for mode in ("quality","balanced","v1")}
    (rc/"integration.json").write_text(json.dumps(results,indent=2))
