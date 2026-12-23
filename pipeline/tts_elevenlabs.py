#!/usr/bin/env python3
"""Standalone ElevenLabs TTS with word timestamps for Stickman Skill.

Mirrors the API flow of animation-engine/engine/voice/__init__.py, adding:
- Default Vietnamese-friendly model: eleven_flash_v2_5 (override via ELEVENLABS_MODEL_ID or --model)
- Default voice settings per SKILL.md: speed=1.05, stability=0.5
- Optional direct conversion of words.json -> work/phrases.json

Environment variables (loaded from .env without printing secrets):
  ELEVENLABS_API_KEY   (required for API calls)
  ELEVENLABS_VOICE_ID  (required unless --voice is passed)
  ELEVENLABS_MODEL_ID  (optional, default: eleven_flash_v2_5)

Usage:
  python tts_elevenlabs.py script.txt [--out .] [--work work] [--voice ID] [--model MODEL] [--speed 1.05] [--stability 0.5]
  python tts_elevenlabs.py --convert-only words.json --out work/phrases.json [--audio voice.mp3]
"""
from __future__ import annotations

import argparse
import base64
import json
import math
import os
import re
import shutil
import subprocess
import sys
from http.client import HTTPSConnection
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import quote

DEFAULT_MODEL = "eleven_flash_v2_5"
DEFAULT_SPEED = 1.12
DEFAULT_STABILITY = 0.35
DEFAULT_SIMILARITY_BOOST = 0.80
DEFAULT_STYLE = 0.35
DEFAULT_OUTRO_PAD = 1.0
FALLBACK_VOICE_MODELS = {"eleven_flash_v2_5", "eleven_multilingual_v2"}
PHRASE_END_RE = re.compile(r'[,.;:!?…]+["”\'»)\]]*$')


def _load_env_file(path: Path) -> None:
    """Minimal .env loader (no extra dependency required). Never overwrites existing env vars."""
    if not path.is_file():
        return
    for raw in path.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if k and k not in os.environ:
            os.environ[k] = v


def load_env(extra_dirs: list[Path] | None = None) -> None:
    candidates: list[Path] = []
    if extra_dirs:
        candidates.extend(extra_dirs)
    candidates.extend([
        Path.cwd(),
        Path(__file__).resolve().parent,
        next((p for p in Path(__file__).resolve().parents if (p/"config/project.json").is_file()), Path.cwd()),
    ])
    seen: set[Path] = set()
    for d in candidates:
        env_path = (d / ".env").resolve()
        if env_path in seen:
            continue
        seen.add(env_path)
        try:
            from dotenv import load_dotenv  # type: ignore
            if env_path.is_file():
                load_dotenv(env_path, override=False)
        except ImportError:
            _load_env_file(env_path)


def _api(path: str, token: str, payload: dict | None = None, content_type: str = "application/json") -> dict:
    if not token:
        raise ValueError("Missing ELEVENLABS_API_KEY. Set it in .env or environment variables.")
    conn = HTTPSConnection("api.elevenlabs.io", timeout=120)
    try:
        conn.request(
            "GET" if payload is None else "POST",
            "/v1/" + path,
            body=json.dumps(payload) if isinstance(payload, dict) else payload,
            headers={"xi-api-key": token, "Content-Type": content_type},
        )
        response = conn.getresponse()
        if response.status != 200:
            raise RuntimeError(f"ElevenLabs returned HTTP {response.status} {response.reason}")
        return json.load(response)
    finally:
        conn.close()


def validate_words(words: list[dict]) -> list[dict]:
    if not isinstance(words, list):
        raise ValueError("Expected a JSON array of words")
    last = 0.0
    for w in words:
        if (
            not isinstance(w, dict)
            or not isinstance(w.get("w"), str)
            or not w["w"].strip()
            or any(not isinstance(w.get(k), (float, int)) for k in ("s", "e"))
            or not last <= float(w["s"]) <= float(w["e"])
            or not math.isfinite(float(w["e"]))
        ):
            raise ValueError(f"Invalid word timing at {last:.3f}s")
        last = float(w["e"])
    return words


def alignment_to_words(alignment: dict) -> list[dict]:
    words: list[dict] = []
    current: dict | None = None
    for c, s, e in zip(
        alignment["characters"],
        alignment["character_start_times_seconds"],
        alignment["character_end_times_seconds"],
        strict=True,
    ):
        if c.isspace():
            current = None
        elif c:
            if current is None:
                current = {"w": "", "s": round(float(s), 3), "e": round(float(e), 3)}
                words.append(current)
            current["w"] += c
            current["e"] = round(float(e), 3)
    if not words:
        raise ValueError("Voice response has no word times")
    return validate_words(words)


