from pathlib import Path
kit = (Path(__file__).resolve().parents[3]/"engine/legacy/kit/example/soldier/audio.py").read_text(encoding="utf8")
base = '''"""Render the score and effects stems only. Cues are indexed at 30 fps."""
import json
import wave
from pathlib import Path
import numpy as np

SR = 48000
N = json.loads(Path("work/phrases.json").read_text())["frames30"] * 1600
DUR = N / SR
rng = np.random.default_rng(74)
'''
base += kit[kit.index("def env"):kit.index("MUSIC_END =")]
base += kit[kit.index("# ---------------- sfx"):kit.index("place(sfx, whoosh")]
music = '''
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
'''
end = '''
for path, signal in (("music.wav",music),("sfx.wav",sfx)):
    signal[-4800:] *= np.linspace(1,0,4800)
    signal = np.tanh(signal * (1.35 if path == "music.wav" else 2.8))
    pcm = np.rint(signal / np.max(np.abs(signal)) * 30000).astype("<i2")
    with wave.open(path,"wb") as wav:
        wav.setparams((1,2,SR,N,"NONE","not compressed"))
        wav.writeframes(pcm.tobytes())
    print(path, len(pcm)/SR)
'''
bear = '''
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
'''
bucket = '''
cue(0,rumble(1.46),.95)
cue(97,scrape(.52),.55)
cue(128,crash(.91),.29)
cue(202,ting(),.36)
cue(272,thunk(157),.44)
cue(272,scrape(.38),.4)
steps(350,409,16)
cue(411,creak(.61,160),.29)
cue(431,ting(),.32)
steps(474,542,11)
cue(522,ting(),.27)
cue(551,whoosh(.52),1)
steps(576,704,9)
cue(615,rumble(2.42),1.12)
cue(731,thunk(131))
cue(822,cuckoo(),.23)
cue(862,whoosh(.55),.86)
cue(896,crash(.9),.39)
cue(911,scrape(.72),.43)
cue(928,crash(.8),.43)
steps(977,1050,6)
cue(1038,thunk(71),.6)
cue(1071,sting(),.31)
cue(1105,ting(),.31)
cue(1188,whoosh(.42),.93)
cue(1210,cuckoo(),.21)
cue(1264,whoosh(.52),.83)
cue(1310,ting(),.21)
cue(1427,ting(),.32)
'''
for n,cues in (('wojtek-bear',bear),('bucket-war',bucket)):
    p=Path(n)
    (p/'audio.py').write_text(base+'\nbear = '+str(n=='wojtek-bear')+'\n'+music+cues+end,encoding='utf8')
