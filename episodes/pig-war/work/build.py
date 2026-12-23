from pathlib import Path
p=Path('web/main.js')
s=Path('../../engine/legacy/kit/engine/main.js').read_text(encoding='utf8')
s=s[:s.index('const DECK')] + Path('work/world.js').read_text(encoding='utf8')+'\n'+s[s.index('// clouds:'):s.index('// ---------- helmet prop')]+s[s.index('// ---------- cards'):]
s=s[:s.rindex('function worldState')] + s[s.index('function drawActors'):]
s=s[:s.index('const helmetState')] + s[s.index('const swapForNd'):]
s=s.replace('helmetState(W_.helmet);','').replace('waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);','').replace('0.11, 0.11','0.037, 0.037').replace('CW = 1200, CH = 2000','CW = 1200, CH = 2000')
s=s.replace('texture2D(src, vUv+o)','textureLod(src, vUv+o,0.)').replace('texture2D(nd, uv)','textureLod(nd, uv,0.)').replace('texture2D(nd, uv+o)','textureLod(nd, uv+o,0.)')
Path('web/index.html').write_text(Path('web/index.html').read_text().replace('<head><meta','<head><link rel="icon" href="data:,"><meta'))
p.write_text(s,encoding='utf8')
Path('web/toon.js').write_text('\n'.join(Path('web/'+n+'.js').read_text(encoding='utf8') for n in ['toonbase','roman']),encoding='utf8')
r=Path('render.mjs')
t=r.read_text()
if 'force_high' not in t and 'force-high' not in t:
 t=t.replace("'--enable-webgl',","'--enable-webgl','--force_high_performance_gpu','--force-high-performance-gpu',")
r.write_text(t)
