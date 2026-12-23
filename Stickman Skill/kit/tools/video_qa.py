"""Verify decoded streams and sample the entire Short before publishing."""
import json
import math
import re
import subprocess
from pathlib import Path


TARGET_LUFS = -14.0
MAX_TP = -1.5


def levels(ff: list[str], source: Path, filters: str = "") -> dict[str, float]:
    """Read loudnorm input metrics at 0.01 dB resolution, discarding its output."""
    result = subprocess.run(ff + ["-i", str(source), "-map", "0:a:0", "-af",
        filters + "loudnorm=I=-14:TP=-1.5:print_format=json", "-f", "null", "-"],
        check=True, capture_output=True)
    match = re.search(rb'\{\s*"input_i".*?\}', result.stderr, re.S)
    if not match:
        raise RuntimeError(f"Missing FFmpeg loudness report for {source}")
    data = json.loads(match[0])
    metrics = {"lufs": float(data["input_i"]), "true_peak_dbtp": float(data["input_tp"])}
    if not all(math.isfinite(v) for v in metrics.values()):
        raise RuntimeError(f"Unmeasurable audio in {source}")
    return metrics


def timebase(timing: dict) -> tuple[int, int]:
    """Resolve native metadata. Legacy markers remain in 30 Hz units."""
    if timing.get("schema_version", 1) == 1:
        return 30, timing["frames30"]
    if timing.get("schema_version") != 2:
        raise ValueError("unsupported timing schema")
    fps = timing["fps"]
    count = timing["frame_count"]
    if type(fps) is not int or fps not in (24, 30, 60) or type(count) is not int or count <= 0:
        raise ValueError("invalid fps or frame_count")
    if timing.get("timebase") != f"1/{fps}" or abs(count/fps-timing["duration_seconds"]) > 1e-7:
        raise ValueError("duration/timebase mismatch")
    return fps, count


def convert_legacy(data: dict, fps: int) -> dict:
    """Express legacy cuts in native frames without touching word times."""
    seconds = data["frames30"]/30
    result = dict(data, schema_version=2, fps=fps, frame_count=round(seconds*fps),
                  duration_seconds=seconds, timebase=f"1/{fps}")
    for key in ("twist_frame", "outro_frame"):
        if key in data:
            result[key] = round(data[key]*fps/30)
    timebase(result)
    samples(result["frame_count"], result)
    return result


