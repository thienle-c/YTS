# Minute Twist · Visual Engine V2 RC4

## 1. Kết luận điều hành — PARTIAL

Đã dựng 3 × 600 frame và 24 MP4, kiểm tra đầu ra, chạy cả hai profile V2 qua hậu kỳ và thử lại V1. **Chưa đề nghị đổi mặc định.** Exact determinism giữa phiên Chrome còn FAIL. Hình ảnh đang chờ chủ dự án duyệt. [Mở Cinematic](../versions/v2.9-integrated/rc4/out/minute_twist_rc4_cinematic.mp4) · [Đối chiếu RC3](../versions/v2.9-integrated/rc4/out/minute_twist_rc3_vs_rc4.mp4) · [Bằng chứng](../versions/v2.9-integrated/rc4/manifest.json).

## 2. Trước và sau

Branch feature/visual-engine-v2, ban đầu sạch tại 0717f4a44776df062effba728c7450bd7d2a5c59. Tag v1.1.0-infrastructure trỏ tới 6097814157fa7cc7c0574bdada78471140e82037. [101 SHA trước khi sửa](../versions/v2.9-integrated/rc4/before.json). Đã kiểm tra manifest Intel (145), RTX (792), RC3 (108 và hai bộ 717). Đối chứng dựng lại trong control-rc3. Không sửa tập cũ, driver, Registry, Three r160, không gọi TTS. V1 tiếp tục là đường mặc định. Kit V2 được sao chép độc lập.

## 3. Phạm vi mã

- Stickman Skill/kit/v2/engine-v2 gồm character/{portrait,draw,brush}, expressions/face, rig/{facing,solver}, motion/{acting,cycles}, core/runtime và các module camera, debug, lighting, effects, environment, performance, profiles. Kế thừa môi trường làng, shader, director và LOD RC3. Thay đổi chính thuộc chân dung, trang phục, biểu cảm, dáng, phụ kiện, biến thể và tương tác.
- kit/v2/scene/{story,main,config,benchmark,presets}.js là ví dụ tự chứa từ rc4_bundle.mjs. kit/tools/{render.mjs,setup.sh}, kit/tests/{smoke,smoke_v2}.py, [SKILL.md](../../../Stickman%20Skill/SKILL.md).
- benchmarks/visual-v2/tools/rc4_* cho fixture, thư viện, preview, render, control, metrics, repeat, video, media, sheets, integration và verify. tests/rc4* kiểm tra Node, Chrome, grip và warm-up. Hồ sơ đo nằm ở [rc4](../versions/v2.9-integrated/rc4/).

## 4. Lỗi đã xử lý

Tách tai khỏi mắt ở profile, đưa miệng ra phía trước, che mặt phía sau, xoay thân và boots, thêm chi tiết tóc/râu, chỉnh cổ áo và nhịp phản ứng. Chuyển điểm cầm xuống sát đáy hộp và thêm thanh gỗ. Dùng nhân vật V2 thật trong toàn bảng ánh sáng. Sửa tham chiếu ảnh F510. Smoke V2 đối chiếu ô đầu/cuối của sheet với frame gần nhất trong 60 ảnh giải mã độc lập thay cho dải màu tổng hợp V1. Giữ nguyên phép thử dải màu V1.

## 5. Giới hạn

- FAIL khi yêu cầu mọi pixel giống hệt qua phiên Chrome. Xem mục 10. Chưa cô lập được nguyên nhân ở mức rasterizer.
- PARTIAL cho chuyển động tự nhiên, che khuất, chuyển lớp tóc/phụ kiện ở mọi góc và tương tác hai tay trong không gian 3D. Chưa có va chạm tổng quát. Cổ áo ở góc sát 90° có thể thu thành nét mảnh. Mũ, tóc, túi và chuyển động sau va chạm dùng hàm theo thời gian. Độ trễ cánh tay khi dừng và cơ chế gót/mũi chân là xấp xỉ.
- Locked và Quality giữ camera gốc. Bộ kiểm tra hộp bao báo 284 frame có nguy cơ cắt và 171 frame chạm vùng chữ trên mỗi profile. Đây là cảnh báo hình học, không phải số khuôn mặt thực sự bị cắt. Cinematic ghi 0/0. Dùng sheet có guide khi lên tập thật.
- NOT VERIFIED cho thời gian upload texture riêng, thời lượng warm-up riêng, tách readback khỏi JPEG, memory leak dài hạn, mọi tổ hợp costume/camera, duyệt hình ảnh bởi con người. Không có phép đo nhiều lượt để tính độ bất định hiệu năng.

