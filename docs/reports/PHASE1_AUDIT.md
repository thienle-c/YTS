# Minute Twist · Kiểm tra hạ tầng giai đoạn 1

## Git và phạm vi

Mốc đầu Phase 1 sau `git fetch origin` là `98f82ed3b021ac30e8a0385732c528b0871c3242` trên cả `main` và `origin/main` của thienle-c/YTS. Cây làm việc ban đầu sạch. Phase 1.1 cho phép commit cục bộ sau kiểm thử, chưa cho phép push. Không gọi ElevenLabs, không sửa tập đã hoàn thành hoặc đồ họa.

Cả sergeant-stubby và pig-war đều có thư mục, mã nguồn và MP4 cục bộ. So với kit trước sửa, cả hai có bản pycaps_frames.py và render.mjs riêng. pig-war có thêm xử lý tránh chồng dòng ngắn trong captions.py. Giữ nguyên các bản riêng. Với dự án cũ cần dùng runner trung tâm cho lần xuất mới được duyệt.

Ba mục .venv-tts/, tts-local/ và tts-models/ có sẵn và git check-ignore xác nhận hiệu lực. git ls-files không phát hiện venv hoặc model theo thư mục và đuôi thông dụng. Chưa phân loại nhị phân đổi đuôi. Không đồng bộ các mục ignored.

## Phạm vi Phase 1 và 1.1

Trong Stickman Skill/kit, sáu file đã sửa nằm ở tools. setup.sh kiểm tra file, sao chép đầy đủ và cài Playwright Core khi thiếu. render.mjs hỗ trợ Playwright Core và Chrome cục bộ. mix.py dùng imageio-ffmpeg khi PATH thiếu FFmpeg. finish.sh chuyển cả chế độ cũ qua Python. finish_video.py kiểm tra đầu vào và chỉ đổi tên MP4 sau QA. pycaps_frames.py chặn block phụ đề không hiển thị. captions.py đã kiểm tra và giữ nguyên.

Ba file kỹ thuật mới gồm tools/video_qa.py (bắt buộc đi cùng runner), tools/.gitattributes (LF cho Bash) và tests/smoke.py. Báo cáo PHASE1_AUDIT.md ở gốc là file mới thứ tư.

Phase 1.1 cập nhật thêm Stickman Skill/SKILL.md. Sau khi chốt work/PLAN.md, ghi hai số nguyên twist_frame và outro_frame trong work/phrases.json, giữ nguyên timing. Chạy `python video_qa.py` trong dự án mới để kiểm tra `0 <= twist_frame <= outro_frame < frames30`. Thêm các frame của từng shot vào danh sách do lệnh trả về. HARD GATE 2 bắt buộc dừng chờ duyệt contact sheet trước render toàn bộ. Sheet QA sau xuất không thay thế bước duyệt này.

## Đo âm thanh Phase 1.1

FFmpeg loudnorm trả về input_i và input_tp của PCM và AAC giải mã. Limiter trước AAC khởi điểm −1.5 dBFS ở 192 kHz. Đích sau AAC là −14 ±1 LUFS và ≤ −1.5 dBTP. Các cặp số dưới đây lần lượt là LUFS và dBTP.

| Tín hiệu | Limiter dBFS | PCM 48 kHz | AAC 192 kb/s | Kết quả |
|---|---:|---|---|---|
| Xung mạnh | −1.50 | −14.21 / −1.56 | −14.22 / −5.57 | PASS |
| Va chạm lần 1 | −1.50 | −15.48 / −1.51 | −15.52 / −1.76 | FAIL loudness |
| Va chạm sau chỉnh gain | −1.50 | −14.15 / −1.51 | −14.18 / −1.58 | PASS |
| Sát ngưỡng lần 1 | −1.50 | −14.02 / −1.50 | −14.02 / −1.16 | FAIL true peak |
| Sát ngưỡng sau tăng headroom | −2.19 | −14.07 / −2.19 | −14.08 / −2.02 | PASS cả MP4 cuối |

Mỗi lần thử đọc lại mix_raw.wav sạch, giảm trần limiter bằng mức vượt cộng 0.35 dB nếu peak cao và chỉnh gain nếu loudness lệch chuẩn. Tối đa bốn lần, dừng nếu vẫn lỗi. work/audio_qa.json lưu kết quả từng lần. Chỉ ghép nguyên luồng AAC đạt chuẩn và đo lại trên MP4 cuối. Không tái mã hóa từ MP4.

## Kiểm chứng trên dữ liệu giả lập

