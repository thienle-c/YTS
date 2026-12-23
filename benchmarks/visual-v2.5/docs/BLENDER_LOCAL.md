# Blender portable · Minute Twist Phase 2.5

**[The Impossible Delivery · bản thử cơ cấu đóng dấu](../explainer/runs/press03/delivery/out/impossible_press.mp4)** · [Clip 4 giây](../explainer/runs/press03/press.mp4) · [Sheet 8 mốc](../explainer/runs/press03/press.jpg) · [Sheet toàn phim](../explainer/runs/press03/delivery/out/qa_sheet.jpg)

[Blender source](../../../assets/blender/generated/p03/press.blend) · [GLB](../../../assets/blender/generated/p03/press.glb) · [Thumbnail](../../../assets/blender/generated/p03/thumb.png) · [Manifest](../explainer/runs/press03/manifest.sha256)

## Cài đặt

Từ E:\Videos\YTS, Windows x64 có PowerShell, tar.exe và curl.exe. Lệnh sau chỉ đặt RemoteSigned cho tiến trình chạy script do cấu hình mặc định máy này chặn file ps1.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\setup-blender.ps1
```

- Blender 4.5.3 LTS, build 67807e1800cc, Python 3.11.11 AMD64, bpy và exporter glTF đã chạy. Giữ phiên bản r01 tương thích. Không tìm thấy Blender trên PATH hay trong thư mục Blender Foundation chuẩn. Không thay đổi PATH, Registry, driver hoặc thiết lập hệ thống.
- Executable E:\Videos\YTS\.tools\blender\4.5.3\blender.exe. Binary SHA-256 bd9d0d31051b9c54c7651ae65d97bb3cd443624ea8e0691497df591b34805510.
- [ZIP chính thức](https://download.blender.org/release/Blender4.5/blender-4.5.3-windows-x64.zip), [SHA-256 chính thức](https://download.blender.org/release/Blender4.5/blender-4.5.3.sha256) 6b657c8bdd3a7b65b07b9e1ae17eb4be7dd4aa23121da7f3d3354fc2551330a7. Đã xác minh trực tiếp mục Windows x64 và băm lại ZIP cũ 400.100.678 byte. Không tải lại. [Khóa phiên bản](../../../assets/blender/manifests/version.json) và [bảng hash](../../../assets/blender/manifests/blender-4.5.3.sha256).
- Tìm bản đã cài đúng đường dẫn, tiếp theo cache, ZIP r01, cuối cùng tải HTTPS nếu cần. Kiểm hash trước giải nén vào thư mục riêng và đổi tên khi đúng hash exe. Không ghi đè cả khi target lỗi. Giữ bộ r01. Đã thử cài từ ZIP, chạy lại không đổi timestamp và từ chối file sai. Tải toàn bộ từ máy clone trống **NOT VERIFIED**. Phải có các script và manifest trong checkout. Chưa commit.
- Bộ cài tách riêng dưới .tools/blender, cache ở .tools/cache. Asset chỉnh sửa, GLB, collision AABB, preview và metadata gom theo run dưới assets/blender/generated. Mã nguồn, manifest và test có thể quản lý Git. Chỉ dùng Python trong Blender cho bpy. Venv dự án dành cho QA và hậu kỳ.

## Chạy lại

Dùng ID mới cho mỗi lần. Phần tích hợp cần môi trường V2.5 và sandbox e01 cục bộ. Nếu máy khác thiếu e01, tái tạo trước theo [hướng dẫn Explainer](../explainer/docs/EXPLAINER_INTEGRATION_REPORT.md) với ID e01. Chạy lần lượt, dừng nếu một lệnh lỗi.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File scripts/verify-blender.ps1
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File tools/blender/tests/toolchain.ps1
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File scripts/run-blender.ps1 build assets/blender/generated/p04
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File scripts/benchmark-blender.ps1 assets/blender/generated/p04
$dest='benchmarks/visual-v2.5/explainer/runs/press04'
New-Item -ItemType Directory $dest
Copy-Item assets/blender/generated/p04/press.glb $dest
Push-Location benchmarks/visual-v2.5
foreach($label in 'final','seekPress','seekPressfresh'){
  node render.mjs press04 $label ex-press 60 4
  if($LASTEXITCODE){throw $label}
}
Pop-Location
.venv/Scripts/python.exe tools/blender/tests/integration.py press04
.venv/Scripts/python.exe tools/blender/validators/video.py press04
```