## 6. Character QA

PASS tự động cho các kiểm tra Node (10/10 gồm cả test gốc), 29 cấu hình khác nhau và 22 mẫu browser (bật/tắt tính năng, reset). [Turnaround](../versions/v2.9-integrated/rc4/out/character_turnaround_rc4.webp) có 24 hướng cách 15° cho ba vai. [12 biến thể](../versions/v2.9-integrated/rc4/out/variants_rc4.webp) · [Hero](../versions/v2.9-integrated/rc4/out/expressions0.jpg) · [Guard](../versions/v2.9-integrated/rc4/out/expressions1.jpg) · [Villager](../versions/v2.9-integrated/rc4/out/expressions2.jpg) ở 0°, 45°, 90° với 20 cảm xúc.

Tôi đã xem mẫu turnaround, biểu cảm và frame giải mã Cinematic ở 360×640 cùng vùng cắt 1:1. F030 thấy rõ viền tóc nâu, F210 hai nhân vật hướng vào nhau. F255/270/285 mắt tách khỏi tai, đầu và thân cùng hướng chạy. Gương mặt vẫn là hình vẽ trên card, không phải đầu mesh 3D. Đây là tự đánh giá, chưa phải duyệt của chủ dự án.

## 7. Animation QA

PASS cho 24 action × 90 mẫu khi truy cập ngược, tọa độ hữu hạn và đối xứng tay pickup/carry/drop. Shot 05 kiểm tra 41 mẫu chân tiếp đất mỗi profile. Độ lệch world tối đa khoảng 8,89 × 10⁻¹⁶ m, tỷ lệ trượt chiếu lại bằng cùng camera dưới 8 × 10⁻¹⁵ chiều dài bàn chân, đạt ≤2%. Số đo là điểm khớp rig, không đo mọi pixel của đế giày. F322/325/327/332/345 cho thấy chuyển từ chuẩn bị sang giật mình, bật lên và hạ xuống. Mũ vẫn nhận diện được. Biến thiên luma mạnh nhất gần F326 đúng đoạn impact.

## 8. Ánh sáng và môi trường

[So sánh V2 A/B/C](../versions/v2.9-integrated/rc4/out/lighting_comparison_rc4.webp) giữ pose, camera và thời điểm F030, tỷ lệ B. [Hướng sáng](../versions/v2.9-integrated/rc4/out/directions_rc4.webp). Đề xuất light B. F090 vẫn đọc được xanh áo, F150 giữ mắt và miệng trong vùng tối, MONO tách nét mặt. F390 có phân lớp nhưng các hàng sau còn che nhau. F450 mặt rõ trên nền mềm. F570 có tiền cảnh hàng rào và nền núi, sắc ấm. Môi trường kế thừa RC3, thay đổi chính ở bố trí và tạo hình crowd. Chưa kiểm chứng riêng mọi nguồn sáng và bóng tiếp xúc theo từng vật liệu.

## 9. Prop và IK

[Đo từng frame](../versions/v2.9-integrated/rc4/contact.json) · [video debug](../versions/v2.9-integrated/rc4/out/prop_interaction_debug_rc4.mp4) · [guide](../versions/v2.9-integrated/rc4/out/camera_diagnostic_rc4.webp). PASS sai số chiếu tâm bàn tay trong F499–539, dưới 5 × 10⁻¹³ px ở ba profile và bốn bài kiểm tra hình học static/pan/dolly/orbit, ngưỡng 3 px. Quy ước card 600 × 1000, gốc (300,975), 0,00225 m/đơn vị ở tỷ lệ mẫu. Giao tia qua grip với mặt phẳng card trước khi giải IK hai đốt. Số đo không chứng minh hai điểm trùng độ sâu. F510, 525, 539 cho thấy tay di chuyển cùng đáy hộp. Shot 09 dùng một tay, chưa có pha thả trong shot này. Pickup/carry/drop hai tay trong thư viện dùng đối xứng trên card.

## 10. Determinism và regression

36 frame phủ 10 shot, chạy tăng, giảm, xáo có seed và phiên mới. PASS cho SHA trạng thái 108/108. Ba thứ tự cùng phiên trùng nhau. So sánh nghiêm cả PNG và RGBA giải mã qua bốn lượt cho kết quả **FAIL**. Visual dùng điều kiện riêng của script, không thay thế exact.

