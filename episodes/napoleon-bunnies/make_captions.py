"""Generate burn-in ASS subtitles from words.json for 1080x1920 YouTube Shorts."""
import json
import re
from pathlib import Path

WORDS_PATH = Path("words.json")
OUT_PATH = Path("work/captions.ass")


def fmt_ass_time(sec: float) -> str:
    cs = max(0, int(round(sec * 100)))
    h = cs // 360000
    m = (cs % 360000) // 6000
    s = (cs % 6000) // 100
    c = cs % 100
    return f"{h}:{m:02d}:{s:02d}.{c:02d}"


def group_words(words: list[dict], max_words: int = 3, max_chars: int = 20, max_gap: float = 0.32) -> list[dict]:
    chunks = []
    cur = []
    for i, w in enumerate(words):
        cur.append(w)
        text_len = sum(len(x["w"]) for x in cur) + len(cur) - 1
        gap = (words[i + 1]["s"] - w["e"]) if i + 1 < len(words) else 9.9
        ends_punct = bool(re.search(r"[.,!?;:]$", w["w"]))
        if ends_punct or len(cur) >= max_words or text_len >= max_chars or gap >= max_gap:
            chunks.append({
                "text": " ".join(x["w"] for x in cur),
                "s": float(cur[0]["s"]),
                "e": float(cur[-1]["e"]),
            })
            cur = []
    if cur:
        chunks.append({
            "text": " ".join(x["w"] for x in cur),
            "s": float(cur[0]["s"]),
            "e": float(cur[-1]["e"]),
        })
    return chunks


def main() -> int:
    words = json.loads(WORDS_PATH.read_text(encoding="utf-8"))
    chunks = group_words(words)

    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial Black,72,&H00FFFFFF,&H0000FFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,7,3,2,70,70,400,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    for i, ch in enumerate(chunks):
        start = ch["s"]
        end = ch["e"] + 0.08
        if i + 1 < len(chunks):
            end = min(end, chunks[i + 1]["s"])
        end = max(end, start + 0.12)
        txt = ch["text"].replace("{", "(").replace("}", ")")
        lines.append(f"Dialogue: 0,{fmt_ass_time(start)},{fmt_ass_time(end)},Default,,0,0,0,,{{\\fscx106\\fscy106\\t(0,70,\\fscx100\\fscy100)}}{txt}\n")

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text("".join(lines), encoding="utf-8")
    print(f"OK wrote {OUT_PATH} ({len(chunks)} caption chunks from {len(words)} words)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

