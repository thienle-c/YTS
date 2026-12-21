import json
from pathlib import Path
read=lambda s:json.loads(Path(s).read_text(encoding='utf8'))
cuts=read('work/cuts.json')['cuts']
w=read('words.json')
bounds=[0,14,18,29,36,41,45,51,61,73,83,95,109,115,len(w)]
assert cuts==[max(0,round(w[i]['s']*30)-2) for i in bounds[:-1]]+[read('work/phrases.json')['frames30']]
assert Path('script.txt').read_text(encoding='utf8').split()==[v['w'] for v in w]
shots=[
'Toàn đảo dạng mô hình · đẩy vào lợn giữa biển, mốc 1859 · tiếng sóng',
'Cận mặt lợn và khoai, tai bật lên · fxExclaim, tiếng nhai',
'Bản đồ San Juan nhìn từ bắc ở trên, cờ hai bên và ghim đỏ · tiếng bật ghim',
'Hồi tưởng tháng 6, nông dân phát hiện lợn trong vườn · kéo ra, tiếng chim',
'Lợn bới đất, khoai nhô lên · lia xuống, bụi và tiếng lá',
'Cắt sang củ khoai bật trên đất và chim bay · rung 7 khung, không vẽ con vật bị bắn',
'Quan chức giơ giấy, nông dân hoảng · đẩy gần, fxSweat, fxExclaim, tiếng giấy',
'Tháng 7, bộ binh Mỹ hành quân dưới cờ 33 sao · máy thấp, bụi và bước chân',
'Năm chiến hạm ngoài khơi ở ba lớp xa gần · máy nâng, fxSpeedlines và gió',
'Góc nhìn từ bờ có pháo và lính Mỹ, năm tàu phía xa · không giao tranh, trống dồn',
'Trên boong, Baynes giơ tay ngăn xung đột · máy nghiêng, fxExclaim và ngắt trống',
'Bắt tay trên bản đồ tượng trưng cho thỏa thuận · máy tiến, tay chạm và rung nhẹ, chuông',
'Nông dân và lính Mỹ thở phào · kéo ra, fxSweat, tiếng thở',
'Hồi tưởng lợn ngậm khoai dưới đèn sân khấu · đẩy gần, tia sáng và nốt kết, thêm 30 khung']
lights=['day']*7+['golden']*4+['twist']*3
Path('web/cuts.js').write_text('export const cuts='+str(cuts)+', lights='+str(lights)+';')
lines=['# Pig War · Stickman Skill gốc · HARD GATE 2','Bản B2 dừng theo yêu cầu. Giữ file kiểm chứng nguyên bản dù có nhắc B2. Quyết định mới chỉ thay đổi cách dựng.','1080×1920 · 30 fps · 1.287 khung dự kiến · âm thanh dưới đây là kế hoạch, chưa phối.','|Cảnh|Khung|Lời|Ánh sáng|Hành động, máy và âm thanh|','|---|---|---|---|---|']
for i,d in enumerate(shots):
 lines.append(f"|{i+1}|{cuts[i]}–{cuts[i+1]-1}|{' '.join(t['w'] for t in w[bounds[i]:bounds[i+1]])}|{lights[i]}|{d}|")
Path('work/PLAN.md').write_text('\n'.join(lines),encoding='utf8')