|Profile|Exact|Visual|Frame sai|Pixel đổi|Max kênh|Mean tuyệt đối RGBA|
|---|---:|---:|---|---|---|---|
|[Balanced](../versions/v2.9-integrated/rc4/locked/determinism.json)|35/36|35/36|360|72|4|0,00003930|
|[Quality](../versions/v2.9-integrated/rc4/quality/determinism.json)|34/36|35/36|360 / 390|2 / 58|1 / 8|0,00000024 / 0,00006221|
|[Cinematic](../versions/v2.9-integrated/rc4/cinematic/determinism.json)|33/36|33/36|0 / 360 / 390|689 / 47 / 57|7 / 5 / 7|0,00050106 / 0,00002496 / 0,00004738|

JSON ghi từng tọa độ Y,X, tỷ lệ, SHA và cặp so sánh. Bản đồ khuếch đại ×48 trong từng thư mục out, ví dụ [F000 Cinematic](../versions/v2.9-integrated/rc4/cinematic/out/diff-0-0-3.png) và [F360 Balanced](../versions/v2.9-integrated/rc4/locked/out/diff-360-0-3.png). Tối đa 689/2.073.600 pixel, khoảng 0,0332%. [Thử thêm warm-up](../versions/v2.9-integrated/rc4/warm.json) còn lệch F360 Balanced và Cinematic. Không phát hiện sai state camera, pose, world, animation hay vật liệu được lấy mẫu. Cần đối chiếu texture trước upload và framebuffer từng pass ở phiên mới để phân biệt raster Canvas với WebGL.

PASS cho 600 ảnh khác nhau mỗi profile, không mất actor, lỗi GL, shader warning RC4, transform không hữu hạn hoặc mesh thiếu geometry/material trong phép kiểm tra. Không có kiểm tra độc lập đầy đủ quan hệ cha con hoặc phát hiện mọi trường hợp popping. [Browser](../versions/v2.9-integrated/rc4/browser.json) giữ 165 geometry và 81 texture qua 4 vòng.

## 11. Hiệu năng

Chrome local, ANGLE NVIDIA GeForce RTX 3060 Laptop GPU Direct3D11, DXGI LUID truy vấn động, driver 621.24. [Cấu hình](../versions/v2.9-integrated/rc4/locked/environment.json). Mỗi lượt mới warm-up 30 mẫu trước khi tính 600 frame. V1 là dữ liệu RTX lưu sẵn. Balanced và Quality khóa camera, Cinematic đổi staging. FPS là tốc độ sản xuất frame, video phát 30 FPS.

|Profile|Giây|FPS|Mean ms|Median|P95|P99|
|---|---:|---:|---:|---:|---:|---:|
|V1 RTX|90,02|6,66|150,03|59,03|876,56|945,79|
|RC3 đối chứng|35,70|16,81|59,49|48,46|111,37|157,42|
|[Balanced](../versions/v2.9-integrated/rc4/locked/summary.json)|36,71|16,34|61,18|49,71|114,47|147,79|
|[Quality](../versions/v2.9-integrated/rc4/quality/summary.json)|42,83|14,01|71,37|48,88|202,56|246,90|
|[Cinematic](../versions/v2.9-integrated/rc4/cinematic/summary.json)|33,10|18,12|55,16|47,01|106,71|133,39|

PASS so với RC3 đo lại trong đợt này (+2,82%, giới hạn 15%). So với mốc lịch sử 29,42 s thì tăng khoảng 24,8%, vượt 15%. Quality mất thêm 16,65% so với Balanced. Không dùng Cinematic để chấm hiệu năng camera cố định.

|Mean ms|01|02|03|04|05|06|07|08|09|10|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|V1|62,7|60,4|47,6|63,3|91,2|61,8|890,8|60,3|75,4|86,9|
|RC3|48,7|46,6|39,7|65,9|53,1|54,6|102,1|49,7|76,3|58,3|
|Balanced|52,8|52,3|43,9|72,4|51,4|57,6|103,6|55,2|72,8|49,9|
|Quality|52,3|49,4|40,9|71,6|54,4|59,3|211,5|52,8|71,6|50,0|
|Cinematic|49,7|50,8|40,4|69,8|52,4|54,8|84,0|47,6|53,3|48,8|

