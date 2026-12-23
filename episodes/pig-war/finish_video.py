"""Finish a Short from the project directory, with a single audio encode."""
import argparse
import json
import re
import shutil
import subprocess
import time
from pathlib import Path

import captions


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


def measure(log: str) -> float:
    """Read FFmpeg's integrated EBU R128 summary."""
    return float(re.findall(r"I:\s+(-?\d+(?:\.\d+)?) LUFS", log)[-1])


def main() -> None:
    """Master once, render one caption layer, then check the actual MP4."""
    start = time.perf_counter()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("title")
    parser.add_argument("--episode", type=int, required=True)
    parser.add_argument("--caption-engine", choices=["pycaps", "classic"])
    args = parser.parse_args()
    if args.episode < 1 or not re.fullmatch(r"[\w -]+", args.title):
        parser.error("Use a positive episode and a simple title or slug")
    engine = engine_for(args.episode, args.caption_engine)
    print(f"Caption engine: {engine}", flush=True)
    ff = [ffmpeg_path(), "-nostdin", "-hide_banner", "-nostats", "-xerror", "-y"]
    out = Path("out")
    out.mkdir(exist_ok=True)
    target = out / (args.title.replace(" ", "-") + ".mp4")
    count = int(json.loads(Path("work/phrases.json").read_text(encoding="utf-8-sig"))["frames30"])
    words = json.loads(Path("words.json").read_text(encoding="utf-8-sig"))
    if not words or count < 1 or any(not Path(f"frames/f{n:04}.jpg").is_file() for n in range(count)):
        raise ValueError("Missing timing or clean frames")
    # mix.py produces mono PCM. Apply the same stereo gain and limiter for both paths.
    pan = "pan=stereo|c0=c0|c1=c0"
    raw = ff + ["-i", "mix_raw.wav", "-af"]
    pre = subprocess.run(raw + [pan+",ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, check=True)
    gain = -14 - measure(pre.stderr.decode(errors="replace"))
    filters = (f"{pan},volume={gain}dB,aresample=192000,"
               "alimiter=limit=0.8414:level=false:latency=true,aresample=48000")
    subprocess.run(raw + [filters, "-v", "error", "-c:a", "pcm_s24le", "mix.wav"], check=True)
    tmp = target.with_suffix(".partial.mp4")
    cmd = ff + ["-v", "error"]
    if engine == "pycaps":
        from pycaps_frames import render
        cmd += ["-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", "30", "-i", "pipe:0"]
    else:
        ass = captions.build_ass(words, "Impact", 100, 400)
        Path("work/captions.ass").write_text(ass, encoding="utf-8")
        cmd += ["-framerate", "30", "-i", "frames/f%04d.jpg"]
    cmd += ["-i", "mix.wav", "-map", "0:v:0", "-map", "1:a:0"]
    if engine == "classic":
        cmd += ["-vf", "ass=work/captions.ass"]
    cmd += ["-t", str(count/30), "-c:v", "libx264", "-threads", "8", "-preset", "slow",
            "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart", str(tmp)]
    tick = time.perf_counter()
    if engine == "pycaps":
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
            render(words, count, proc.stdin)
            proc.stdin.close()
            if proc.wait():
                raise subprocess.CalledProcessError(proc.returncode, cmd)
    else:
        subprocess.run(cmd, check=True)
    elapsed = time.perf_counter()-tick
    qa = subprocess.run(ff + ["-i", str(tmp), "-vf", "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05",
                              "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, check=True)
    log = qa.stderr.decode(errors="replace")
    Path("work/qa.log").write_text(log, encoding="utf-8")
    loudness = measure(log)
    if (not re.search(rf"frame=\s*{count}\s", log) or "1080x1920" not in log
            or "freeze_start" in log or "black_start" in log or abs(loudness+14) > 1):
        raise RuntimeError("Check frame count, resolution, freeze, black or LUFS in work/qa.log")
    subprocess.run(ff + ["-v", "error", "-i", str(tmp), "-vf",
                         f"fps={40*30/count},scale=180:320,tile=10x4", "-frames:v", "1",
                         "-update", "1", "out/qa_sheet.jpg"], check=True)
    tmp.replace(target)
    print(f"{target}: {count} frames, {loudness} LUFS, render+encode {elapsed:.2f}s, total {time.perf_counter()-start:.2f}s")


if __name__ == "__main__":
    main()
