#!/usr/bin/env python3
"""Generate Karaoke-style YouTube Shorts ASS subtitles from words.json.

- Displays 2-3 words per chunk in the lower-middle safe zone (MarginV=400).
- Highlights the currently spoken word in bright gold (#FFD700) with thick black outline.
- Auto-selects bold readable fonts (Fredoka -> Impact -> Arial Black).

Usage:
  python captions.py words.json [--out work/captions.ass] [--font AUTO] [--size 100] [--margin-v 400]
"""
import argparse
import json
import os
import re
from pathlib import Path

# ASS uses BGR hex: #FFD700 -> &H0000D7FF&
GOLD_ASS = "&H0000D7FF&"
WHITE_ASS = "&H00FFFFFF&"


def pick_font(requested: str) -> str:
    if requested and requested.upper() != "AUTO":
        return requested
    win_fonts = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts"
    candidates = [
        ("Fredoka", ["Fredoka-Bold.ttf", "Fredoka-SemiBold.ttf", "Fredoka.ttf"]),
        ("Impact", ["impact.ttf"]),
        ("Arial Black", ["ariblk.ttf"]),
    ]
    for name, files in candidates:
        if any((win_fonts / f).is_file() for f in files):
            return name
    return "Arial Black"


def fmt_ass_time(sec: float) -> str:
    cs = max(0, int(round(sec * 100)))
    h = cs // 360000
    m = (cs % 360000) // 6000
    s = (cs % 6000) // 100
    c = cs % 100
    return f"{h}:{m:02d}:{s:02d}.{c:02d}"


def group_words(words: list[dict], max_words: int = 3, max_chars: int = 18, max_gap: float = 0.30) -> list[list[dict]]:
    chunks: list[list[dict]] = []
    cur: list[dict] = []
    for i, w in enumerate(words):
        if cur and len(" ".join(x["w"] for x in cur+[w])) > max_chars:
            chunks.append(cur)
            cur = []
        cur.append(w)
        text_len = sum(len(x["w"]) for x in cur) + len(cur) - 1
        gap = (float(words[i + 1]["s"]) - float(w["e"])) if i + 1 < len(words) else 9.9
        ends_punct = bool(re.search(r"[.,!?;:…]$", w["w"]))
        if ends_punct or len(cur) >= max_words or text_len >= max_chars or gap >= max_gap:
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return chunks


def esc(text: str) -> str:
    return text.replace("\\", "\\\\").replace("{", "(").replace("}", ")")


def build_ass(words: list[dict], font: str, size: int, margin_v: int) -> str:
    chunks = group_words(words)
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,{font},{size},{WHITE_ASS},{GOLD_ASS},&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,9,3,2,60,60,{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    for ci, chunk in enumerate(chunks):
        next_chunk_start = float(chunks[ci + 1][0]["s"]) if ci + 1 < len(chunks) else None
        for wi, active in enumerate(chunk):
            start = float(active["s"])
            if wi + 1 < len(chunk):
                end = float(chunk[wi + 1]["s"])
            else:
                end = float(active["e"]) + 0.08
                if next_chunk_start is not None:
                    end = min(end, next_chunk_start)
            end = max(end, start + 0.01)

            parts = []
            for j, w in enumerate(chunk):
                tok = esc(w["w"])
                if j == wi:
                    parts.append(f"{{\\c{GOLD_ASS}\\fscx108\\fscy108\\t(0,65,\\fscx100\\fscy100)}}{tok}{{\\rDefault}}")
                else:
                    parts.append(tok)
            # Keep the PRIVATE stamp visible during the paybook close-up.
            offset = 510 if any(w["w"] == "Private." for w in chunk) else 0
            lines.append(f"Dialogue: 0,{fmt_ass_time(start)},{fmt_ass_time(end)},Default,,0,0,{offset},,{' '.join(parts)}\n")
    return "".join(lines)


def main() -> int:
    ap = argparse.ArgumentParser(description="Generate Karaoke Shorts ASS captions from words.json.")
    ap.add_argument("words", type=Path, help="Path to words.json")
    ap.add_argument("--out", type=Path, default=Path("work/captions.ass"), help="Output ASS path")
    ap.add_argument("--font", default="AUTO", help="Font name (default: AUTO -> Fredoka/Impact/Arial Black)")
    ap.add_argument("--size", type=int, default=100, help="Font size at 1080x1920 (default: 100)")
    ap.add_argument("--margin-v", type=int, default=400, help="Bottom margin in px (default: 400)")
    args = ap.parse_args()

    words = json.loads(args.words.read_text(encoding="utf-8"))
    font = pick_font(args.font)
    ass = build_ass(words, font, args.size, args.margin_v)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(ass, encoding="utf-8")
    print(f"OK wrote {args.out} (font={font}, size={args.size}, words={len(words)})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

