"""Sergeant Stubby score and effect stems, using the kit's local synths."""
import json
import wave
from pathlib import Path
import numpy as np

SR = 48000
frames = json.loads(Path("work/phrases.json").read_text())["frames30"]
assert frames == 1615
DUR = frames / 30
N = frames * (SR // 30)
rng = np.random.default_rng(1917)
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
BPM = 108; beat = 60 / BPM
prog = [(55,[55,59,62]), (50,[54,57,62]), (52,[52,55,59]), (48,[55,60,64])]  # G D Em C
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

MUSIC_END = 1270 / 30
bar = 0; tt = 0.0
while tt < MUSIC_END:
    root, ch = prog[bar % 4] if tt < 26 else [(52,[52,55,59]),(48,[55,60,64]),(50,[54,57,62]),(47,[54,59,63])][bar % 4]
    place(music, brass([midi(m) for m in ch], beat * 4 * 0.98), tt, 0.10)
    for b in range(4):
        tb = tt + b * beat
        if tb >= MUSIC_END: break
        place(music, drum("kick" if b % 2 == 0 else "snare"), tb, 0.55 if b % 2 == 0 else 0.32)
        place(music, pluck(midi(root - 12), 0.4, 0.4), tb, 0.35)
        place(music, pluck(midi(ch[(b + bar) % 3] + 12), 0.22, 0.6), tb + beat / 2, 0.13)
    if bar % 2 == 1:  # little fanfare figure
        for k, m in enumerate([ch[0] + 12, ch[1] + 12, ch[2] + 12]):
            place(music, brass([midi(m)], beat * 0.45), tt + 2 * beat + k * beat * 0.5, 0.07)
    bar += 1; tt += beat * 4
# fade the bed at the stop
music *= np.clip((MUSIC_END - np.arange(N)/SR)/.14,0,1)
# tension drone from the sting to the end
dn = int((DUR - MUSIC_END) * SR); td = np.arange(dn) / SR
drone = (np.sin(2 * np.pi * 55 * td) + 0.5 * np.sin(2 * np.pi * 82.4 * td) + 0.3 * np.sin(2 * np.pi * 110.3 * td)) * np.minimum(1, td / 1.2)
drone = lp_fast(drone.astype(np.float32), 600)
place(music, drone, MUSIC_END, 0.049)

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


def cue(frame: int, signal: np.ndarray, gain: float) -> None:
    """Place a sound on the approved frame grid."""
    place(sfx, signal, frame / 30, gain)


def bark(pitch: float) -> np.ndarray:
    """Short voiced bark with falling pitch and a breathy attack."""
    t=np.arange(int(.21*SR))/SR
    hz=pitch*(.74+.58*np.exp(-((t-.041)/.042)**2)+.019*np.sin(211*t))
    angle=np.cumsum(hz)*2*np.pi/SR
    tone=sum(np.sin(angle*j)/j**.69 for j in range(1,9))
    breath=lp_fast(noise(.21),2400)
    return np.tanh(tone+.95*breath)*np.minimum(1,t/.013)*np.exp(-t*11)*np.minimum(1,(.21-t)/.04)


# Harbour, coat rustle and wooden gangway
cue(0,water(6.65),.53)
cue(21,creak(.8,104),.12)
cue(64,leaves(.86),.56)
cue(94,pluck(midi(76),.4),.23)
cue(97,bark(380),.17)
for f in range(136,201,11):
    cue(f,thunk(105,.23),.32)
cue(193,whoosh(.52),.44)

# Training field and friendship
cue(207,leaves(4.85),.13)
cue(219,cuckoo(),.087)
cue(267,cuckoo(),.065)
for f in range(290,370,6):
    cue(f,thunk(215,.12),.17)
cue(386,whoosh(.37),.33)
cue(418,ting(),.16)
cue(425,bark(365),.25)
cue(486,leaves(.96),.34)
cue(501,pluck(midi(67)),.18)
cue(507,pluck(midi(74)),.17)
cue(516,thunk(154),.26)
cue(565,whoosh(.55),.56)

# Column, warning and the distant figure
for f in range(581,686,10):
    cue(f,thunk(100,.27),.34)
    cue(f+2,thunk(137,.19),.18)
cue(687,rumble(1.25),.35)
cue(747,whoosh(.37),.32)
cue(757,ting(),.17)
cue(813,leaves(4.2),.18)
cue(841,whoosh(1.9),.23)
cue(893,pluck(midi(80)),.19)
for f in range(944,1038,6):
    cue(f,thunk(207,.12),.135)
cue(962,snore(.62),.20)
cue(985,bark(326),.34)
cue(995,bark(287),.32)
cue(1007,thunk(126),.30)
cue(1065,rumble(1.65),.35)
cue(1087,whoosh(.54),.55)
cue(1096,bark(302),.24)
cue(1137,whoosh(.46),.31)
cue(1185,leaves(.74),.27)
cue(1194,thunk(85),.40)
cue(1258,whoosh(.66),.41)

# Recognition, three service marks and museum coda
for f,n in [(1270,55),(1276,59),(1282,62),(1322,67),(1466,59),(1480,62),(1496,67)]:
    place(music,pluck(midi(n),1.2),f/30,.18)
cue(1322,ting(),.16)
cue(1356,leaves(.85),.36)
for f,n in [(1431,67),(1437,71),(1443,74)]:
    cue(f,pluck(midi(n),.55),.16)
cue(1465,whoosh(.48),.35)
cue(1540,ting(),.11)
place(music,brass([midi(i) for i in (43,55,59,62)],1.35),1569/30,.19)
cue(1587,pluck(midi(79),.83),.12)

for name, stem in [("music",music),("sfx",sfx)]:
    stem[-7200:] *= np.linspace(1,0,7200)
    stem = np.tanh(stem * (3 if name=="music" else 5))
    with wave.open(name+".wav","wb") as out:
        out.setparams((1,2,SR,0,"NONE","not compressed"))
        out.writeframes(np.round(stem*29000).astype("<i2").tobytes())
    print(name, N/SR)
