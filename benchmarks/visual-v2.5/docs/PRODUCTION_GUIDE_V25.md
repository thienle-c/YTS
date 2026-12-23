# Chạy lại V2.5

V1 vẫn mặc định. V2.5 chỉ dùng khi chọn rõ. Git Bash, Node 24, Python 3.11, Chrome desktop Windows, RTX 3060 Laptop và bộ đếm GPU. Từ gốc repo, dùng ID mới. Không chạy lại trong r01. Bản thử cần thư mục visual-v2 cũ với fixture và dependency cho control, bản cài sản xuất riêng dùng runner kit.

```bash
export YTS_PYTHON="$PWD/.venv/Scripts/python.exe"
"$YTS_PYTHON" -m pip install -r 'Stickman Skill/kit/requirements-production.txt'
bash 'Stickman Skill/kit/tools/setup.sh' study25 v25 balanced cinematic delivery
cd study25
node render25.mjs test peek story 60 1 balanced cinematic 0 procedural
```

Thay procedural bằng glb khi có runs/test/delivery.glb. Quality là preview, balanced hoặc quality. Camera cinematic hoặc locked, shutter 0/90/180, thời gian bắt đầu tính bằng giây ở đối số cuối. Thay web-v25/world.mjs, rig.mjs, director.mjs và motion.mjs trong dự án mới. Kiểm tra thời lượng, beat và marker khi thay chuyện. Sample offline hiện có giới hạn 30 s. Không dùng render.mjs V1 cho visual.json v25.

## Tái tạo kỹ thuật trong PowerShell

Dùng Blender portable đã xác minh hoặc thay đường dẫn bằng Blender 4.5.3. Từ gốc repo. Nếu PowerShell không cho chạy file .ps1, chạy trực tiếp nội dung lệnh từ script tại thư mục này, không thay policy.

```powershell
Set-Location benchmarks/visual-v2.5
$run='r02'
$py=(Resolve-Path ../../.venv/Scripts/python.exe).Path
$env:YTS_PYTHON=$py
npm.cmd ci --no-audit --no-fund
New-Item -ItemType Directory -Path "runs/$run"
node --input-type=module -e "import {models} from '../../Stickman Skill/kit/v25/models.mjs';import fs from 'node:fs';fs.writeFileSync('runs/$run/models.json',JSON.stringify(models()))"
& 'runs/r01/blender-4.5.3-windows-x64/blender.exe' --background --factory-startup --python-exit-code 1 --python tools/blender/generate_assets.py -- "runs/$run"
node --test test.mjs ../visual-v2/tests/*.test.mjs
& $py regress.py $run
node render.mjs $run slice story 60 8
node render.mjs $run delivery story 60 30
& $py finish.py $run delivery
& $py test_time.py $run
./bench.ps1 $run
./demo.ps1 $run
node shadow419.mjs $run
node control.mjs $run dispatch60 60 24 0
node control.mjs $run reference60 60 20 0
& $py media.py $run film reels legacy mobile
& $py audit.py $run
& $py audit.py $run videos
& $py manifest.py $run
```

Mỗi lệnh cần exit code 0. Hãy xem slice trước bản đầy đủ. Khi chạy QA mới, bảo toàn thư mục cũ. Hậu kỳ cần words.json, mix_raw.wav, frames/f%04d.jpg và work/phrases.json v2. Chạy finish_video.py trong thư mục chứa các file đó với --episode 7 cho smoke PyCaps hoặc --episode 6 cho Classic ASS. finish.py chỉ tạo âm giả cho sandbox. Ở tập thật chờ duyệt chủ đề, fact check và script tại HARD GATE 1, sau đó chờ duyệt contact sheet tại HARD GATE 2 trước khi render cả tập. Không lấy sự cho phép chạy thử để thay cho hai lần duyệt.
