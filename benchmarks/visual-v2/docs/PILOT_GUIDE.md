# Dựng thử V2 từ kit

V1 vẫn mặc định. V2 dùng theo từng dự án đã duyệt. Bản mẫu giả lập không dùng API, không cần thư mục benchmark để dựng. Dùng tên thư mục mới mỗi lần. Git Bash từ gốc repo, Python 3.11, Node 24, Chrome desktop, Windows có Arial và RTX.

```bash
py -3.11 -m venv .venv-pilot
export YTS_PYTHON="$PWD/.venv-pilot/Scripts/python.exe"
"$YTS_PYTHON" -m pip install -r "Stickman Skill/kit/requirements-production.txt"
"$YTS_PYTHON" -m pip check
bash "Stickman Skill/kit/tools/setup.sh" study v2 balanced cinematic dispatch
cd study
node -p "require.resolve('playwright-core')"
node render.mjs stills 0,125,219,320,402,501,558,630,719
```

Setup lấy Three r160 và toon từ vendor, tạo visual.json và web-v2. Chỉ dùng PyCaps từ revision trong manifest. Chrome cục bộ phục vụ cả Playwright Python và render. Kiểm tra tên RTX 3060 Laptop GPU trong WebGL, bỏ WEB và CPU_WEBGL override. FFmpeg do imageio-ffmpeg cung cấp. Bản Quality thay balanced bằng quality. V1 dùng setup chỉ với tên mới. Muốn quay lại V1 cần story.js tương ứng trong web và thư mục frame sạch.

## Chuyển mẫu sang câu chuyện mới

Chạy các file mẫu trên rồi thay phần kể chuyện trong web-v2 của dự án. Các chỉ số shot dưới đây tính từ 0.

- config.js định nghĩa cast. Ví dụ thêm `{name:'Clerk',seed:91,skin:'#bf8256',hair:'#3f2923',tunic:'#345370',cap:'#302843',pants:'#312d46',bag:true}` và gọi `actor(3,0,0,{expr:'confused',R:'point'})` trong actorsAt. Giữ id và seed cố định. Lưu bộ trang phục theo thời kỳ trong config. Kiểm tra silhouette mũ, tóc, phụ kiện và màu theo tư liệu. Các chi tiết mới vượt khả năng preset cần vẽ riêng.
- story.js, shot 2 có hội thoại với lookAt theo tọa độ thế giới, facing, mouth, blinkAt. Căn lượt nói theo words.json, không sửa thời gian từ. Shot 1 chạy theo walk, phase, profile và headYaw. Shot 6 dùng from, mix và surprise. Mẫu chỉ đóng mở miệng theo nhịp.
- Để thử nối động tác, import `{sequenceAt}` từ `./engine-v2/motion/transition.mjs`. Ví dụ trong actorsAt dùng `const {o,pose}=sequenceAt(['idle','walk','run','stop'],f%168)`. Dùng `o` cho biểu cảm, vẽ pose đã trộn bằng `paint(g,id,o,config.cast[id],'B',pose)` khi làm preview trực tiếp. Runtime mặc định tính lại rig nếu chỉ truyền o. Không giả định rằng đổi chuỗi action tự blend hoặc tự di chuyển trong thế giới.
- Shot 3 dùng gripCycle, worldArms, load và cùng trọng số worldAt. Trong benchmark.js của dự án, đặt tên nhóm vật nâng lift-prop, gán userData.grips bằng hai tọa độ cục bộ hoặc gripSites(nửa rộng, cao, sâu) trong rig/grasp.mjs. Kiểm tra tầm với và khuỷu ở pha nhận, nâng, thả. Một người nâng mỗi thời điểm.
- Shot 4 và 7 dùng variant, khoảng cách hàng, lệch nhịp vẫy và seed riêng. Hạn chế bản sao cùng mặt ở hàng trước. Dùng Balanced mặc định cho thử nghiệm V2.
- benchmark.js là tên module dựng cảnh **trong kit**. Hàm village nhận world, đặt customSet, tạo các nhóm một lần rồi bật đúng nhóm theo s.set. Tái dùng lamp, clock, block, rod và vật liệu, tách lớp tiền cảnh, nhân vật, nền. Cập nhật từ f tuyệt đối. Không phụ thuộc đường dẫn benchmarks. Đóng bằng window.closeScene khi kết thúc vòng đời trang.
- SHOTS, shotAt, TOTAL và config.frames phải nhất quán. Mẫu dùng 8 đoạn bằng nhau. Nếu đổi độ dài không đều, thay cả phép lấy frame cục bộ, shotAt và logic prime trong main.js. lightFor lấy LIGHTS day, golden, twist. camAt dùng pos, look, fov, roll, dofAt lấy nét theo khoảng cách. Giữ vùng x 102–978 ở y 1276 và 1410 cho chữ, tâm 540 ±0,5 px, rộng cả bounce ≤876 px, tối đa hai dòng ×20 ký tự.
- Tái dùng cue âm thanh theo hành động từ audio.py sau khi thay bảng thời gian. Kiểm tra quyền sử dụng SFX và cân bằng âm trước mix. Không mang âm mẫu sang tập thật.