| Kiểm tra | Kết quả |
|---|---|
| Git diff --check, bash -n cho hai script, node --check và Python compileall | PASS |
| Setup mới, so sánh từng byte các file .py, .mjs và finish.sh | PASS |
| Node render canvas 2D giả 60 frame và mix ba tín hiệu sin 2 giây | PASS |
| PyCaps tập giả 7, classic tập giả 6, legacy có ASS | PASS từng đường, 60 frame, −14.07 LUFS, −8.99 dBTP |
| Đọc lại vùng phụ đề trên MP4 giả PyCaps và classic | PASS cả hai |
| During the / Austro-Prussian | PASS tối đa 742 px |
| The Smithsonian's / National | PASS tối đa 842 px |
| Robert Conroy / befriended | PASS tối đa 653 px |
| American troops / capture | PASS tối đa 760 px |
| Thiếu words.json, timing ngoài clip, thiếu dependency PyCaps, thiếu JPEG | PASS từng lỗi đều chặn xuất |
| Clip lỗi tổng hợp | PASS phát hiện đủ hình đen, freeze, lệch AV, LUFS, true peak và sai số frame |
| Clip 22 giây | PASS 660 frame, −14.11 LUFS, −8.96 dBTP |
| Marker âm, đảo thứ tự, ngoài clip, sai kiểu, trùng frame cuối, thiếu một hoặc hai mốc | PASS kiểm tra biên, chặn plan thiếu mốc và ghi ước lượng khi xuất legacy |
| Sheet 40 mẫu trên 22 giây | PASS có frame 0, twist 610, outro 632 và cuối 659, kiểm tra màu hai đầu |

Với bốn câu, đo vùng chữ từng hàng trên 30 frame/câu gồm đỉnh bounce. Tâm x=540 ±0.5 px, x trong 102–978, hai hàng không chồng, tối đa 20 ký tự/hàng. Mốc bố trí y=1276 và 1410 là tâm ô trước dịch chuyển bounce. Đã kiểm tra dữ liệu timing giữ nguyên. Từ đơn quá dài được co theo chiều rộng theo mục 4.8.

## Quy ước và giới hạn

Trong work/phrases.json đặt twist_frame và outro_frame (đếm từ 0 ở 30 fps) để chọn chính xác. Thiếu mốc thì kit ước lượng từ câu cuối, thời lượng lời hoặc tỷ lệ clip và ghi vào estimated trong work/qa_sheet.json. Cần người xem xác nhận ý nghĩa cảnh. Chưa xác nhận twist của các tập thật.

FFmpeg từng ghi xen kẽ log audio và video khiến đếm sai. Tách hai lượt giải mã đã khắc phục. QA kiểm tra hình 1080×1920 ở 30 fps, thời gian audio sai tối đa một frame, freeze từ 0.4 s và hình đen. Đồng bộ timestamp không xác nhận lời khớp nội dung. Bài thử không đánh giá đồ họa 3D hoặc chất lượng tập thật.

## Môi trường và chạy lại từ gốc repo bằng PowerShell

- Python 3.10+ cho runner, kể cả legacy. Đã thử Python 3.11 với NumPy 2.4.6, Pillow 13.0.0, imageio-ffmpeg 0.8.2, Python Playwright 1.66.1, Chrome cục bộ và PyCaps 0.3.0 của Franco Zanardi tại commit e2d36edfa08e3307d65b15bb20f17399dc2c9b40. Dùng đúng bản Git trong SKILL.md.
- FFmpeg 9.0.2 trong venv với AAC, libx264, libass, loudnorm, ebur128, alimiter, blackdetect và freezedetect. Máy thiếu FFmpeg trên PATH nên mix.py dùng imageio-ffmpeg.
- Git Bash, Node 24, npm cache có playwright-core 1.66.1 cho trình render Node, tách biệt với Python Playwright. Chạy offline trong thư mục mới, không dùng dự án có dữ liệu.

```powershell
$py = (Resolve-Path .venv/Scripts/python.exe).Path
$smoke = (Resolve-Path 'Stickman Skill/kit/tests/smoke.py').Path
$dir = & $py -c "import tempfile; print(tempfile.mkdtemp(prefix='mt-phase1-'))"
$env:npm_config_offline = 'true'
& D:\Git\bin\bash.exe 'Stickman Skill/kit/tools/setup.sh' $dir.Replace('\','/')
if ($LASTEXITCODE) { throw 'Setup failed' }
Push-Location $dir
try { & $py -u $smoke } finally { Pop-Location }
```

## git diff --stat lịch sử cuối Phase 1, trước Phase 1.1 và trước stage