def audio_duration(audio_path: Path | None, words: list[dict]) -> float:
    if audio_path and audio_path.is_file() and shutil.which("ffprobe"):
        res = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(audio_path)],
            capture_output=True,
            text=True,
        )
        if res.returncode == 0 and res.stdout.strip():
            return float(res.stdout.strip())
    return float(words[-1]["e"]) if words else 0.0


def words_to_phrases(
    words: list[dict],
    audio_path: Path | None = None,
    source: str = "elevenlabs",
    gap_split: float = 0.28,
    outro_pad: float = DEFAULT_OUTRO_PAD,
) -> dict:
    """Convert words.json array into the exact work/phrases.json schema of timing.py (+ outro_pad)."""
    words = validate_words(words)
    phrases: list[dict] = []
    cur: list[dict] = []
    for idx, w in enumerate(words):
        cur.append(w)
        next_gap = (float(words[idx + 1]["s"]) - float(w["e"])) if idx + 1 < len(words) else 0.0
        if PHRASE_END_RE.search(w["w"]) or next_gap >= gap_split:
            phrases.append({
                "text": " ".join(x["w"] for x in cur),
                "s": round(float(cur[0]["s"]), 3),
                "e": round(float(cur[-1]["e"]), 3),
            })
            cur = []
    if cur:
        phrases.append({
            "text": " ".join(x["w"] for x in cur),
            "s": round(float(cur[0]["s"]), 3),
            "e": round(float(cur[-1]["e"]), 3),
        })

    segments: list[list[float]] = []
    for w in words:
        s, e = round(float(w["s"]), 3), round(float(w["e"]), 3)
        if not segments or s - segments[-1][1] > 0.12:
            segments.append([s, e])
        else:
            segments[-1][1] = e

    pad = max(0.0, float(outro_pad))
    speech_dur = round(audio_duration(audio_path, words), 3)
    total_dur = round(speech_dur + pad, 3)
    return {
        "speech_duration": speech_dur,
        "outro_pad": round(pad, 3),
        "duration": total_dur,
        "frames30": int(round(total_dur * 30)),
        "source": source,
        "segments": segments,
        "phrases": phrases,
    }


def _write_atomic(folder: Path, files: dict[str, bytes]) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=folder) as temp:
        tmp = Path(temp)
        for name, content in files.items():
            (tmp / name).write_bytes(content)
        for name in files:
            (tmp / name).replace(folder / name)