## Các điểm dừng của tập thật

Chờ duyệt chủ đề và sandbox. Theo SKILL.md, làm FACT_CHECK.md và script rồi dừng HARD GATE 1. Sau duyệt, chuẩn bị voice theo quyền đã cấp, PLAN.md và work/phrases.json với 0 ≤ twist_frame ≤ outro_frame < frames30. Dùng `node render.mjs stills "$("$YTS_PYTHON" video_qa.py)"` rồi ghép sheet và bổ sung các mốc tương tác. HARD GATE 2 bắt buộc chờ duyệt sheet trước khi render toàn bộ. Sau duyệt mới dựng frame, mix.py và finish.sh theo §4.8. Kiểm tra caption thật, motion, sync, −14 ±1 LUFS và AAC ≤−1,5 dBTP. Không tái xuất tập đã xong.
## Tái lập QA kỹ thuật

Dùng checkout riêng không có runtime hoặc media pilot. Các lệnh này chỉ cho dữ liệu giả. Từ benchmarks/visual-v2 trong Git Bash, sau khi cài dependency của bộ benchmark theo README và FFprobe trên PATH. Máy thử nghiệm dùng FFprobe đã có cục bộ cho bước đọc media độc lập. Python bên ngoài cần Pillow, NumPy, imageio-ffmpeg. Bộ dựng sạch chỉ lấy kit từ Git, dùng Chrome hệ thống và Git Bash.

```bash
c=versions/pilot/runtime/clean
mkdir -p "$c" versions/pilot/out
py -3.11 -m venv "$c/env"
"$c/env/Scripts/python.exe" -I -m pip install -r "../../Stickman Skill/kit/requirements-production.txt"
npm install --prefix "$c" --no-audit --no-fund playwright-core@1.66.1
"$c/env/Scripts/python.exe" -I tools/pilot_clean.py
node --test tests/*.test.mjs
node tools/pilot_art.mjs
node tools/pilot_lifecycle.mjs
node tools/pilot_soak.mjs --post
for m in locked cinematic quality; do node tools/pilot_repeat.mjs "$m"; done
node tools/pilot_shadow.mjs
python tools/pilot_temporal.py
node tools/pilot_casters.mjs
for i in 1 2 3; do
  node tools/pilot_perf.mjs cinematic rc3 "$i"
  node tools/pilot_perf.mjs cinematic final "$i"
done
python tools/pilot_results.py
python tools/pilot_media.py
```

pilot_clean.py tái lập mã dựng tại d98a9aa. Bản sửa giải phóng tài nguyên sau đó được kiểm tra tại HEAD bằng lifecycle và soak. Không chạy song song khi đo thời gian. Kiểm tra results.json từng mode kể cả khi lệnh thu thập trả về 0. File so sánh nằm trong versions/pilot, media xem tại out, log chi tiết ở runtime. Không dùng thư mục đã niêm phong làm đích.