```
 Stickman Skill/kit/tools/finish.sh        | 25 ++++-------
 Stickman Skill/kit/tools/finish_video.py  | 74 +++++++++++++++++++------------
 Stickman Skill/kit/tools/mix.py           |  7 ++-
 Stickman Skill/kit/tools/pycaps_frames.py | 20 +++++++--
 Stickman Skill/kit/tools/render.mjs       | 10 ++++-
 Stickman Skill/kit/tools/setup.sh         | 18 +++++---
 6 files changed, 97 insertions(+), 57 deletions(-)
```

## Danh sách ignored, gộp thư mục, chỉ tên đường dẫn

```
.venv-tts/
.venv/
Stickman Skill/.env
Stickman Skill/kit/tests/__pycache__/
Stickman Skill/kit/tools/__pycache__/
animation-engine/
bucket-war/frames/
bucket-war/mix.wav
bucket-war/mix_raw.wav
bucket-war/music.wav
bucket-war/node_modules/
bucket-war/out/bucket-war.mp4
bucket-war/sfx.wav
bucket-war/voice.mp3
bucket-war/work/check.wav
bucket-war/work/finish.log
bucket-war/work/mix.log
bucket-war/work/premaster.log
bucket-war/work/qa.log
bucket-war/work/render.log
emu-war/frames/
emu-war/mix.wav
emu-war/mix_raw.wav
emu-war/music.wav
emu-war/node_modules/
emu-war/out/emu-war.mp4
emu-war/sfx.wav
emu-war/voice.mp3
liechtenstein-81/__pycache__/
liechtenstein-81/frames/
liechtenstein-81/mix.wav
liechtenstein-81/mix_raw.wav
liechtenstein-81/music.wav
liechtenstein-81/node_modules/
liechtenstein-81/out/liechtenstein-81.mp4
liechtenstein-81/sfx.wav
liechtenstein-81/voice.mp3
liechtenstein-81/work/__pycache__/
liechtenstein-81/work/export.log
liechtenstein-81/work/mix.log
liechtenstein-81/work/names.wav
liechtenstein-81/work/qa.log
liechtenstein-81/work/render.log
motion-skills/
napoleon-bunnies/frames/
napoleon-bunnies/mix.wav
napoleon-bunnies/mix_raw.wav
napoleon-bunnies/music.wav
napoleon-bunnies/node_modules/
napoleon-bunnies/out/napoleon-bunnies.mp4
napoleon-bunnies/sfx.wav
napoleon-bunnies/voice.mp3
out/compare_captions_10s.mp4
out/test_pycaps_10s.mp4
out/tts_test/
out/tts_test_v2/
out/tts_test_v2/kokoro_am_adam_clean.mp3
out/tts_test_v2/kokoro_bm_george_clean.mp3
out/tts_test_v2/qwen3_v2_clean.mp3
out/tts_test_v2/qwen3_v2_raw.mp3
pig-war-modeB/voice.mp3
pig-war/__pycache__/
pig-war/frames/
pig-war/mix.wav
pig-war/mix_raw.wav
pig-war/music.wav
pig-war/node_modules/
pig-war/out/pig-war.mp4
pig-war/sfx.wav
pig-war/voice.mp3
pig-war/work/listen.wav
pig-war/work/mix.log
pig-war/work/qa.log
pig-war/work/render.log
sergeant-stubby/__pycache__/
sergeant-stubby/frames/
sergeant-stubby/mix.wav
sergeant-stubby/mix_raw.wav
sergeant-stubby/music.wav
sergeant-stubby/node_modules/
sergeant-stubby/out/sergeant-stubby.mp4
sergeant-stubby/sfx.wav
sergeant-stubby/voice.mp3
sergeant-stubby/work/check_bark.wav
sergeant-stubby/work/export.log
sergeant-stubby/work/mix.log
sergeant-stubby/work/ordinal.wav
sergeant-stubby/work/qa.log
sergeant-stubby/work/render.log
stickman-video-director/
tts-local/
tts-models/
wojtek-bear/frames/
wojtek-bear/mix.wav
wojtek-bear/mix_raw.wav
wojtek-bear/music.wav
wojtek-bear/node_modules/
wojtek-bear/out/wojtek-bear.mp4
wojtek-bear/sfx.wav
wojtek-bear/voice.mp3
wojtek-bear/work/check.wav
wojtek-bear/work/finish.log
wojtek-bear/work/mix.log
wojtek-bear/work/premaster.log
wojtek-bear/work/qa.log
wojtek-bear/work/render.log
```
