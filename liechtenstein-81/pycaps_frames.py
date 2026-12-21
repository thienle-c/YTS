"""Local PyCaps 0.3.0 renderer, producing only clean RGB frames for FFmpeg."""
import math
from time import perf_counter
from pathlib import Path
from typing import BinaryIO
from importlib.metadata import version

from captions import group_words
from PIL import Image
from playwright.sync_api import sync_playwright
from pycaps import CssSubtitleRenderer
from pycaps.common import Line, Segment, Word, ElementState as State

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


def render(words: list[dict], count: int, pipe: BinaryIO) -> None:
    """Lay out fixed word slots once per group and animate only the active word."""
    if version("pycaps") != "0.3.0":
        raise RuntimeError("Expected francozanardi/pycaps 0.3.0")
    started = perf_counter()
    cache = glyphs(words)
    glyph_seconds = perf_counter() - started
    paste_seconds = 0.0
    seen = set()
    bounds = []
    print(f"PyCaps: {len(cache)} unique words, {glyph_seconds:.2f}s for glyphs", flush=True)
    groups = []
    chunks = group_words(words)
    for k, group in enumerate(chunks):
        start = round(group[0]["s"] * FPS)
        stop = round((group[-1]["e"] + .18)*FPS)
        if k+1 < len(chunks):
            stop = min(stop, round(chunks[k+1][0]["s"]*FPS))
        groups.append((start, stop, group))
    for f in range(count):
        with Image.open(Path.cwd()/"frames"/f"f{f:04}.jpg") as src:
            frame = src.convert("RGB")
        if frame.size != (1080, 1920):
            raise ValueError(f"Invalid resolution at frame {f}")
        before = perf_counter()
        boxes = []
        for begin, end, group in groups:
            if not begin <= f < end:
                continue
            widths = [cache[w["w"]][0].width for w in group]
            factor = min(157/cache[group[0]["w"]][0].height,
                         (820-14*(len(group)-1)) / (1.10*sum(widths)))
            slots = [width*factor*1.10+14 for width in widths]
            x = (1020-sum(slots))/2
            for i,(w,slot) in enumerate(zip(group,slots)):
                first = round(w["s"]*FPS)
                last = round(group[i+1]["s"]*FPS) if i+1<len(group) else min(end,round(w["e"]*FPS)+1)
                active = first <= f < last
                if active:
                    seen.add(w["s"])
                scale = bounce(f-first,last-first) if active else 1
                bitmap = cache[w["w"]][int(active)]
                tile = bitmap.resize(tuple(round(d*factor*scale) for d in bitmap.size),
                                     Image.Resampling.LANCZOS)
                left = round(x+(slot-tile.width)/2)
                top = round(1410-tile.height/2-60*(scale-1))
                assert left >= 94 and left+tile.width <= 926
                x0,y0,x1,y1 = tile.getbbox()
                boxes.append((left+x0,top+y0,left+x1,top+y1))
                assert 1300 <= top+y0 and top+y1 <= 1490
                frame.paste(tile,(left,top),tile)
                x += slot
        if boxes:
            bounds.append((f,min(b[0] for b in boxes),min(b[1] for b in boxes),
                           max(b[2] for b in boxes),max(b[3] for b in boxes)))
        paste_seconds += perf_counter() - before
        pipe.write(frame.tobytes())
    Path("work/caption_bounds.csv").write_text("frame,left,top,right,bottom\n"+"".join(
        ",".join(map(str, row))+"\n" for row in bounds))
    assert len(seen) == len(words)
    print(f"PyCaps: {len(seen)} active words, glyphs {glyph_seconds:.2f}s, layout and paste {paste_seconds:.2f}s, total caption work {glyph_seconds+paste_seconds:.2f}s", flush=True)