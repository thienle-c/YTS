"""Synthesize music.wav and sfx.wav stems for emu-war (51.759s = 1553 frames, 48 kHz mono)."""
import numpy as np
import wave

SR = 48000
DUR = 1553 / 30.0
N = int(DUR * SR)
rng = np.random.default_rng(1932)


def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1.0, t / max(a, 1e-4)) * np.exp(-t / r)


def lp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1.0 / (1.0 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)


def hp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1.0 - 1.0 / (1.0 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)


def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR)
    j = min(N, i + len(sig))
    if i < N and j > i:
        buf[i:j] += sig[: j - i] * gain


def midi(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def pluck(f, dur=0.30, bright=0.55):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum((bright ** k) * np.sin(2 * np.pi * f * (k + 1) * t) / (k + 1) for k in range(6))
    return (s * env(n, 0.003, dur * 0.35)).astype(np.float32)


def brass(fs, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for f in fs:
        ph = 2 * np.pi * f * t + 0.003 * np.sin(2 * np.pi * 5 * t)
        s += sum(np.sin((k + 1) * ph) / (k + 1) ** 1.3 for k in range(7))
    a = np.minimum(1.0, t / 0.06) * np.minimum(1.0, (dur - t) / 0.12).clip(0)
    return lp_fast((s * a).astype(np.float32), 1900) / max(1, len(fs))


def drum(kind):
    if kind == "kick":
        n = int(0.32 * SR)
        t = np.arange(n) / SR
        f = 52 + 95 * np.exp(-t * 32)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)).astype(np.float32)
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    s = rng.standard_normal(n) * np.exp(-t * 30) * 0.55 + np.sin(2 * np.pi * 210 * t) * np.exp(-t * 22) * 0.45
    return hp_fast(s.astype(np.float32), 320)


# ---------------- Music Bed (1932 Outback military march, stops on "You see" at 34.6s) ----------------
music = np.zeros(N, np.float32)
BPM = 116
beat = 60.0 / BPM
prog = [
    (57, [57, 60, 64]),  # Am
    (53, [53, 57, 60]),  # F
    (55, [55, 59, 62]),  # G
    (52, [52, 56, 59]),  # E
]

MUSIC_END = 34.60
bar = 0
tt = 0.0
while tt < MUSIC_END:
    root, ch = prog[bar % 4]
    place(music, brass([midi(m) for m in ch], beat * 4 * 0.96), tt, 0.10)
    for b in range(4):
        tb = tt + b * beat
        if tb >= MUSIC_END:
            break
        place(music, drum("kick" if b % 2 == 0 else "snare"), tb, 0.52 if b % 2 == 0 else 0.34)
        place(music, pluck(midi(root - 12), 0.34, 0.45), tb, 0.35)
        place(music, pluck(midi(ch[(b + bar) % 3] + 12), 0.2, 0.6), tb + beat / 2, 0.14)
    bar += 1
    tt += beat * 4

i0 = int((MUSIC_END - 0.08) * SR)
music[i0:] *= np.linspace(1.0, 0.0, N - i0) ** 6

# Tension drone during twist (34.6s -> 47.0s)
dn_start = 34.65
dn_end = 47.05
dn = int((dn_end - dn_start) * SR)
td = np.arange(dn) / SR
drone = (np.sin(2 * np.pi * 55.0 * td) + 0.5 * np.sin(2 * np.pi * 82.4 * td)) * np.minimum(1.0, td / 0.5)
place(music, lp_fast(drone.astype(np.float32), 550), dn_start, 0.08)

# Victory fanfare tag for Emu 1-0 ending through +1.0s outro
for k, m in enumerate([60, 64, 67, 72]):
    place(music, brass([midi(m)], 0.5), 47.2 + k * 0.25, 0.16)
place(music, brass([midi(60), midi(64), midi(67), midi(72)], 1.2), 48.3, 0.18)

fade_end = int(0.18 * SR)
music[-fade_end:] *= np.linspace(1.0, 0.0, fade_end)


# ---------------- SFX Stems ----------------
sfx = np.zeros(N, np.float32)


def noise(d):
    return rng.standard_normal(int(d * SR)).astype(np.float32)


def thunk(f0=95, d=0.25):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.55 * np.exp(-t * 38))) * np.exp(-t * 14) + lp_fast(noise(d), 1100) * np.exp(-t * 28) * 0.45).astype(np.float32)


def whoosh(d=0.42):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (lp_fast(noise(d), 1600) * np.sin(np.pi * t / d) ** 2 * 0.65).astype(np.float32)


def shot_burst():
    d = 0.11
    n = int(d * SR)
    t = np.arange(n) / SR
    return (hp_fast(noise(d), 900) * np.exp(-t * 35) * 1.1 + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 28) * 0.6).astype(np.float32)


def crash_sfx():
    d = 1.1
    n = int(d * SR)
    t = np.arange(n) / SR
    s = thunk(70, 0.4)
    out = np.zeros(n, np.float32)
    out[: len(s)] += s * 1.2
    for k in range(8):
        i = int(rng.uniform(0.05, 0.5) * SR)
        g = hp_fast(noise(0.18), 1400) * np.exp(-np.arange(int(0.18 * SR)) / SR * 24)
        out[i : i + len(g)] += g[: n - i] * 0.55
    return out


def ding():
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(1568, 4), (2349, 6), (3136, 8)]) * 0.35).astype(np.float32)


def sting():
    n = int(1.3 * SR)
    t = np.arange(n) / SR
    low = np.sin(2 * np.pi * 46 * t) * np.exp(-t * 1.8) * 1.0
    stab = brass([midi(48), midi(51), midi(55)], 0.9)
    out = low.copy()
    out[: len(stab)] += stab * 1.5 * np.exp(-np.arange(len(stab)) / SR * 2.2)
    return out.astype(np.float32)


F = lambda f: f / 30.0
place(sfx, brass([midi(57), midi(60), midi(64)], 0.5), 0.08, 0.35)
place(sfx, ding(), F(92), 0.7)
for k in range(10):
    place(sfx, thunk(85 + (k % 3) * 12, 0.14), 6.0 + k * 0.4, 0.45)
place(sfx, whoosh(0.45), F(316), 0.6)
place(sfx, ding(), F(579), 0.7)
for k in range(18):
    place(sfx, shot_burst(), 22.7 + k * 0.22, 0.65)
place(sfx, thunk(140, 0.12), F(877), 0.9)
place(sfx, thunk(160, 0.12), F(900), 0.9)
place(sfx, whoosh(0.4), F(931), 0.6)
place(sfx, crash_sfx(), F(978), 1.0)
place(sfx, sting(), 34.6, 0.75)
for k in range(6):
    place(sfx, ding(), 40.4 + k * 0.45, 0.25)
for k in range(6):
    place(sfx, thunk(100, 0.12), 44.8 + k * 0.3, 0.5)
place(sfx, ding(), F(1415), 0.85)


def write_wav(path, data):
    pcm = (np.clip(data, -1.0, 1.0) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


write_wav("music.wav", music)
write_wav("sfx.wav", sfx)
print(f"OK stems: music.wav, sfx.wav ({DUR:.2f}s)")

