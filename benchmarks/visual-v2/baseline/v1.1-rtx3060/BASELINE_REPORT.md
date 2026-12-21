# Minute Twist · Phase 2.0B · Bàn giao RTX 3060

**Đã dựng và kiểm tra video. EXACT FAIL 4/10 khớp, VISUAL FAIL 9/10 đạt.** Dùng làm mốc đo và đối chiếu hình ảnh có ghi nhận sai lệch, chưa đạt điều kiện tái lập. Phê duyệt trước đó dành cho preview 10 cảnh. Dừng ở 2.0B.

- [Video 20 giây](out/minute_twist_baseline_v1_1_rtx3060.mp4) và các bản chậm [chạy](out/slowmo_run.mp4), [phản ứng](out/slowmo_reaction.mp4), [hộp gỗ](out/slowmo_prop.mp4), [đám đông](out/slowmo_crowd.mp4).
- [Tổng quan](out/contact_sheet.jpg), [nhân vật](out/character_sheet.jpg), [ánh sáng](out/lighting_comparison.jpg), [chuyển động](out/motion_sheet.jpg). 54 PNG gốc trong stills/fNNNN.png, gồm F322, 325, 327 và 332. Bộ pose thêm 30 ảnh và 3 biến thể ánh sáng. 600 JPEG trong frames. Ba lượt lặp PNG trong stills/repeat.
- [Hiệu năng 10 shot](PERFORMANCE.md) · [Crowd và X3595](CROWD_PROFILING.md) · [18 tiêu chí và 5 ưu tiên](VISUAL_REVIEW.md) · [Audit engine](../../docs/ENGINE_AUDIT.md) · [Manifest](manifest.json) · [CSV](metrics.csv) · [JSON](metrics.json).
- 90,023 s, 6,665 FPS, đỉnh PID GPU Chrome dedicated 1.171,05 MiB, shared 81,44 MiB, 3D 29,58%. Nhóm Chrome và Node đạt RSS 959,98 MiB. Shot 07 chiếm 59,37% thời gian, 1.800 lần redraw. Profile độc lập đo 865,55 ms trong khoảng GPU của color gồm shadow và cập nhật texture. Upload riêng chưa tách được.
- Engine hiện dùng card Canvas 2D trong cảnh Three.js, có shadow, normal/depth, ink, grading và DOF. Giới hạn nổi bật là hướng nhìn billboard, màu vẽ nhân vật phản ứng ít với ánh sáng, tiếp xúc tay và vật thể, chi phí cập nhật card đám đông.

## Điều kiện chạy

Branch feature/visual-engine-v2 tại 6097814157fa7cc7c0574bdada78471140e82037. Thư mục benchmark chưa được Git theo dõi nên SHA Git riêng lẻ không định danh được bộ thử. [environment.json](environment.json) lưu source tại lúc chạy, SHA của main được ghép trước khi thêm probe, argv và lệnh Chrome thực tế. Manifest bổ sung hash các công cụ ở thời điểm bàn giao gồm fixture.mjs và script hậu kiểm. Không sửa manifest Intel, kiểm tra đủ 145/145 hash đầu ra của [preview](../v1.1/manifest.json).

RTX 3060 Laptop, driver 621.24, DXGI LUID 0,68096 ở phiên chính. Mỗi phiên truy vấn lại adapter và kiểm tra renderer trước khi đo. Chrome cục bộ 159.0.8154.108, Playwright Core 1.66.1, Three r160, Node 24.13.0, Python 3.11.9. WebGL powerPreference default, MSAA color 4 mẫu. Renderer thực tế:

```
ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)
```

## QA video

[Biên bản giải mã](video_qa.json). 600 JPEG khác SHA-256. Bản mã hóa thử đầu tiên kế thừa full range yuvj420p từ JPEG, được tách vào .cache/first_fullrange.mp4 và loại khỏi bộ giao. Mã hóa lại trực tiếp từ JPEG bằng libx264 CRF 17, chuyển đúng dải màu TV yuv420p. Không nội suy hoặc làm đẹp.

|Clip|Frame nguồn|Số frame|FPS|Giây|Kết quả|
|---|---|---:|---:|---:|---|
|Chính|0–599|600|30|20|PASS|
|Run|240–299|60|15|4|PASS|
|Reaction|300–359|60|15|4|PASS|
|Prop|480–539|60|15|4|PASS|
|Crowd|360–419|60|15|4|PASS|

