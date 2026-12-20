from pathlib import Path
for name in ['wojtek-bear','bucket-war']:
    p=Path(name)
    mix=p/'mix.py'
    t=mix.read_text(encoding='utf8')
    t=t.replace('    mix = np.tanh(mix * 0.95) / np.tanh(0.95)','    # Retain the linear balance through the final gain stage.')
    mix.write_text(t,encoding='utf8')
    cap=p/'captions.py'
    t=cap.read_text(encoding='utf8')
    t=t.replace('        cur.append(w)','''        if cur and len(" ".join(x["w"] for x in cur+[w])) > max_chars:
            chunks.append(cur)
            cur = []
        cur.append(w)''')
    t=t.replace('end = max(end, start + 0.08)','end = max(end, start + 0.01)')
    t=t.replace(r'{{\u005cc{WHITE_ASS}}}'.replace(r'\u005c',r'\\'),r'{{\\rDefault}}')
    cap.write_text(t,encoding='utf8')