Chọn một backend bằng cách thay build bằng EEVEE, CPU, CUDA, OPTIX hoặc thumb sau khi đã build, trước khi xuất PNG tương ứng. Bộ benchmark đầy đủ ở trên dùng máy RTX 3060. Chế độ GPU từ chối nếu không có thiết bị khớp. Có thể dùng CPU riêng. run-blender.ps1 cũng nhận --python để chạy generator khác ở background, factory startup, autoexec tắt và python-exit-code 1.

## Kiểm thử cơ cấu

- Lượt p01 cho thấy trụ bị dẹt do đặt kích thước khi chưa áp dụng phép xoay. p03 đã áp dụng rotation trước, thêm assert kiểm đường kính và xem lại ảnh. [Inventory](../../../assets/blender/generated/p03/inventory.json) có 102 mesh UV, bevel, sáu vật liệu PBR, vật liệu đồng và thép, hai bánh 16 răng quay ngược, 11 con lăn, phong bì, dấu và armature hai xương. Bake bằng keyframe theo 60 Hz từ 1 đến 241, gồm mốc kết thúc. Decimate thử trên proxy sau xuất, giữ nguyên mesh chính. Proxy va chạm là [hộp cục bộ](../../../assets/blender/generated/p03/collision.json), không phải solver vật lý.
- GLTFLoader r160 đọc 17 clip riêng và AnimationMixer phát đồng bộ. GLB khởi đầu ở 1/60 s. Lần thử đầu chặn vì dư một mốc. Sửa bằng cách sao chép mảng thời gian dùng chung rồi trừ gốc mỗi track trước khi tính duration. Mỗi frame kiểm góc drive, pha đảo follower, vị trí thư và hành trình đầu dập. [Metrics](../explainer/runs/press03/final/metrics.json), [seek](../explainer/runs/press03/seek.json). 240/240 JPEG khác hash, không lỗi WebGL, 48/48 phép so SHA-256, pixel và state ở 16 mốc. Không lỗi mép, chồng chữ hay vùng caption trên năm hộp đã đăng ký. Không chứng minh tiếp xúc từng răng hoặc hết xuyên hình ở mọi góc.
- ex-press là đường tùy chọn trong runner. Thay 240 frame [1020,1260) ở giây 17–21 trong bản sao e01. 1.560 frame khác lấy nguyên JPEG trước phụ đề. Hậu kỳ lại sandbox với PyCaps và WAV giả lập. Không render lại tập đã hoàn thành. Chưa nghiệm thu chuyển cảnh, thẩm mỹ, âm thanh và tính liên tục của dấu sáp. Bản e01 vẫn dùng được độc lập.

## Phép đo và quyết định

Bản p02 có lỗi liên tục hình ảnh khi nhảy vào máy, dấu sáp đỏ biến mất. Bản p03 giữ dấu sáp, nén nhẹ và thêm ấn vàng ở lần dập. [Ảnh kiểm sau encode](../explainer/runs/press03/decoded.jpg). Đây là cảnh minh họa nhìn chính diện, có thay đổi tỷ lệ và góc nhìn so với máy ở trước và sau cut.