Mỗi tệp có đúng một stream video H.264 1080×1920, faststart, PTS đúng thứ tự và số lượng. Không checksum giải mã trùng, không blackdetect, không freeze theo ngưỡng 0,0005 trong 0,4 s. Không ảnh thu nhỏ nào gần frame kề hơn nguồn đúng chỉ số theo sai lệch xám trung bình. Đã giải mã lại bằng OpenCV. Audio, AV sync và caption QA là N/A theo thiết kế. Không lỗi GL, không NaN/Infinity trong matrixWorld của đối tượng hiện và projection đã kiểm tra. X3595 là cảnh báo biên dịch DOF trong warm-up, không có lỗi shader chặn render.

## Tái lập trên cùng RTX và môi trường

[So sánh từng cặp](determinism.json) và [hash trạng thái](repeat.json). Thử tăng, giảm và hoán vị cố định từ settings run-02. Kiểm tra SHA-256 file PNG và RGBA giải mã cho cả ba cặp. Camera, projection, world, vật liệu, pose, animation khớp 10/10 trong phiên, đủ card và không thiếu geometry/material khi kiểm tra. Ngưỡng riêng cho phép lặp cùng phiên bản là ≤0,001% pixel và ≤1/255 mỗi kênh.

|Frame|Pixel khác lớn nhất|Delta tối đa /255|Exact|Visual|
|---|---:|---:|---|---|
|30, 90, 150, 450|0|0|PASS|PASS|
|210|9|1|FAIL|PASS|
|270|11|1|FAIL|PASS|
|325|11|2|FAIL|FAIL|
|390|1|1|FAIL|PASS|
|510|5|1|FAIL|PASS|
|570|3|1|FAIL|PASS|

F325 tăng và ngẫu nhiên khớp. Lượt giảm lệch 11/2.073.600 pixel (0,00053048%) với cả hai lượt còn lại. Kênh B tại (683,785) lệch 2 mức. Chưa xác định được nguyên nhân chính xác. Hash trạng thái không đo nội bộ cache/raster. Đề xuất cô lập đầu ra Canvas, color và DOF trong lượt chẩn đoán riêng nếu được duyệt. Không dùng ngưỡng này cho khác GPU hay thay đổi mỹ thuật.

## Chạy lại có kiểm soát

Các lệnh dưới đây chỉ dành cho một lần chạy mới được duyệt. Cần Chrome cục bộ, DXGI, Windows counters, nvidia-smi, playwright-core, Python với NumPy, Pillow và imageio-ffmpeg. Không chạy với Python -O vì QA dùng assert. Từ gốc kho trong PowerShell:

```powershell
Set-Location benchmarks/visual-v2
$py = (Resolve-Path ../../.venv/Scripts/python.exe).Path
$env:VISUAL_RUN = "rtx-" + (Get-Date -Format yyyyMMdd-HHmmss)
$dir = "baseline/$env:VISUAL_RUN"
foreach ($step in 'render_rtx','check_rtx','profile_crowd') {
    node "tools/$step.mjs"
    if ($LASTEXITCODE) { throw $step }
}
& $py tools/collect_metrics.py
if ($LASTEXITCODE) { throw 'metrics' }
& $py tools/make_sheet.py $dir
if ($LASTEXITCODE) { throw 'sheets' }
& $py tools/encode_rtx.py
if ($LASTEXITCODE) { throw 'video QA' }
& $py tools/seal_rtx.py
if ($LASTEXITCODE) { throw 'manifest' }
& $py tools/compare_versions.py baseline/v1.1-rtx3060 $dir --frames 30,150,325,390,525,539 --out "comparisons/$env:VISUAL_RUN"
```

Bản mới phải dùng thư mục riêng. Tool đọc manifest, xác minh SHA đầu ra và checksum manifest nếu có, không chứng thực tác giả. Giữ cả dữ liệu ignored khi sao lưu. Sai timebase hoặc kích thước chặn so sánh. Kiểm tra warnings trong comparison.json khi thay đổi seed, shot, camera, pose hoặc story. So trạng thái runtime chỉ tại frame có hash chung, bỏ UUID vật liệu giữa phiên. Chênh lệch % là (sau/trước − 1) × 100. Diff RGB tuyệt đối không dùng xếp hạng mỹ thuật. Bộ Intel thiếu số đo toàn video và hash runtime nên các phần đó là N/A.

## Đề xuất 2.1

Tạo versions/v2.1-lighting riêng. Chỉ thử cân ánh sáng mặt, màu fill và độ dày fog. Đối chiếu F030 ở bốn preset cùng pose, F090, F150, F390 và F570 với reference RTX. Giữ camera, seed 20261221, timing, geometry, pose và chuyển động. Kiểm tra mắt và mày đọc rõ ở TWIST, lớp xa còn phân biệt ở GOLDEN và màu áo không lệch ngoài ý đồ. Trình bộ ảnh trước/sau và chi phí từng shot để ngài duyệt trước khi mở rộng. Chưa thực hiện 2.1.
