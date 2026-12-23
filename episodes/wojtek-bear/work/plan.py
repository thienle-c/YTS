import json,pathlib
read=lambda p: json.loads(pathlib.Path(p).read_text(encoding='utf8'))
w=read('words.json')
n=read('work/phrases.json')['frames30']
rows=[[0,"day","Iran · push into saluting bear / brass"],[16,"day","Flash to dunes · crane to cub and delighted soldier / chime"],[33,"day","Track marching pair · cub grows / boots"],[40,"day","Whip to playful grapple · dust / thump"],[44,"day","Punch in to foaming mug · grin / clink"],[48,"day","Pull back on liner and boarding party / horn"],[59,"day","Captain blocks pier · ! / whistle"],[65,"day","Push to grinning soldier with idea / ding"],[72,"day","Paybook insert · stamp Private / snap"],[87,"day","Captain sweating beside enlisted bear / slide whistle"],[98,"golden","Cassino · wide dolly · shells, smoke and blast / boom"],[113,"golden","Tilt into bear lifting crate · dust / strain"],[122,"golden","Track haul to firing gun · speedlines, shake / blast"],[133,"twist","Spotlight · roll into chevrons and stunned private saluting / sting, hold"]]
starts=[max(0,round(w[r[0]]['s']*30)-2) for r in rows]+[n]
lines=['# '+pathlib.Path.cwd().name,'1080×1920 · 30 fps · 30 frames outro','|Shot|Frames|Voice|Light|Scene / Camera / Action / FX / SFX|','|---|---|---|---|---|']
for i,(a,l,d) in enumerate(rows):
 b=rows[i+1][0] if i+1<len(rows) else len(w)
 lines.append(f"|{i+1}|{starts[i]}–{starts[i+1]-1}|{' '.join(t['w'] for t in w[a:b])}|{l}|{d}|")
pathlib.Path('work/PLAN.md').write_text('\n'.join(lines),encoding='utf8')
pathlib.Path('web/cuts.js').write_text('export const cuts='+str(starts)+', lights='+str([r[1] for r in rows])+';')
print(starts)