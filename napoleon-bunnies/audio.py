"""Synthesize music.wav and sfx.wav stems for napoleon-bunnies v2 (38.709s = 1161 frames, 48 kHz mono)."""
import numpy as np
import wave

SR = 48000
DUR = 1161 / 30.0
N = int(DUR * SR)
rng = np.random.default_rng(1807)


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


def pluck(f, dur=0.32, bright=0.55):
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
        f = 54 + 92 * np.exp(-t * 32)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)).astype(np.float32)
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    s = rng.standard_normal(n) * np.exp(-t * 30) * 0.55 + np.sin(2 * np.pi * 200 * t) * np.exp(-t * 22) * 0.45
    return hp_fast(s.astype(np.float32), 320)


# ---------------- Music Bed (playful 1807 French march, stops on "holding dinner" at 33.5s) ----------------
music = np.zeros(N, np.float32)
BPM = 114
beat = 60.0 / BPM
prog = [
    (60, [60, 64, 67]),
    (55, [55, 59, 62]),
    (57, [57, 60, 64]),
    (53, [53, 57, 60]),
]

MUSIC_END = 33.50
bar = 0
tt = 0.0
while tt < MUSIC_END:
    root, ch = prog[bar % 4]
    place(music, brass([midi(m) for m in ch], beat * 4 * 0.96), tt, 0.11)
    for b in range(4):
        tb = tt + b * beat
        if tb >= MUSIC_END:
            break
        place(music, drum("kick" if b % 2 == 0 else "snare"), tb, 0.5 if b % 2 == 0 else 0.3)
        place(music, pluck(midi(root - 12), 0.36, 0.45), tb, 0.35)
        place(music, pluck(midi(ch[(b + bar) % 3] + 12), 0.2, 0.6), tb + beat / 2, 0.14)
    if bar % 2 == 0:
        for k, m in enumerate([ch[0] + 12, ch[1] + 12, ch[2] + 12]):
            place(music, brass([midi(m)], beat * 0.42), tt + 2 * beat + k * beat * 0.5, 0.07)
    bar += 1
    tt += beat * 4

i0 = int((MUSIC_END - 0.08) * SR)
music[i0:] *= np.linspace(1.0, 0.0, N - i0) ** 6

# Tension drone + comedic finale tag through +1.0s outro
dn_start = 33.55
dn = int((DUR - dn_start) * SR)
td = np.arange(dn) / SR
drone = (np.sin(2 * np.pi * 65.4 * td) + 0.45 * np.sin(2 * np.pi * 98.0 * td)) * np.minimum(1.0, td / 0.5)
place(music, lp_fast(drone.astype(np.float32), 550), dn_start, 0.08)

for k in range(7):
    tb = 35.5 + k * 0.42
    if tb < DUR - 0.15:
        place(music, drum("kick" if k % 2 == 0 else "snare"), tb, 0.45)
        place(music, pluck(midi(60 if k % 2 == 0 else 55), 0.22, 0.55), tb, 0.26)
place(music, brass([midi(60), midi(64), midi(67)], 0.55), DUR - 0.75, 0.18)

fade_end = int(0.15 * SR)
music[-fade_end:] *= np.linspace(1.0, 0.0, fade_end)


# ---------------- SFX Stems ----------------
sfx = np.zeros(N, np.float32)


def noise(d):
    return rng.standard_normal(int(d * SR)).astype(np.float32)


def thunk(f0=95, d=0.28):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.55 * np.exp(-t * 38))) * np.exp(-t * 14) + lp_fast(noise(d), 1100) * np.exp(-t * 28) * 0.45).astype(np.float32)


def whoosh(d=0.45):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (lp_fast(noise(d), 1600) * np.sin(np.pi * t / d) ** 2 * 0.65).astype(np.float32)


def boing():
    d = 0.42
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 220 + 260 * np.sin(2 * np.pi * 6 * t) * np.exp(-t * 4) + 140 * t
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.5) * 0.65).astype(np.float32)


def creak(d=0.55, f0=145):
    n = int(d * SR)
    t = np.arange(n) / SR
    rate = f0 * (1 + 0.32 * np.sin(2 * np.pi * 1.4 * t / d))
    ph = np.cumsum(rate) / SR
    pulses = (np.mod(ph, 1) < 0.08).astype(np.float32)
    s = lp_fast(pulses * (0.6 + 0.4 * rng.random(n).astype(np.float32)), 2200) * np.sin(np.pi * t / d)
    return hp_fast(s, 220) * 2.2


def whip_crack():
    d = 0.25
    n = int(d * SR)
    t = np.arange(n) / SR
    sw = lp_fast(noise(d), 2200) * np.exp(-((t - 0.06) ** 2) / 0.0012) * 0.5
    crack = hp_fast(noise(d), 1800) * np.exp(-np.maximum(0.0, t - 0.09) * 45) * (t >= 0.09) * 1.3
    return (sw + crack).astype(np.float32)


def rumble(d=2.4):
    n = int(d * SR)
    t = np.arange(n) / SR
    return (lp_fast(noise(d), 170) * 2.6 * np.minimum(1.0, t / 0.2) * np.exp(-t / (d * 0.55))).astype(np.float32)


def ding():
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(1568, 4), (2349, 6), (3136, 8)]) * 0.35).astype(np.float32)


def sting():
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    low = np.sin(2 * np.pi * 46 * t) * np.exp(-t * 1.8) * 1.0
    stab = brass([midi(48), midi(51), midi(55)], 1.0)
    out = low.copy()
    out[: len(stab)] += stab * 1.6 * np.exp(-np.arange(len(stab)) / SR * 2.2)
    return out.astype(np.float32)


F = lambda f: f / 30.0
place(sfx, brass([midi(60), midi(64), midi(67)], 0.55), 0.08, 0.35)
place(sfx, boing(), F(73), 0.7)
place(sfx, whoosh(0.5), F(131), 0.6)
place(sfx, creak(0.55, 130), F(263), 0.65)
place(sfx, thunk(115, 0.22), F(460), 0.85)
place(sfx, creak(0.65, 155), F(463), 0.7)
place(sfx, rumble(2.4), F(557), 0.75)
for k in range(9):
    place(sfx, thunk(95 + (k % 3) * 15, 0.14), 18.7 + k * 0.32, 0.45)
place(sfx, whip_crack(), F(714), 0.9)
place(sfx, whip_crack(), F(740), 0.9)
place(sfx, whip_crack(), F(766), 0.9)
place(sfx, whoosh(0.38), F(791), 0.6)
place(sfx, sting(), 31.5, 0.7)
place(sfx, ding(), F(1005), 0.8)
for k in range(8):
    place(sfx, thunk(110, 0.12), 35.4 + k * 0.18, 0.55)
place(sfx, thunk(75, 0.32), F(1116), 0.95)
place(sfx, creak(1.1, 110), F(1124), 0.55)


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
