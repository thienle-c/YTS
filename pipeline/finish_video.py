"""Finish a Short from the project directory, using clean PCM for each AAC attempt."""
import argparse
import json
import re
import shutil
import subprocess
import time
from tempfile import TemporaryDirectory
from pathlib import Path

from video_qa import MAX_TP, TARGET_LUFS, levels, samples, verify, timebase


def engine_for(episode: int, override: str | None) -> str:
    """Resolve the approved rollout without changing legacy episode defaults."""
    return override or ("pycaps" if episode == 5 or episode >= 7 else "classic")


def ffmpeg_path() -> str:
    """Prefer the isolated binary but allow classic with system FFmpeg alone."""
    try:
        from imageio_ffmpeg import get_ffmpeg_exe
        return get_ffmpeg_exe()
    except ImportError:
        return shutil.which("ffmpeg") or "ffmpeg"


def master(ff: list[str], count: int, candidate: Path, fps: int = 30) -> None:
    """Retry from clean mono PCM only, retaining measurements for each attempt."""
    pan = "pan=stereo|c0=c0|c1=c0"
    source = Path("mix_raw.wav")
    raw = levels(ff, source, pan + ",")
    gain = TARGET_LUFS - raw["lufs"]
    ceiling = MAX_TP
    attempts = []
    for _ in range(4):
        filters = (f"{pan},volume={gain}dB,aresample=192000,"
                   f"alimiter=limit={10**(ceiling/20)}:level=false:latency=true,aresample=48000")
        subprocess.run(ff + ["-v", "error", "-i", str(source), "-af", filters,
                             "-t", str(count/fps), "-c:a", "pcm_s24le", "mix.wav"], check=True)
        pcm = levels(ff, Path("mix.wav"))
        subprocess.run(ff + ["-v", "error", "-i", "mix.wav", "-c:a", "aac",
                             "-b:a", "192k", str(candidate)], check=True)
        aac = levels(ff, candidate)
        attempts.append(dict(limiter_dbfs=ceiling, gain_db=gain, pcm=pcm, aac=aac))
        Path("work/audio_qa.json").write_text(json.dumps(
            dict(raw_stereo=raw, attempts=attempts), indent=2), encoding="utf-8")
        print(f"Limiter {ceiling:.2f} dBFS, PCM {pcm}, decoded AAC {aac}", flush=True)
        excess = aac["true_peak_dbtp"] - MAX_TP
        if excess <= 0 and abs(aac["lufs"] - TARGET_LUFS) <= 1:
            return
        if excess > 0:
            ceiling -= excess + 0.35
        if abs(aac["lufs"] - TARGET_LUFS) > 1:
            gain += TARGET_LUFS - aac["lufs"]
    raise RuntimeError("AAC outside -14 +/-1 LUFS or -1.5 dBTP after 4 attempts. See work/audio_qa.json")


def main() -> None:
    """Check AAC, render one caption layer, then check the actual MP4."""
    start = time.perf_counter()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("title")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--episode", type=int)
    mode.add_argument("--legacy", action="store_true", help="Use optional existing ASS")
    parser.add_argument("--caption-engine", choices=["pycaps", "classic"])
    args = parser.parse_args()
    if (args.episode is not None and args.episode < 1) or not re.fullmatch(r"[\w -]+", args.title):
        parser.error("Use a positive episode and a simple title or slug")
    if args.legacy and args.caption_engine:
        parser.error("--caption-engine requires --episode")
    engine = "legacy" if args.legacy else engine_for(args.episode, args.caption_engine)
    if engine == "pycaps":
        try:
            from pycaps_frames import render
        except ImportError as exc:
            parser.error(f"PyCaps unavailable: {exc}. Check kit files and PyCaps 0.3.0, Pillow, Playwright and Chrome.")
    elif engine == "classic":
        import captions
    print(f"Caption engine: {engine}", flush=True)
    ff = [ffmpeg_path(), "-nostdin", "-hide_banner", "-nostats", "-xerror", "-y"]
    out = Path("out")
    out.mkdir(exist_ok=True)
    target = out / (args.title.replace(" ", "-") + ".mp4")
    metadata = Path("work/phrases.json")
    if args.legacy:
        metadata.parent.mkdir(exist_ok=True)
    required = ["mix_raw.wav"] + ([] if args.legacy else [str(metadata), "words.json"])
    for name in required:
        if not Path(name).is_file():
            parser.error(f"{engine}: missing {name}")
    timing = json.loads(metadata.read_text(encoding="utf-8-sig")) if metadata.exists() else {}
    fps = 30
    if "schema_version" in timing:
        fps, count = timebase(timing)
    elif "frames30" in timing:
        count = timing["frames30"]
    elif args.legacy:
        count = len(list(Path("frames").glob("f[0-9][0-9][0-9][0-9].jpg")))
    else:
        parser.error(f"{engine}: missing frames30 in {metadata}")
    sheet = samples(count, timing)
    if sheet["estimated"]:
        print(f"Estimated markers: {sheet}", flush=True)
    for n in range(count):
        if not Path(f"frames/f{n:04}.jpg").is_file():
            parser.error(f"Missing frame frames/f{n:04}.jpg")
    if not args.legacy:
        words = json.loads(Path("words.json").read_text(encoding="utf-8-sig"))
        if not words or any(not w["w"].strip() or not 0 <= w["s"] < w["e"]
                            or round(w["s"] * fps) >= count for w in words):
            parser.error(f"{engine}: empty or out-of-range captions in words.json")
    with TemporaryDirectory(prefix="aac-", dir="work") as folder:
        candidate = Path(folder) / "approved.m4a"
        master(ff, count, candidate, fps)
        tmp = target.with_suffix(".partial.mp4")
        cmd = ff + ["-v", "error"]
        if engine == "pycaps":
            cmd += ["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(fps), "-i", "pipe:0"]
        else:
            if engine == "classic":
                ass = captions.build_ass(words, "Impact", 100, 400)
                Path("work/captions.ass").write_text(ass, encoding="utf-8")
            cmd += ["-framerate", str(fps), "-i", "frames/f%04d.jpg"]
        cmd += ["-i", str(candidate), "-map", "0:v:0", "-map", "1:a:0"]
        if engine == "classic" or (args.legacy and Path("work/captions.ass").is_file()):
            cmd += ["-vf", "ass=work/captions.ass"]
        cmd += ["-t", str(count/fps), "-c:v", "libx264", "-threads", "8", "-preset", "slow",
                "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "copy",
                "-movflags", "+faststart", str(tmp)]
        tick = time.perf_counter()
        if engine == "pycaps":
            with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
                render(words, count, proc.stdin, fps)
                proc.stdin.close()
                if proc.wait():
                    raise subprocess.CalledProcessError(proc.returncode, cmd)
        else:
            subprocess.run(cmd, check=True)
        elapsed = time.perf_counter()-tick
    verify(ff, tmp, count, timing)
    tmp.replace(target)
    print(f"{target}: {count} frames, render+encode {elapsed:.2f}s, total {time.perf_counter()-start:.2f}s")


if __name__ == "__main__":
    main()
