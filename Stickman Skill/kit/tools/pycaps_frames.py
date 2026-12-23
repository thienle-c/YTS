"""Local PyCaps 0.3.0 renderer, producing only clean RGB frames for FFmpeg."""
import math
from pathlib import Path
from typing import BinaryIO
from importlib.metadata import version

from captions import group_words
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
from pycaps import CssSubtitleRenderer
from pycaps.common import Line, Segment, Word, ElementState as State

FPS = 30
WIDTH, HEIGHT = 1080, 1920
MAX_WIDTH = 876
MAX_CHARS = 20
GAP = 14
PEAK = 1.10
BOTTOM_Y, LINE_STEP = 1410, 134
CSS = """
.word {transform-origin: 50% 50%; font: 100px/1.25 Impact, 'Arial Black', sans-serif; color:white;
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
        # Capture individual tokens on a wide transparent stage before fitting.
        renderer.open(max(WIDTH, 120 * max(len(w["w"]) for w in words)), HEIGHT)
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


def bounce(age: int, length: int, fps: int = FPS) -> float:
    """Ease through a small compression, peak and rest on sampled frames."""
    if length < 3:
        return 1.04 if age == 0 else 1
    u = min(1, age / min(.2*fps, length - 1))
    peak = 0.333333333333 if length >= .2*fps else 0.45
    if u < peak:
        return 0.96 + 0.14 * math.sin(math.pi * u / (2 * peak))
    return 1 + 0.10 * ((1 + math.cos(math.pi * (u - peak) / (1 - peak))) / 2)


def wrap(group: list[dict]) -> list[list[dict]]:
    """Break before overflow, preserving original words, punctuation and timing."""
    rows = []
    line = []
    length = 0
    for word in group:
        size = len(word["w"])
        if line and length + 1 + size > MAX_CHARS:
            rows.append(line)
            line, length = [], 0
        length += size + int(bool(line))
        line.append(word)
    if line:
        rows.append(line)
    return rows


def caption_groups(words: list[dict], fps: int = FPS) -> list[tuple[int, int, list[list[dict]]]]:
    """Keep classic phrase boundaries, limiting each PyCaps block to two rows."""
    blocks = []
    for group in group_words(words):
        rows = wrap(group)
        blocks.extend(rows[i:i + 2] for i in range(0, len(rows), 2))
    groups = []
    for i, rows in enumerate(blocks):
        start = round(rows[0][0]["s"] * fps)
        stop = round((rows[-1][-1]["e"] + .18) * fps)
        if i + 1 < len(blocks):
            stop = min(stop, round(blocks[i+1][0][0]["s"] * fps))
        groups.append((start, stop, rows))
    return groups


def draw_caption(frame: Image.Image, f: int, end: int, rows: list[list[dict]],
                 cache: dict[str, list[Image.Image]], fps: int = FPS) -> list[tuple[int, int, int, int]]:
    """Center visible ink per row. Budget both glyph states at maximum bounce."""
    words = [w for row in rows for w in row]
    starts = [round(w["s"] * fps) for w in words]
    starts.append(min(end, round(words[-1]["e"] * fps) + 1))
    index = 0
    boxes = []
    for r, row in enumerate(rows):
        pairs = [cache[w["w"]] for w in row]
        widths = [max(im.width for im in pair) for pair in pairs]
        # Reserve a pixel per tile for rounding. Never put a gap after the last tile.
        budget = MAX_WIDTH - GAP * (len(row) - 1) - len(row)
        factor = min(157 / pairs[0][0].height, budget / (PEAK * sum(widths)))
        cy = BOTTOM_Y - LINE_STEP * (len(rows) - 1 - r)
        tiles = []
        cursor = 0
        for pair, width in zip(pairs, widths):
            first, last = starts[index:index + 2]
            active = first <= f < last
            scale = bounce(f - first, last - first, fps) if active else 1.
            bitmap = pair[int(active)]
            size = tuple(max(1, round(d * factor * scale)) for d in bitmap.size)
            tile = bitmap.resize(size, Image.Resampling.LANCZOS)
            slot = math.ceil(width * factor * PEAK)
            x = cursor + (slot - tile.width) // 2
            y = round(cy - tile.height / 2 - 60 * (scale - 1))
            tiles.append((tile, x, y))
            cursor += slot + GAP
            index += 1
        # The CSS stage captures only glyphs. Pillow does the real centered scaling.
        left = tiles[0][1]
        right = tiles[-1][1] + tiles[-1][0].width
        offset = (WIDTH - (right - left)) // 2 - left
        if right - left > MAX_WIDTH:
            raise ValueError(f"Caption overflow at frame {f}")
        top, bottom = HEIGHT, 0
        for tile, x, y in tiles:
            ink = tile.getbbox()
            top, bottom = min(top, y + ink[1]), max(bottom, y + ink[3])
            frame.paste(tile, (x + offset, y), tile)
        boxes.append((left + offset, top, right + offset, bottom))
    return boxes


def render(words: list[dict], count: int, pipe: BinaryIO, fps: int = FPS) -> None:
    """Composite the active caption block onto each clean source frame."""
    if version("pycaps") != "0.3.0":
        raise RuntimeError("Expected francozanardi/pycaps 0.3.0")
    groups = caption_groups(words, fps)
    if not any(0 <= begin < min(end, count) for begin, end, _ in groups):
        raise ValueError("PyCaps: no visible caption frames")
    try:
        cache = glyphs(words)
    except Exception as exc:
        raise RuntimeError(f"PyCaps glyph generation failed. Check Playwright and Chrome: {exc}") from exc
    verified = set()
    for f in range(count):
        with Image.open(Path.cwd()/"frames"/f"f{f:04}.jpg") as src:
            frame = src.convert("RGB")
        if frame.size != (WIDTH, HEIGHT):
            raise ValueError(f"Invalid resolution at frame {f}")
        for begin, end, rows in groups:
            if begin <= f < end:
                original = frame.copy() if begin not in verified else None
                if not draw_caption(frame, f, end, rows, cache, fps):
                    raise RuntimeError(f"PyCaps: empty caption at frame {f}")
                if original is not None:
                    if not ImageChops.difference(frame, original).getbbox():
                        raise RuntimeError(f"PyCaps: no visible change at frame {f}")
                    verified.add(begin)
                break
        pipe.write(frame.tobytes())
    if len(verified) != len(groups):
        raise RuntimeError("PyCaps: some caption blocks were never displayed")
