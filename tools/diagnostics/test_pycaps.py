r"""Offline Bucket War preview. Run with .venv\Scripts\python.exe from YTS."""
import json
import math
import subprocess
from pathlib import Path

from imageio_ffmpeg import get_ffmpeg_exe
from PIL import Image
from playwright.sync_api import sync_playwright
from pycaps import CssSubtitleRenderer
from pycaps.common import Line, Segment, Word, ElementState as State

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "episodes/bucket-war"
OUT = ROOT / ".cache/diagnostics/root-out" / "test_pycaps_10s.mp4"
FPS = 30
CSS = """
.word {font: 100px/1.25 Impact, 'Arial Black', sans-serif; color:white;
 padding:16px; white-space:nowrap; -webkit-text-stroke:16px black;
 paint-order:stroke fill; text-shadow:0 5px 0 black;}
.word-being-narrated {color:#FFD700;}
"""


def glyphs(words: list[dict]) -> dict[str, list[Image.Image]]:
    """Render both states once per token with PyCaps, without transcription."""
    cache = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--disable-background-networking"])
        renderer = CssSubtitleRenderer(browser)
        renderer.append_css(CSS)
        renderer.open(1080, 1920)
        try:
            for text in dict.fromkeys(w["w"] for w in words):
                segment, line, word = Segment(), Line(), Word(text=text)
                segment.lines.add(line)
                line.words.add(word)
                renderer.open_line(line, State.LINE_BEING_NARRATED)
                pair = []
                for state in (State.WORD_NOT_NARRATED_YET, State.WORD_BEING_NARRATED):
                    im = renderer.render_word(0, word, state).convert("RGBA")
                    left, top, right, bottom = im.getbbox()
                    assert 0 < left < right < im.width and 0 < top < bottom < im.height
                    pair.append(im.crop((left, 0, right, im.height)))
                cache[text] = pair
                renderer.close_line()
        finally:
            renderer.close()
            browser.close()
    return cache


def bounce(age: int, length: int) -> float:
    """Ease through a small compression, peak and rest on sampled frames."""
    if length < 3:
        return 1.04 if age == 0 else 1
    u = min(1, age / min(6, length - 1))
    peak = 0.333333333333 if length >= 6 else 0.45
    if u < peak:
        return 0.96 + 0.14 * math.sin(math.pi * u / (2 * peak))
    return 1 + 0.10 * ((1 + math.cos(math.pi * (u - peak) / (1 - peak))) / 2)


def main() -> None:
    """Composite clean frames against the original audio master."""
    data = json.loads((SRC / "words.json").read_text(encoding="utf-8-sig"))
    words = [w for w in data if w["s"] < 10]
    cache = glyphs(words)
    groups = []
    # Keep place names, numbers and short noun phrases together.
    pos = 0
    for size in (2, 2, 3, 3, 3, 2, 2, 2, 3, 2, 2, 2):
        group = words[pos:pos+size]
        pos += size
        start = round(group[0]["s"] * FPS)
        stop = min(round(data[pos]["s"]*FPS), round((group[-1]["e"] + .18)*FPS))
        groups.append((start, stop, group))
    assert pos == len(words)
    OUT.parent.mkdir(exist_ok=True)
    cmd = [get_ffmpeg_exe(), "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt",
           "rgb24", "-s", "1080x1920", "-r", "30", "-i", "pipe:0", "-i",
           str(SRC/"mix.wav"), "-t", "10", "-c:v", "libx264", "-preset", "veryfast",
           "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
           "-movflags", "+faststart", str(OUT)]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
        for f in range(300):
            with Image.open(SRC/"frames"/f"f{f:04}.jpg") as src:
                frame = src.convert("RGB")
            assert frame.size == (1080, 1920)
            for begin, end, group in groups:
                if not begin <= f < end:
                    continue
                widths = [cache[w["w"]][0].width for w in group]
                factor = min(157/cache[group[0]["w"]][0].height,
                             (920-14*(len(group)-1)) / (1.10*sum(widths)))
                slots = [width*factor*1.10+14 for width in widths]
                x = (1080-sum(slots))/2
                for i,(w,slot) in enumerate(zip(group,slots)):
                    first = round(w["s"]*FPS)
                    last = round(group[i+1]["s"]*FPS) if i+1<len(group) else min(end,round(w["e"]*FPS)+1)
                    active = first <= f < last
                    scale = bounce(f-first,last-first) if active else 1
                    bitmap = cache[w["w"]][int(active)]
                    tile = bitmap.resize(tuple(round(d*factor*scale) for d in bitmap.size),
                                         Image.Resampling.LANCZOS)
                    left = round(x+(slot-tile.width)/2)
                    top = round(1450-tile.height/2-60*(scale-1))
                    assert left >= 60 and left+tile.width <= 1020
                    frame.paste(tile,(left,top),tile)
                    x += slot
            encoder.stdin.write(frame.tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError("FFmpeg failed")
    print(OUT)


if __name__ == "__main__":
    main()