Shot 07 giữ 30 actor ở cả 60 frame. Balanced và Quality cùng 343,53 draw calls/frame. Quality vẽ lại 29,95 card thay vì 20,67, submit tăng từ 55,35 lên 158,89 ms. Balanced dùng lại texture theo LOD và key pose, lượng tử hóa cử động nhỏ trong crowd. Quality tăng hệ số chọn LOD lên 1,4 và tắt lượng tử hóa. Không giảm kích thước đầu ra. Chưa đo riêng lợi ích pooling và culling.

## 12. Tài nguyên

Đỉnh mẫu tiến trình và bộ đếm Windows. MiB cho RSS, dedicated và shared. CPU hệ thống, GPU theo bộ đếm, không phải trung bình. Các cột cuối là mean draw calls, số texture, tổng redraw/cache hit và readback kèm JPEG ms.

|Profile|RSS|Dedicated|Shared|CPU %|GPU %|Calls|Tex|Redraw/hit|Read+JPEG|
|---|---:|---:|---:|---:|---:|---:|---:|---|---:|
|V1|960|1171|81|83,4|29,6|203,4|46|2444/217|134,28|
|RC3|1103|535|132|100|16,6|210,0|73|2028/633|22,16|
|Balanced|1160|506|124|84,5|21,5|210,6|73|2030/631|24,21|
|Quality|1213|507|154|93,5|17,7|210,6|58|2587/74|22,75|
|Cinematic|1047|461|125|90,4|12,8|218,6|55|2058/603|21,21|

Encode H.264 riêng cho Balanced, Quality và Cinematic lần lượt 20,17 / 16,19 / 15,95 s. [Chi tiết QA](../versions/v2.9-integrated/rc4/video_qa.json).

## 13. Tích hợp — PASS trong dự án giả lập

[Tổng hợp](../versions/v2.9-integrated/rc4/integration.json). Hai setup V2 mới, mỗi dự án tạo PLAN, marker 39/50, 40 stills trước full render 0–59, words giả lập, ba sóng âm cục bộ, mix, PyCaps và ASS, encode và QA. Mỗi profile 19 kiểm tra ghi PASS. Chạy độc lập về mã scene, Playwright Core tìm được từ node_modules cấp trên. Chưa kiểm tra cài hoàn toàn offline trên máy trắng. Lỗi HTTP 404 đã truy ra favicon.ico. V1 không có visual.json vẫn chạy web/ và đã thử riêng render một frame. V1 có cảnh báo shader đạo hàm cũ.

## 14. Hồi quy Phase 1.1 — PASS

V1 có 23 kiểm tra PASS. Bốn ca phụ đề rộng tối đa 742, 842, 653, 760 px. Hai dòng, ≤20 ký tự/dòng, x=540 ±0,5, x trong 102–978, Y=1276/1410, timing giữ nguyên. Thiếu words, caption ngoài thời lượng, thiếu PyCaps, thiếu frame, đen, freeze, lệch AV, sai LUFS/peak/kích thước đều bị chặn. Sheet 22 giây có 0/610/632/659. Hai encoder phụ đề trên V2 cho AAC −14,07 LUFS, −8,99 dBTP. Stress từ mix_raw.wav qua limiter −1,50 dBFS có AAC −1,16 dBTP nên bị từ chối. Retry từ nguồn ở −2,19 dBFS cho −14,08 LUFS, −2,02 dBTP. Giữ −14 ±1 LU và ≤−1,5 dBTP.

## 15. Git

HEAD giữ nguyên SHA ở mục 2. Chưa stage, commit, push, merge hay tag. Bốn file tracked thay đổi, mã V2, test, công cụ, báo cáo và hồ sơ RC4 mới chưa tracked. Các video, cache, ảnh, dữ liệu runtime và audio không đưa vào Git. Không ghi nhận duyệt phát hành.

## 16. Artifact cục bộ

[FFprobe 24 MP4](../versions/v2.9-integrated/rc4/probe.json) · [SHA-256](../versions/v2.9-integrated/rc4/manifest.sha256). H.264 yuv420p không audio theo thiết kế. Ba bản chính 1080×1920, 600 frame, 20 s. Bản đôi 2160×2000 gồm hai khung nguyên cỡ và dải nhãn 80 px. Giải mã đủ, không phát hiện đoạn đen, đứng hình và sai lệch pane trong bảy bản chính. Thư viện và clip riêng dùng kích thước theo ô minh họa.

