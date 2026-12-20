"""Render the score and effects stems only. Cues are indexed at 30 fps."""
import json
import wave
from pathlib import Path
import numpy as np

SR = 48000
N = json.loads(Path("work/phrases.json").read_text())["frames30"] * 1600
DUR = N / SR
rng = np.random.default_rng(74)
def env(n, a=0.005, r=0.2, sus=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
    return e

def lp(x, k):  # one-pole low-pass, k in (0,1)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += k * (x[i] - acc); y[i] = acc
    return y

def lp_fast(x, cutoff):
    # FFT brick-ish low-pass (fast, fine for beds)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N and j > i: buf[i:j] += sig[: j - i] * gain

midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- music ----------------
music = np.zeros(N, np.float32)
BPM = 104; beat = 60 / BPM
prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (55, [55, 59, 62]), (52, [52, 56, 59])]  # Am F G E
def pluck(f, dur=0.35, bright=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum((bright ** k) * np.sin(2 * np.pi * f * (k + 1) * t) / (k + 1) for k in range(6))
    return (s * env(n, 0.003, dur * 0.35)).astype(np.float32)
def brass(fs, dur):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        ph = 2 * np.pi * f * t + 0.003 * np.sin(2 * np.pi * 5 * t)
        s += sum(np.sin((k + 1) * ph) / (k + 1) ** 1.3 for k in range(8))
    a = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.15).clip(0)
    return lp_fast((s * a).astype(np.float32), 1800) / len(fs)
def drum(kind):
    if kind == "kick":
        n = int(0.35 * SR); t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t * 30)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)).astype(np.float32)
    n = int(0.18 * SR); t = np.arange(n) / SR
    s = rng.standard_normal(n) * np.exp(-t * 28) * 0.6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 20) * 0.5
    return hp_fast(s.astype(np.float32), 300)

# ---------------- sfx ----------------
sfx = np.zeros(N, np.float32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def thunk(f0=90, d=0.3):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 14) + lp_fast(noise(d), 1200) * np.exp(-t * 30) * 0.5).astype(np.float32)
def rumble(d):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 160) * 3 * np.minimum(1, t / 0.15) * np.exp(-t / (d * 0.45))
    return s.astype(np.float32)
def crash(d=1.2):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n, np.float32)
    for k in range(14):
        tk = rng.uniform(0, d * 0.6); i = int(tk * SR); g = thunk(rng.uniform(60, 160), 0.35) * rng.uniform(0.3, 0.9)
        s[i:i + len(g)] += g[: n - i]
    s += lp_fast(noise(d), 2500) * np.exp(-t * 3) * 0.25
    return s
def cuckoo():
    out = []
    for f, d in [(740, 0.16), (587, 0.24)]:
        n = int(d * SR); t = np.arange(n) / SR
        out.append(np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.01) * np.exp(-t * 6)); out.append(np.zeros(int(0.06 * SR)))
    return np.concatenate(out).astype(np.float32)
def scrape(d=0.8):
    n = int(d * SR); t = np.arange(n) / SR
    s = noise(d) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t)) * np.sin(np.pi * t / d)
    s = hp_fast(lp_fast(s, 5000), 1500)
    ring = np.sin(2 * np.pi * 1870 * t) * np.exp(-t * 3) * 0.2
    return (s * 0.6 + ring).astype(np.float32)
def ting():
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(2093, 4), (3136, 6), (4186, 8)]) * 0.3).astype(np.float32)
def sting():
    n = int(2.0 * SR); t = np.arange(n) / SR
    low = np.sin(2 * np.pi * 41 * t) * np.exp(-t * 1.5) * 1.2
    hit = lp_fast(noise(2.0), 900) * np.exp(-t * 6) * 0.8
    stab = brass([midi(45), midi(48), midi(51)], 1.4); s = low + hit; s[: len(stab)] += stab * 2.2 * np.exp(-np.arange(len(stab)) / SR * 2)
    return s.astype(np.float32)
def creak(d=0.6, f0=140):
    n = int(d * SR); t = np.arange(n) / SR
    rate = f0 * (1 + 0.35 * np.sin(2 * np.pi * 1.3 * t / d))
    ph = np.cumsum(rate) / SR; pulses = (np.mod(ph, 1) < 0.08).astype(np.float32)
    s = lp_fast(pulses * (0.6 + 0.4 * rng.random(n).astype(np.float32)), 2200) * np.sin(np.pi * t / d)
    return hp_fast(s, 200) * 2.5
def snap():
    d = 0.5; n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 800) * np.exp(-t * 18) * 1.4 + np.pad(thunk(120, 0.4), (0, n - int(0.4 * SR))) * 0.6).astype(np.float32)