**Three.js** giữ vai trò renderer chính. Trong Chrome sandbox, WebGL báo ANGLE RTX 3060 Laptop D3D11. Sau 12 frame warm-up, ghi 240 JPEG 1080×1920 trong 7,023 giây, 34,17 frame/s khi xuất offline. Median 27,62 ms, P95 37,76 ms, working set các PID đã thu thập 439 MiB, VRAM dedicated của GPU process 184 MiB. Cả geometry, texture và program về 0 khi đóng. Không suy diễn playback từ tốc độ tạo frame.

Blender dùng cho tạo hình, bake, thumbnail và cảnh đặc biệt. Phép đo Blender là một ảnh 540×960 tại frame 121, 8 samples, mỗi backend một phiên background riêng, đo lệnh render có ghi PNG, không tính khởi động và mở file. Không dùng tỷ lệ thời gian giữa phép đo này và chuỗi Three.js để so tốc độ trực tiếp. Giữ nguyên NVIDIA driver 621.24 và không chạy benchmark GPU song song.

[Đợt p03](../../../assets/blender/generated/p03/) ghi nhận Eevee 2,199 s, CPU 2,069 s, CUDA 0,696 s, OptiX 0,763 s. Lần đầu bộ đếm Windows khởi tạo chậm, peak RAM Eevee chỉ 2,5 MiB nên loại số đo bộ nhớ đó. Tách bước khởi tạo bộ đếm ra trước khi mở Blender để đo lại trên cùng source. Đọc GPU Process Memory Dedicated Usage theo PID và LUID NVIDIA, lấy mức cao nhất quan sát được. Working set là PeakWorkingSet64 của tiến trình Blender. Có thể bỏ sót đỉnh giữa các lần đọc.

### Lượt đo lại timing03

| Engine | Giây mỗi ảnh | RAM MiB | VRAM MiB | Mẫu bộ nhớ |
|---|---:|---:|---:|---:|
| Eevee |2,184|540,0|647,2|27|
| Cycles CPU |1,811|220,9|Không có mẫu GPU|24|
| Cycles CUDA |0,635|375,7|758,9|13|
| Cycles OptiX |0,797|486,0|776,9|15|

[Log và counter](../../../assets/blender/generated/timing03/). Eevee nhận NVIDIA GeForce RTX 3060 Laptop GPU/PCIe/SSE2 qua gpu.platform. Log Path tracing on của Cycles xác nhận CUDA và OptiX trên cùng RTX, CPU dùng i5-11400H. CUDA nhanh nhất trong phép thử nhỏ. Không suy rộng cho cảnh khác.

**PASS kỹ thuật trong mẫu.** [Hai MP4](../explainer/runs/press03/videos.json) đã giải mã toàn bộ với FFmpeg -xerror, kiểm từng timestamp, kích thước, số frame và nguồn 1.800 JPEG. Hậu kỳ 107,47 s, gồm 84,44 s render phụ đề và encode. [QA](../explainer/runs/press03/delivery/work/qa_sheet.json) có đầu, twist 1500, outro 1680 và cuối 1799. AAC −14,71 LUFS, −2,99 dBTP. 39/39 test Node và test_time.py PASS. Lỗi hồi quy V2 Quality F419 đã ghi trước đó vẫn còn mở.

Dung lượng theo tổng byte tệp, MiB. Bộ portable 895,13. Asset p03 8,32, timing03 6,26. Tổng thư mục generated gồm các lượt thử 37,27. press03 khoảng 613,64 gồm JPEG đầu vào, hai lượt trước press01 và press02 lần lượt 2,01 và 669,80. Không xóa dữ liệu.

Thay đổi gồm .gitignore, scripts/*blender*.ps1, tools/blender, assets/blender/manifests, kit/v25/explainer/press.mjs, runner/render25.mjs, explainer/check.py để tái sử dụng hàm so ảnh và tài liệu. Manifest cũ có hash nguồn và tài liệu trước thay đổi. Không sửa hiện vật r01 hoặc e01. Không stage hay commit. V1 vẫn mặc định, V2.5 và cảnh GLB bật theo lựa chọn. Chờ nghiệm thu chung.