- [Balanced](../versions/v2.9-integrated/rc4/out/minute_twist_rc4_balanced.mp4) · [Quality](../versions/v2.9-integrated/rc4/out/minute_twist_rc4_quality.mp4) · [Cinematic](../versions/v2.9-integrated/rc4/out/minute_twist_rc4_cinematic.mp4) · [Slow 0,5× F240–539](../versions/v2.9-integrated/rc4/out/minute_twist_rc4_slowmotion.mp4)
- [V1 và RC4](../versions/v2.9-integrated/rc4/out/minute_twist_v1_vs_rc4.mp4) · [RC3 và RC4](../versions/v2.9-integrated/rc4/out/minute_twist_rc3_vs_rc4.mp4) · [Balanced và Quality](../versions/v2.9-integrated/rc4/out/minute_twist_balanced_vs_quality.mp4)
- [Turnaround 360°](../versions/v2.9-integrated/rc4/out/character_turnaround_rc4.mp4) · [Action library](../versions/v2.9-integrated/rc4/out/action_library_rc4.mp4) · [IK debug](../versions/v2.9-integrated/rc4/out/prop_interaction_debug_rc4.mp4)
- [RUN](../versions/v2.9-integrated/rc4/out/run_normal.mp4) · [0,25×](../versions/v2.9-integrated/rc4/out/run_quarter.mp4)
- [JUMP](../versions/v2.9-integrated/rc4/out/jump_normal.mp4) · [0,25×](../versions/v2.9-integrated/rc4/out/jump_quarter.mp4)
- [LAND](../versions/v2.9-integrated/rc4/out/land_normal.mp4) · [0,25×](../versions/v2.9-integrated/rc4/out/land_quarter.mp4)
- [PICKUP](../versions/v2.9-integrated/rc4/out/pickup_normal.mp4) · [0,25×](../versions/v2.9-integrated/rc4/out/pickup_quarter.mp4)
- [SURPRISE](../versions/v2.9-integrated/rc4/out/surprise_normal.mp4) · [0,25×](../versions/v2.9-integrated/rc4/out/surprise_quarter.mp4)
- [FALL](../versions/v2.9-integrated/rc4/out/fall_normal.mp4) · [0,25×](../versions/v2.9-integrated/rc4/out/fall_quarter.mp4)
- [RECOVER](../versions/v2.9-integrated/rc4/out/recover_normal.mp4) · [0,25×](../versions/v2.9-integrated/rc4/out/recover_quarter.mp4)
- [contact_sheet](../versions/v2.9-integrated/rc4/out/contact_sheet_rc4.webp) · [before_after_all_shots](../versions/v2.9-integrated/rc4/out/before_after_all_shots_rc4.webp) · [character_comparison](../versions/v2.9-integrated/rc4/out/character_comparison_rc4.webp) · [character_turnaround](../versions/v2.9-integrated/rc4/out/character_turnaround_rc4.webp) · [expression_library](../versions/v2.9-integrated/rc4/out/expression_library_rc4.webp) · [lighting_comparison](../versions/v2.9-integrated/rc4/out/lighting_comparison_rc4.webp) · [motion_sheet](../versions/v2.9-integrated/rc4/out/motion_sheet_rc4.webp) · [crowd_comparison](../versions/v2.9-integrated/rc4/out/crowd_comparison_rc4.webp) · [prop_interaction](../versions/v2.9-integrated/rc4/out/prop_interaction_rc4.webp) · [mobile_preview](../versions/v2.9-integrated/rc4/out/mobile_preview_rc4.webp)
- [PNG gốc](../versions/v2.9-integrated/rc4/cinematic/stills/) · [PNG debug](../versions/v2.9-integrated/rc4/out/overlay_525.png) · [Ảnh khác biệt](../versions/v2.9-integrated/rc4/cinematic/out/) · [Toàn bộ thư mục](../versions/v2.9-integrated/rc4/out/)

## 17. Lệnh PowerShell

Tại E:\Videos\YTS, dùng Python venv Phase 1.1 (NumPy, Pillow, imageio-ffmpeg, PyCaps và dependency trong PHASE1_AUDIT.md), Node 24, Git Bash, Playwright/Core và Chrome. Dùng FFprobe trong PATH hoặc bản win32-x64 tại runtime/probe. Ví dụ chỉ cho dự án thử mới.