def samples(count: int, timing: dict) -> dict:
    """Prefer explicit zero-based story markers over last-phrase estimates."""
    if type(count) is not int or count <= 0:
        raise ValueError("frames30 must be a positive integer")
    for key in ("twist_frame", "outro_frame"):
        if key in timing and (type(timing[key]) is not int or not 0 <= timing[key] < count):
            raise ValueError(f"Expected integer 0 <= {key} < frames30")
    last = count - 1
    phrases = timing.get("phrases") or []
    fps = timebase(timing)[0] if "schema_version" in timing else 30
    speech = timing.get("speech_duration", count / fps - timing.get("outro_pad", 1))
    if phrases and "speech_duration" not in timing:
        speech = max(speech, phrases[-1].get("e", phrases[-1]["s"]))
    outro = timing.get("outro_frame", max(0, min(last, round(speech * fps))))
    if "outro_frame" not in timing:
        outro = max(outro, timing.get("twist_frame", 0))
    estimate = round(phrases[-1]["s"] * fps) if phrases else round(outro * .9)
    twist = timing.get("twist_frame", max(0, min(outro, estimate)))
    if not (isinstance(twist, int) and isinstance(outro, int) and 0 <= twist <= outro <= last):
        raise ValueError("Expected 0 <= twist_frame <= outro_frame < frames30")
    chosen = {0, last, twist, outro, (outro + last) // 2}
    while len(chosen) < min(40, count):
        ordered = sorted(chosen)
        a, b = max(zip(ordered, ordered[1:]), key=lambda ab: ab[1] - ab[0])
        chosen.add((a + b) // 2)
    return {"frames": sorted(chosen), "twist": twist, "outro": outro,
            "estimated": [k for k in ("twist_frame", "outro_frame") if k not in timing]}


def verify(ff: list[str], video: Path, count: int, timing: dict) -> None:
    """Check decoded timestamps, picture and mastered AAC, then create a sheet."""
    # Separate passes prevent concurrent FFmpeg filter logs corrupting timestamps.
    fps = timebase(timing)[0] if "schema_version" in timing else 30
    base = ff + ["-copyts", "-i", str(video)]
    video_pass = subprocess.run(base + [
        "-map", "0:v:0", "-vf", "showinfo=checksum=0,freezedetect=n=0.0005:d=0.4,blackdetect=d=0",
        "-f", "null", "-"
    ], capture_output=True)
    audio_pass = subprocess.run(base + [
        "-map", "0:a:0", "-af", "ashowinfo,ebur128=peak=true", "-f", "null", "-"
    ], capture_output=True)
    log = (video_pass.stderr + audio_pass.stderr).decode(errors="replace")
    Path("work/qa.log").write_text(log, encoding="utf-8")
    video_pass.check_returncode()
    audio_pass.check_returncode()
    pts = re.findall(r"Parsed_showinfo_\d+ @ [^]]+\]\s+n:\s*\d+.*?pts_time:\s*(\S+).*? s:(\d+x\d+)", log)
    audio = re.findall(r"Parsed_ashowinfo_\d+ @ [^]]+\].*?pts_time:(\S+).*?rate:(\d+) nb_samples:(\d+)", log)
    errors = []
    if len(pts) != count or any(size != "1080x1920" or abs(float(ts)-i/fps) > .001
                                for i, (ts, size) in enumerate(pts)):
        errors.append(f"frames/resolution/PTS ({len(pts)}/{count})")
    cursor = 0.
    for ts, rate, length in audio:
        if abs(float(ts) - cursor) > 1/fps:
            errors.append("AV sync discontinuity")
            break
        cursor = float(ts) + int(length)/int(rate)
    if not audio or abs(cursor - count/fps) > 1/fps:
        errors.append(f"AV sync ({cursor:.4f}s vs {count/fps:.4f}s)")
    for marker in ("black_start", "freeze_start"):
        if marker in log:
            errors.append(marker)
    metrics = levels(ff, video)
    loudness, peak = metrics["lufs"], metrics["true_peak_dbtp"]
    if abs(loudness - TARGET_LUFS) > 1:
        errors.append(f"{loudness} LUFS")
    if peak > MAX_TP:
        errors.append(f"true peak {peak} dBTP")
    if errors:
        raise RuntimeError(", ".join(errors) + " (work/qa.log)")
    sheet = samples(count, timing)
    select = "+".join(f"eq(n\\,{i})" for i in sheet["frames"])
    subprocess.run(ff + ["-v", "error", "-i", str(video), "-an", "-vf",
                         f"select={select},scale=180:320,tile=10x4", "-frames:v", "1",
                         "-update", "1", "out/qa_sheet.jpg"], check=True)
    sheet.update(lufs=loudness, true_peak_dbtp=peak, audio_end=cursor)
    Path("work/qa_sheet.json").write_text(json.dumps(sheet, indent=2), encoding="utf-8")
    print(f"{loudness} LUFS, {peak} dBTP, sheet estimates: {sheet['estimated']}")


if __name__ == "__main__":
    # Validate a new plan before rendering any stills.
    metadata = json.loads(Path("work/phrases.json").read_text(encoding="utf-8-sig"))
    plan = samples(timebase(metadata)[1], metadata)
    if plan["estimated"]:
        raise SystemExit(f"New plan requires explicit markers: {plan['estimated']}")
    print(",".join(map(str, plan["frames"])))
