#!/usr/bin/env python3
"""Mix voice.mp3 + music.wav + sfx.wav with warm FFmpeg voice polish and music/SFX locked to 50% (-6.0 dB).

Usage:
  python mix.py voice.mp3 music.wav sfx.wav [--out mix_raw.wav] [--no-voice-fx]
"""
import argparse
import subprocess
import wave
import shutil
import numpy as np

SR = 48000
VOICE_FILTER = (
    "highpass=f=80,"
    "equalizer=f=120:t=q:w=1.0:g=2,"
    "equalizer=f=4000:t=q:w=1.2:g=2,"
    "acompressor=threshold=-18dB:ratio=2.2:attack=15:release=120:makeup=1"
)


def load_audio(path: str, audio_filter: str | None = None) -> np.ndarray:
    ff = shutil.which("ffmpeg")
    if not ff:
        from imageio_ffmpeg import get_ffmpeg_exe
        ff = get_ffmpeg_exe()
    cmd = [ff, "-v", "error", "-i", path]
    if audio_filter:
        cmd.extend(["-af", audio_filter])
    cmd.extend(["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def pad_to(arr: np.ndarray, n: int) -> np.ndarray:
    if len(arr) >= n:
        return arr[:n]
    out = np.zeros(n, np.float32)
    out[: len(arr)] = arr
    return out


def gated_rms(x: np.ndarray, win_ms: int = 50, gate_db: float = -40.0) -> float:
    win = max(1, int(SR * win_ms / 1000))
    pad = (win - (len(x) % win)) % win
    xp = np.pad(x, (0, pad))
    blocks = xp.reshape(-1, win)
    rms_blocks = np.sqrt(np.mean(blocks ** 2, axis=1) + 1e-12)
    thresh = np.max(rms_blocks) * (10.0 ** (gate_db / 20.0))
    active = rms_blocks[rms_blocks >= thresh]
    if len(active) == 0:
        return float(np.sqrt(np.mean(x ** 2) + 1e-12))
    return float(np.sqrt(np.mean(active ** 2)))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("voice")
    ap.add_argument("music")
    ap.add_argument("sfx")
    ap.add_argument("--out", default="mix_raw.wav")
    ap.add_argument("--no-voice-fx", action="store_true", help="Skip FFmpeg voice EQ/compression polish")
    args = ap.parse_args()

    voice_raw = load_audio(args.voice, None if args.no_voice_fx else VOICE_FILTER)
    music_raw = load_audio(args.music)
    sfx_raw = load_audio(args.sfx)

    # Preserve +1.0s outro pad if music/sfx are longer than voice
    n = max(len(voice_raw), len(music_raw), len(sfx_raw))
    voice = pad_to(voice_raw, n)
    music = pad_to(music_raw, n)
    sfx = pad_to(sfx_raw, n)

    v_rms = gated_rms(voice_raw)
    v_peak = float(np.max(np.abs(voice_raw))) + 1e-9

    # Target: exactly 50% of voice gated RMS (-6.02 dB)
    target_rms = 0.5 * v_rms
    m_rms = gated_rms(music)
    s_rms = gated_rms(sfx)

    music_scaled = music * (target_rms / max(m_rms, 1e-9))
    sfx_scaled = sfx * (target_rms / max(s_rms, 1e-9))

    # Cap SFX peaks at 0.7x voice peak so no hit pokes out over narration
    sfx_cap = 0.7 * v_peak
    peak_mask = np.abs(sfx_scaled) > sfx_cap
    if np.any(peak_mask):
        sfx_scaled[peak_mask] = np.sign(sfx_scaled[peak_mask]) * sfx_cap
        s_rms_after = gated_rms(sfx_scaled)
        if s_rms_after > target_rms:
            sfx_scaled *= target_rms / s_rms_after

    m_db = 20.0 * np.log10(max(gated_rms(music_scaled), 1e-9) / v_rms)
    s_db = 20.0 * np.log10(max(gated_rms(sfx_scaled), 1e-9) / v_rms)
    print(f"voice_gated_rms={20*np.log10(v_rms):.1f} dBFS | music_vs_voice={m_db:.2f} dB | sfx_vs_voice={s_db:.2f} dB")

    mix = voice + music_scaled + sfx_scaled
    peak = float(np.max(np.abs(mix)))
    if peak > 0.92:
        mix *= 0.92 / peak
    mix = np.tanh(mix * 0.95) / np.tanh(0.95)
    fade = int(0.04 * SR)
    mix[-fade:] *= np.linspace(1.0, 0.0, fade)

    pcm = (np.clip(mix, -1.0, 1.0) * 32767).astype(np.int16)
    with wave.open(args.out, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"OK wrote {args.out} ({len(pcm)/SR:.2f}s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