```powershell
$repo = (Get-Location).Path
$py = "$repo/.venv/Scripts/python.exe"
$env:YTS_PYTHON = $py.Replace('\','/')
$bash = Join-Path (Split-Path (Split-Path (Get-Command git).Source)) 'bin/bash.exe'
$kit = 'Stickman Skill/kit'
& $bash "$kit/tools/setup.sh" sample-v1
& $bash "$kit/tools/setup.sh" sample-v2 v2 balanced
& $bash "$kit/tools/setup.sh" sample-quality v2 quality
Push-Location sample-v2
node render.mjs stills 30
'{"frames30":600,"twist_frame":325,"outro_frame":540}' | Set-Content work/phrases.json -Encoding ascii
$ids = & $py video_qa.py
if ($LASTEXITCODE) { throw 'Invalid PLAN' }
node render.mjs stills $ids
& $py -c "from PIL import Image; import sys; a=Image.new('RGB',(1800,1280)); [a.paste(Image.open(f'stills/f{int(n):04}.jpg').resize((180,320)),(180*(i%10),320*(i//10))) for i,n in enumerate(sys.argv[1].split(','))]; a.save('out/plan.jpg')" $ids
Pop-Location
```

**HARD GATE 2** dừng tại đây với tập thật. Chỉ sau duyệt, vào thư mục dự án và chạy `node render.mjs frames 0-59` cho shot đầu, hoặc `node render.mjs frames 0-599` cho scene mẫu. Khi đã có words.json và mix_raw.wav, chạy `& $bash finish.sh final --episode 8` để encode và QA. Đổi visual.json theo SKILL.md, không tái dùng frame cũ. Khi chuyển dự án hãy tạo thư mục mới, chuyển cast, shot, marker và âm thanh có kiểm soát, giữ nguyên bản V1.

Kiểm tra hồ sơ sẵn có từ gốc repo, không render lại.

```powershell
Set-Location benchmarks/visual-v2
node --test --test-isolation=none tests/v2.test.mjs tests/rc4.test.mjs
& $py tools/rc4_verify.py
```

Để dựng lại hãy dùng bản sao sạch có baseline RTX và RC3 kèm ảnh gốc, không chứa thư mục kết quả rc4 đã niêm phong. Giữ bản sao before.json ở đúng vị trí để tham chiếu. Mỗi lệnh phải thành công trước lệnh kế. Từ benchmarks/visual-v2 với biến môi trường và đường dẫn như trên, dùng FFprobe trong PATH.

```powershell
$r = 'versions/v2.9-integrated/rc4'
$k = "$repo/Stickman Skill/kit"
node tools/rc4_preview.mjs 9
node tools/rc4_library.mjs
node tools/rc4_actions.mjs
node tools/rc4_control.mjs locked
foreach ($mode in 'locked','quality','cinematic') { node tools/rc4_render.mjs $mode }
& $py tools/rc4_metrics.py
& $py tools/rc4_repeat.py
node tests/rc4_browser.mjs
node tests/rc4_contact.mjs
node tests/rc4_warm.mjs
& $py tools/rc4_sheets.py
& $py tools/rc4_video.py
& $py tools/rc4_media.py
foreach ($mode in 'quality','balanced','v1') {
  $project="$r/runtime/QA-$mode"
  $test='smoke_v2.py'
  if ($mode -eq 'v1') { & $bash "$k/tools/setup.sh" $project; $test='smoke.py' }
  else { & $bash "$k/tools/setup.sh" $project v2 $mode }
  if ($LASTEXITCODE) { throw 'Setup failed' }
  Push-Location $project
  try { & $py "$k/tests/$test" *> smoke.log; if ($LASTEXITCODE) { throw 'Smoke failed' } }
  finally { Pop-Location }
}
& $py tools/rc4_integration.py
& $py tools/rc4_verify.py --seal
```

Lệnh verify kiểm tra tính toàn vẹn của bộ bằng chứng. Kết quả exact phải đọc riêng theo mục 10.

## 18. Profile đề xuất

Nếu được duyệt, dùng **Balanced với camera Cinematic** làm điểm xuất phát cho cảnh mới. Kiểm tra guide trên từng shot. Quality chỉ đáng chọn sau đối chiếu ảnh gốc với cảnh cụ thể. Tôi chưa thấy lợi ích rõ ở kích thước điện thoại tương xứng với chi phí crowd.

## 19. Quyết định

**PARTIAL — chưa đủ điều kiện đổi mặc định production.** Giữ V1 và chỉ thử V2 theo lựa chọn. Chờ chủ dự án duyệt hình ảnh, đánh giá rủi ro exact và cho phép riêng trước khi phát hành, push, merge, tag hay làm tập thật.