def splash(d=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 4000) * (np.exp(-t * 4) * np.minimum(1, t / 0.01)) + lp_fast(noise(d), 400) * np.exp(-t * 7) * 1.5
    return s.astype(np.float32)
def whoosh(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 1500) * np.sin(np.pi * t / d) ** 2 * 0.6).astype(np.float32)
def snore(d=1.1):
    n = int(d * SR); t = np.arange(n) / SR
    buzz = (np.mod(np.cumsum(60 + 25 * np.sin(np.pi * t / d)) / SR, 1) < 0.3).astype(np.float32)
    return (lp_fast(buzz * 0.5 + noise(d) * 0.15, 700) * np.sin(np.pi * t / d) ** 2).astype(np.float32)
def leaves(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(lp_fast(noise(d), 6000), 2500) * (0.3 + 0.3 * np.sin(2 * np.pi * 0.7 * t) ** 2) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4)).astype(np.float32)
def water(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 900) * 0.5 + hp_fast(lp_fast(noise(d), 3000), 1200) * 0.15 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t))).astype(np.float32)

F = lambda f: f / 30

bear = True

beat = 60 / (112 if bear else 126)
stop = 1330 if bear else 1071
for bar in range(30):
    start = bar * beat * 4
    if start >= F(stop):
        break
    root, chord = prog[(bar if bear else bar + 1) % 4]
    battle = start > F(988 if bear else 553)
    if bear or battle:
        place(music, brass([midi(m) for m in chord], beat * 3.9), start, .16)
    for b in range(4):
        sec = start + b * beat
        place(music, pluck(midi(root-12+(7 if b==2 else 0)), .45), sec, .29)
        place(music, drum("kick" if b%2==0 else "snare"), sec, (.31 if b%2==0 else .115) * (1 if bear or battle else .52))
        for j in range(1 if bear else 2):
            note = chord[(b+bar+j)%3] + (12 if bear or j else 0)
            place(music, pluck(midi(note), .29, .69), sec+beat*(.5 if bear else .5*j), .121)
        if battle and b==3:
            for j in range(1,4):
                place(music, drum("snare"), sec+j*beat/4, .036+j*.015)
    if bear and bar%2==1:
        for j,m in enumerate(chord):
            place(music, brass([midi(m+12)], beat*.47), start+(2+j*.5)*beat,.094)
end = stop*1600
music[end-4800:end] *= np.linspace(1,0,4800)
music[end:] = 0
place(music, brass([110,164.8], DUR-F(stop)), F(stop), .105)
if not bear:
    for j in range(12):
        place(music, pluck(midi([62,69,74,77,76,69][j%6]), .71), F(1142+22*j), .117)
for j,note in enumerate([57,64,69,73] if bear else [62,69,74,78]):
    place(music, pluck(midi(note),.72), F(1427+6*j),.18)
place(music, brass([midi(n) for n in ([57,61,64] if bear else [62,66,69])],.8), F(1447),.18)

def cue(frame, signal, level=.4):
    place(sfx, signal, F(frame), level)

def steps(first, last, stride):
    for j,frame in enumerate(range(first,last,stride)):
        cue(frame, thunk(93+23*(j%2),.19), .26)
        cue(frame, whoosh(.13), .38)

cue(0,whoosh(.46),.83)
cue(126,thunk(134))
cue(166,whoosh(.48),.74)
cue(225,leaves(2),.31)
cue(318,ting(),.28)
steps(373,410,9)
cue(412,thunk(88),.65)
cue(427,whoosh(),.77)
cue(474,ting(),.33)
cue(507,water(4.2),.29)
cue(548,brass([139,164],.76),.33)
cue(601,cuckoo(),.23)
cue(687,ting(),.28)
cue(728,whoosh(.32),.84)
cue(767,scrape(.33),.33)
cue(846,snap(),.17)
cue(846,thunk(93),.57)
cue(936,cuckoo(),.29)
for f in [1011,1100,1266,1308]:
    cue(f,thunk(61),.7)
    cue(f,rumble(1.46),1.55)
    cue(f,crash(.82),.32)
steps(1146,1173,11)
cue(1176,creak(.65,96),.31)
steps(1239,1313,12)
cue(1330,sting(),.31)
cue(1358,ting(),.38)
cue(1402,whoosh(.28),.66)
cue(1424,thunk(176),.32)
cue(1436,cuckoo(),.21)

for path, signal in (("music.wav",music),("sfx.wav",sfx)):
    signal[-4800:] *= np.linspace(1,0,4800)
    signal = np.tanh(signal * (1.35 if path == "music.wav" else 2.8))
    pcm = np.rint(signal / np.max(np.abs(signal)) * 30000).astype("<i2")
    with wave.open(path,"wb") as wav:
        wav.setparams((1,2,SR,N,"NONE","not compressed"))
        wav.writeframes(pcm.tobytes())
    print(path, len(pcm)/SR)
