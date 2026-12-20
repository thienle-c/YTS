import json,pathlib
read=lambda p: json.loads(pathlib.Path(p).read_text(encoding='utf8'))
w=read('words.json')
n=read('work/phrases.json')['frames30']
rows=[[0,"night-blue","Duel on ramparts · dolly / drums"],[10,"night-blue","Lost helmets · pull focus to bucket / gong"],[19,"night-blue","Two rivals · roll in / clang"],[28,"night-blue","Well · rogues creep in / steps"],[36,"night-blue","Bucket lifted by thief / creak"],[44,"night-blue","Parade · crane after treasure / chime"],[52,"golden","Bologna · crane back over 28 red soldiers / march"],[67,"golden","Modena · pan across seven blue guards / drum"],[73,"golden","Isolated guard · panic / sweat and whistle"],[81,"golden","Ambush · charge from flanks, scatter / crash"],[89,"golden","Run to gates · tracking, speedlines / dust and steps"],[100,"golden","Golden bucket · twist push / sting"],[106,"golden","Gloating victor · keeps trophy / chime"],[122,"day","Flash to modern gallery · push toward glass case / sparkle and settle"]]
starts=[max(0,round(w[r[0]]['s']*30)-2) for r in rows]+[n]
lines=['# '+pathlib.Path.cwd().name,'1080×1920 · 30 fps · 30 frames outro','|Shot|Frames|Voice|Light|Scene / Camera / Action / FX / SFX|','|---|---|---|---|---|']
for i,(a,l,d) in enumerate(rows):
 b=rows[i+1][0] if i+1<len(rows) else len(w)
 lines.append(f"|{i+1}|{starts[i]}–{starts[i+1]-1}|{' '.join(t['w'] for t in w[a:b])}|{l}|{d}|")
pathlib.Path('work/PLAN.md').write_text('\n'.join(lines),encoding='utf8')
pathlib.Path('web/cuts.js').write_text('export const cuts='+str(starts)+', lights='+str([r[1] for r in rows])+';')
print(starts)