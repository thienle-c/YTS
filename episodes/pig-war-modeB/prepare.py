import json,pathlib
P=pathlib.Path
read=lambda x:json.loads(P(x).read_text(encoding='utf8'))
w=read('words.json')
assert [v['w'] for v in w]==P('script.txt').read_text(encoding='utf8').split()
assert all(0<=v['s']<=v['e'] for v in w)
out={'words':[dict(word=v['w'],start=v['s'],end=v['e']) for v in w]}
P('work/words.b2.json').write_text(json.dumps(out,indent=2),encoding='utf8')
shots=[
(0,94,'Đảo và hai cờ trên đồ họa mở đầu, tháng 7/1859 · đẩy nhẹ, chim bay, gió biển.'),
(14,164,'Cận lợn ngậm khoai · ngẩng đầu, tai bật lên theo pig, tiếng nhai.'),
(18,263,'Bản đồ vẽ tay · hai bờ, đảo San Juan, vẽ vòng tròn đỏ, tiếng bút.'),
(29,351,'Sáng tháng 6 · nông dân đội mũ rơm trước vườn, lia sang luống khoai.'),
(36,416,'Lợn bới đất · củ khoai nhấc lên, lá rung và đất văng.'),
(41,462,'Cắt khỏi con vật · khoai rơi, chim bay lên trên hàng rào. Không có cảnh trúng đạn.'),
(45,523,'Quan chức đưa giấy · nông dân giật mình, tiếng giấy mở.'),
(51,609,'Cuối tháng 7 · lính áo xanh mũ forage cap hành quân, cờ Mỹ 33 sao, tiếng bước chân.'),
(61,716,'Năm chiến hạm ngoài khơi · kéo xa, sóng và khói ống tàu, tiếng gió.'),
(73,835,'Pháo trên bờ, năm chiến hạm ngoài khơi · đổi điểm nhìn, không khai hỏa.'),
(83,940,'Trên boong tàu · đô đốc hạ ống nhòm và giơ tay ngăn lại.'),
(95,1033,'Bàn đàm phán tượng trưng · hai tay bắt nhau trên bản đồ, tiếng bút.'),
(109,1129,'Hai bên bình an · hai nhân vật vẫy tay trên khung đồ họa chia đôi.'),
(115,1255,'Hồi tưởng trước sự cố · khoai, lợn nhô đầu ở nhịp cuối, giữ qua outro.')]
n=read('work/phrases.json')['frames30']
cuts=[max(0,round(w[a]['s']*30)-2) for a,_,_ in shots]+[n]
lines=['# Pig War · B2 · HARD GATE 2','1080×1920 · 30 fps · B2 Canvas · Chưa phối âm hay chèn phụ đề. Cột cuối ghi ý tưởng âm thanh cho hậu kỳ.','Từ cuối kết thúc ở 41,563 s. Thời lượng MP3 41,889 s cộng 1 s outro. Vùng chữ dự kiến y=1428–1508 px.','|Cảnh|Khung|Lời đã duyệt|Hình, chuyển động và âm thanh dự kiến|','|---|---|---|---|']
for i,(a,f,t) in enumerate(shots):
 b=shots[i+1][0] if i+1<len(shots) else len(w)
 lines.append(f"|{i+1}|{cuts[i]}–{cuts[i+1]-1}|{' '.join(v['w'] for v in w[a:b])}|{t}|")
P('work/PLAN.md').write_text('\n'.join(lines),encoding='utf8')
P('work/cuts.json').write_text(json.dumps(dict(cuts=cuts,frames=[v[1] for v in shots])))
print(cuts)