def synthesize(
    text: str,
    out_dir: Path,
    voice: str,
    model: str = DEFAULT_MODEL,
    speed: float = DEFAULT_SPEED,
    stability: float = DEFAULT_STABILITY,
    similarity_boost: float = DEFAULT_SIMILARITY_BOOST,
    style: float = DEFAULT_STYLE,
    outro_pad: float = DEFAULT_OUTRO_PAD,
    work_dir: Path | None = None,
) -> tuple[Path, Path, Path | None]:
    if not text.strip():
        raise ValueError("Script text is empty.")
    if not voice.strip():
        raise ValueError("Missing ELEVENLABS_VOICE_ID. Set it in .env or pass --voice <voice_id>.")
    if not 0.7 <= speed <= 1.2:
        raise ValueError("speed must be between 0.7 and 1.2.")
    if not 0.0 <= stability <= 1.0:
        raise ValueError("stability must be between 0.0 and 1.0.")
    if not 0.0 <= similarity_boost <= 1.0:
        raise ValueError("similarity_boost must be between 0.0 and 1.0.")
    if not 0.0 <= style <= 1.0:
        raise ValueError("style must be between 0.0 and 1.0.")

    token = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not token:
        raise ValueError("Missing ELEVENLABS_API_KEY. Set it in .env (never commit .env).")

    payload = {
        "text": text,
        "model_id": model,
        "voice_settings": {
            "speed": speed,
            "stability": stability,
            "similarity_boost": similarity_boost,
            "style": style,
        },
    }
    data = _api(f"text-to-speech/{quote(voice, safe='')}/with-timestamps", token, payload)
    alignment = data.get("alignment") or data.get("normalized_alignment")
    if not alignment:
        raise ValueError("ElevenLabs response did not include character alignment.")
    words = alignment_to_words(alignment)
    audio = base64.b64decode(data["audio_base64"], validate=True)
    if not audio:
        raise ValueError("ElevenLabs returned empty audio.")

    _write_atomic(
        out_dir,
        {
            "voice.mp3": audio,
            "words.json": json.dumps(words, ensure_ascii=False, indent=2).encode("utf-8"),
        },
    )
    voice_path = out_dir / "voice.mp3"
    words_path = out_dir / "words.json"

    phrases_path: Path | None = None
    if work_dir is not None:
        phrases_obj = words_to_phrases(words, voice_path, source=f"elevenlabs ({model})", outro_pad=outro_pad)
        _write_atomic(
            work_dir,
            {
                "words.json": json.dumps(words, ensure_ascii=False, indent=2).encode("utf-8"),
                "phrases.json": json.dumps(phrases_obj, ensure_ascii=False, indent=2).encode("utf-8"),
            },
        )
        phrases_path = work_dir / "phrases.json"

    print(
        f"OK: {len(words)} words, speech={words[-1]['e']:.3f}s, outro_pad={outro_pad:.2f}s, "
        f"model={model}, speed={speed}, stability={stability}, sim={similarity_boost}, style={style}"
    )
    return voice_path, words_path, phrases_path


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate voice.mp3 + words.json via ElevenLabs with word timestamps.")
    parser.add_argument("script", nargs="?", type=Path, help="Path to script.txt")
    parser.add_argument("--out", type=Path, default=Path("."), help="Output directory for voice.mp3 & words.json (or file path with --convert-only)")
    parser.add_argument("--work", type=Path, default=None, help="If set, also writes work/phrases.json and work/words.json here")
    parser.add_argument("--voice", default=None, help="ElevenLabs voice ID (overrides ELEVENLABS_VOICE_ID)")
    parser.add_argument("--model", default=None, help=f"ElevenLabs model ID (default: {DEFAULT_MODEL}, supports eleven_multilingual_v2)")
    parser.add_argument("--speed", type=float, default=DEFAULT_SPEED, help=f"Voice speed 0.7-1.2 (default: {DEFAULT_SPEED})")
    parser.add_argument("--stability", type=float, default=DEFAULT_STABILITY, help=f"Voice stability 0.0-1.0 (default: {DEFAULT_STABILITY})")
    parser.add_argument("--similarity-boost", type=float, default=DEFAULT_SIMILARITY_BOOST, help=f"Similarity boost 0.0-1.0 (default: {DEFAULT_SIMILARITY_BOOST})")
    parser.add_argument("--style", type=float, default=DEFAULT_STYLE, help=f"Style exaggeration 0.0-1.0 (default: {DEFAULT_STYLE})")
    parser.add_argument("--outro-pad", type=float, default=DEFAULT_OUTRO_PAD, help=f"Extra seconds added after final word (default: {DEFAULT_OUTRO_PAD}s)")
    parser.add_argument("--convert-only", type=Path, default=None, help="Convert an existing words.json to phrases.json without calling the API")
    parser.add_argument("--audio", type=Path, default=None, help="Optional voice.mp3 used to measure exact duration in --convert-only mode")
    args = parser.parse_args()

    extra = [args.out.resolve() if args.out.is_dir() else args.out.resolve().parent]
    load_env(extra)

    if args.convert_only:
        words = json.loads(args.convert_only.read_text(encoding="utf-8"))
        out_file = args.out if args.out.suffix.lower() == ".json" else (args.out / "phrases.json")
        phrases_obj = words_to_phrases(words, args.audio, source="elevenlabs", outro_pad=args.outro_pad)
        _write_atomic(out_file.parent, {out_file.name: json.dumps(phrases_obj, ensure_ascii=False, indent=2).encode("utf-8")})
        print(f"OK: {len(phrases_obj['phrases'])} phrases, speech={phrases_obj['speech_duration']:.3f}s, total={phrases_obj['duration']:.3f}s ({phrases_obj['frames30']}f) -> {out_file}")
        return 0

    if not args.script:
        parser.error("script.txt is required unless --convert-only is used.")
    text = args.script.read_text(encoding="utf-8-sig")
    voice = (args.voice or os.environ.get("ELEVENLABS_VOICE_ID", "")).strip()
    model = (args.model or os.environ.get("ELEVENLABS_MODEL_ID", "") or DEFAULT_MODEL).strip()
    work_dir = args.work
    synthesize(
        text,
        args.out,
        voice,
        model=model,
        speed=args.speed,
        stability=args.stability,
        similarity_boost=args.similarity_boost,
        style=args.style,
        outro_pad=args.outro_pad,
        work_dir=work_dir,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

