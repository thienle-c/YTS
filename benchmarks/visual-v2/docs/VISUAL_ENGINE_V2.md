# Minute Twist V2 · Hướng dẫn vận hành candidate

## Chọn dự án và chuyển đổi

V1 vẫn là mặc định. Hướng B/B, Balanced với Cinematic đã được chọn để phát triển. Chưa có phép dùng V2 cho tập thật. Tuân thủ [SKILL.md](../../../Stickman%20Skill/SKILL.md), gồm duyệt nguồn, kịch bản và HARD GATE 2. Không dùng lệnh benchmark cho tập thật.

Chạy PowerShell tại gốc repo trên Windows với Git Bash, Node 24.13, Chrome local, Python 3.11 trong .venv, NumPy, Pillow, imageio-ffmpeg và các dependency Phase 1.1 trong [audit](../../../PHASE1_AUDIT.md). Setup dùng vendor/three.module.js r160, toon.ts, Node stripTypeScriptTypes và Playwright/Core. Khi không tìm thấy Playwright, setup cài playwright-core@1.66.1 qua npm. Để làm việc offline, cung cấp trước các dependency trên. Các script benchmark dùng node_modules/playwright-core cục bộ trong benchmarks/visual-v2. Dùng FFprobe trong PATH.

~~~powershell
$repo = (Get-Location).Path
$bash = Join-Path (Split-Path (Split-Path (Get-Command git).Source)) 'bin/bash.exe'
$py = "$repo/.venv/Scripts/python.exe"
$env:YTS_PYTHON = $py.Replace('\','/')
& $bash "Stickman Skill/kit/tools/setup.sh" demo-v2 v2 balanced cinematic
& $bash "Stickman Skill/kit/tools/setup.sh" demo-v1
Set-Location demo-v2
node render.mjs stills 30,210,325,390,525
~~~

Chỉ dùng một file cấu hình ở thư mục dự án. Ví dụ `{"visualEngine":"v2","quality":"quality","camera":"locked"}`. Các lựa chọn là v1/v2, balanced/quality và cinematic/locked. Không có file thì dùng V1. Dự án V2 cũ thiếu camera mặc định cinematic. Để quay lại V1, chuẩn bị story tương ứng trong web/ rồi đặt visualEngine thành v1. Không ghi đè dự án gốc. Tạo setup mới khi chuyển đổi, chép từng phần cast, story, asset, timing và âm thanh đã duyệt. Dùng đầu ra riêng, tránh RESUME qua hai phiên bản.

## Nhân vật và animation

- Dùng web-v2/config.js để đặt seed, cast, shotLength và danh sách shot. Khớp tổng số frame trong config.js, story.js, sequence.mjs và phrases.json. Scene mẫu gồm 10 shot, mỗi shot 60 frame. Thay choreography mẫu trước khi dùng cho câu chuyện mới.
- Sao chép một preset trong cast với seed riêng. Có thể đặt skin, hair, curls, beard, age, headWidth, headHeight, squareJaw, height, build, tunic, pants, belt, boots, bag, cap, helmet, backpack. Ưu tiên một loại mũ. Gọi actor trong actorsAt của story.js, ví dụ `actor(0,0,0,{expr:'confused',from:'deadpan',mix:.7,lookAt:[1,1.6,0],bodyYaw:34,headTilt:-4})`. Kiểm tra cả mặt trước và sau. Biến thể crowd dùng chỉ số ổn định, blink theo seed và lệch pha theo vai.
- Thêm biểu cảm trong expressions/face.mjs theo vector độ mở mắt, độ dốc mày, độ cao mày, nụ cười, độ mở miệng, bất đối xứng và gaze. Dùng mouth O hoặc closed. Kiểm tra ở 0°, 45° và 90°. Không lấy thời gian hệ thống để thay đổi pose.
- motion/cycles.mjs xuất sample(action,f,seed) với o, pose, x, y, prop. Dùng f tính từ đầu action. Các action ở rig/solver.mjs. Dùng motion/acting.mjs cho lag và damp. Quy ước card 600×1000, chân ở (300,975), tỷ lệ 0,00225 m/đơn vị ở scale 1. Kiểm tra đế giày cả sau projection và trên ảnh render.
- Với hai tay, đặt tên group vật là lift-prop, gắn vào world trước prepare. Chọn worldArms cho một actor, truyền weight và lift từ gripCycle(t) trong worldAt. Actor phải nằm trong tầm hai đoạn 0,262 m. anchors trong rig/grasp.mjs nằm trên hai mặt bên của hộp 0,49 m. Đổi local anchors, hướng pháp tuyến, chiều cao bệ và tầm với khi thay vật. Mẫu mặc định dành cho Villager nhìn trước. Không dùng màu tay áo mẫu cho vai khác mà chưa thay vật liệu trong buildArms. Cho tay tiếp xúc trước khi nâng. Trong ví dụ mở rộng, đặt xuống xong ở t=94, nhả 96–108 và bám lại 115–128.
- Ánh sáng day, golden, twist, mono đặt trong shot.light, hướng sáng trong lightFor, response trong lighting/card.mjs. Dùng camera keys trong shot, camAt, dofAt và debug/sequence.mjs, kiểm tra focus ở cả đoạn chuyển. Locked dùng đường camera đối chứng. Cinematic có điều chỉnh framing. Tạo cảnh trong benchmark.js và environment/village.mjs. Tên file benchmark.js thuộc scene được setup sao chép, không cần thư mục benchmarks để render.

## Duyệt và QA tập thật

Sau PLAN.md, đặt 0 ≤ twist_frame ≤ outro_frame < frames30 trong work/phrases.json. Đặt words.json và mix_raw.wav theo quy tắc Phase 1.1.

~~~powershell
$ids = & $py video_qa.py
if ($LASTEXITCODE) { throw 'Invalid plan' }
node render.mjs stills $ids
& $py -c "from PIL import Image; import sys; a=Image.new('RGB',(1800,1280)); [a.paste(Image.open(f'stills/f{int(n):04}.jpg').resize((180,320)),(180*(i%10),320*(i//10))) for i,n in enumerate(sys.argv[1].split(','))]; a.save('out/plan.jpg')" $ids
~~~

**HARD GATE 2 bắt buộc dừng tại đây với tập thật.** Trình sheet và chờ người dùng duyệt. Sau duyệt, ví dụ shot giữa dùng `node render.mjs frames 240-299`. Với scene mẫu đủ 600 frame dùng `node render.mjs frames 0-599`, sau đó `& $bash finish.sh final --episode 8` để mã hóa và QA. Không nới giới hạn khi lỗi. Kiểm tra thiếu module bằng setup mới. Không tự fallback V1. Lỗi GPU cần kiểm tra log renderer, CPU_WEBGL, Chrome và DXGI. Nếu sai RTX, dừng phép đo chính thức.

## Tái tạo benchmark

Mở PowerShell tại gốc repo. Chạy trên bản sao thử nghiệm riêng có baseline RTX và RC4 gốc, không chạy các writer vào kết quả đã niêm phong. Đặt $repo, $py như trên. Tạo bản sao kit RC4 từ commit 4b04a5f. Đầu ra video đòi hỏi frame tham chiếu gốc, không có trong Git. Dừng khi lệnh trả mã khác 0.

~~~powershell
Set-Location benchmarks/visual-v2
$r='versions/v2.9-integrated/final'
if (Test-Path $r) { throw 'Use a fresh output tree' }
New-Item -ItemType Directory "$r/runtime","$r/out" | Out-Null
git -C $repo archive 4b04a5f -o "$repo/benchmarks/visual-v2/$r/runtime/control.zip" -- "Stickman Skill/kit/v2"
Expand-Archive "$r/runtime/control.zip" "$r/runtime/source"
Copy-Item "$r/runtime/source/Stickman Skill/kit/v2" "$r/runtime/rc4-kit" -Recurse
nvidia-smi
& $py tools/list_adapters.py
node --test --test-isolation=none tests/v2.test.mjs tests/rc4.test.mjs tests/final.test.mjs
foreach ($n in 1,2,3) {foreach ($v in 'rc3','rc4'){node tools/final_render.mjs cinematic $v $n}}
node tools/final_preview.mjs 9
node tools/final_render.mjs cinematic
foreach ($n in 2,3) {node tools/final_render.mjs cinematic final $n}
node tools/final_render.mjs locked
node tools/final_render.mjs quality
node tests/final_browser.mjs
foreach ($name in 'diagnose','trace','order','pool','upload','profile','stress','release','actions','library') {node "tools/final_$name.mjs"}
foreach ($name in 'metrics','repeat','contact','sheets','smoke','video','media','inspect') {& $py "tools/final_$name.py"}
& $py tools/final_check.py --seal
~~~

`& $py tools/final_check.py` chỉ xác minh bộ kết quả nếu đã có manifest. Xem riêng [kết quả](FINAL_RELEASE_REPORT.md) trước khi quyết định phát hành.
