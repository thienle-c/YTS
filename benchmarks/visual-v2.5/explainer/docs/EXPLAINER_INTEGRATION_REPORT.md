# The Impossible Delivery · Phase 2.5 + Explainer

**[Xem phim 30 giây có âm thanh và PyCaps](../runs/e01/delivery/out/impossible_delivery.mp4)** · [Mobile](../runs/e01/final/mobile.mp4) · [Sạch](../runs/e01/final/clean.mp4) · [Trước / sau cùng thời điểm](../runs/e01/final/comparison.mp4) · [Bản gốc r01](../../runs/r01/delivery/out/delivery.mp4)

**PARTIAL · FINAL HARD GATE**. Phiên e01 dùng Balanced + Cinematic, native 60 FPS, 1080×1920. 1.800 frame xuất trong 51,83 giây trên RTX 3060 Laptop. Hậu kỳ riêng 78,06 giây, gồm 59,73 giây render phụ đề và encode. Phim dùng âm thanh tổng hợp và chữ mẫu. Chưa có lời đọc thật. Chưa đủ căn cứ phát hành Stable hoặc chuyển mặc định.

[A · Máy phân loại, 8 s](../runs/e01/final/A.mp4) · [B · Tuyến thư, 6 s](../runs/e01/final/B.mp4) · [C · Bản vẽ, 6 s](../runs/e01/final/C.mp4) · [D · Giá cước, 6 s](../runs/e01/final/D.mp4) · [Sheet](../runs/e01/final/examples.jpg) · [12 cảnh](../runs/e01/final/library.mp4) · [Sheet hậu kỳ](../runs/e01/delivery/out/qa_sheet.jpg)

[QA](EXPLAINER_QA_REPORT.md) · [Hiệu năng và RAM](EXPLAINER_PERFORMANCE.md) · [Scene API](EXPLAINER_SCENE_LIBRARY.md) · [Nguồn, license và dependency](UPSTREAM_LICENSES.md) · [Manifest](../runs/e01/final/manifest.sha256) · [Phase 2.5](../../docs/MINUTE_TWIST_V25_REPORT.md)

## Phạm vi

- **REUSED** GLB tạo ở Blender, rig và môi trường r01, điều khiển camera, hậu kỳ Minute Twist và toán chuyển động MIT. Không bổ sung renderer r170.
- **ADAPTED** stage và seek theo giây. window.renderFrame(i) gọi window.seekTo(i/outputFPS). Render master với shutter 0. Lớp giải thích compositing trước PyCaps. Vị trí, nét và số đếm không phụ thuộc lần gọi trước.
- **REIMPLEMENTED** máy trong khoảng [15,23) giây, bám thư qua nạp, dập, phân loại. Đường đi liên tục, tách cụm theo trục sâu, nắp mờ dần, mũi tên và vòng sáng. Ngoài đoạn này dùng story, thêm gật phản ứng ở 25,47 s. Giữ cue, twist 25 s và outro 28 s. Không chèn bản đồ hoặc giá vào câu chuyện.
- **REJECTED** cài skill, trình chạy thiếu sandbox, gói template và media ngoài. V1 vẫn mặc định. V2.5 và ex-* phải chọn tường minh. Để quay lại dùng story. Khi thiếu GLB có thể chọn procedural, không tự đổi asset âm thầm.
- **NOT VERIFIED** nghiệm thu mỹ thuật, kiểm âm, chất lượng trên thiết bị thật, tính tương đương kênh tham khảo, GPU khác, độ ổn định dài hạn. V2 Quality F419 còn lỗi độc lập.

## Tái lập trên máy hiện tại

Từ E:\Videos\YTS\benchmarks\visual-v2.5 với dependency đã có và dữ liệu r01. [Script PowerShell](../replay.ps1) yêu cầu ID hoàn toàn mới, dùng tuần tự, không gọi API. Đã thử các bước riêng và kiểm tra cú pháp script, chưa chạy lại nguyên script đóng gói. Chạy từ Git Bash bằng powershell.exe -File ./explainer/replay.ps1 -Run review03.

```powershell
.\explainer\replay.ps1 -Run review02
# Kiểm tra lại riêng bản hiện có
$py = '../../.venv/Scripts/python.exe'
node --test test.mjs ../visual-v2/tests/*.test.mjs explainer/tests.mjs
& $py test_time.py
& $py explainer/media.py e01 check
& $py explainer/check.py e01 regressEx
```

Chọn scene riêng sau khi chép delivery.glb vào một thư mục run mới, ví dụ node render.mjs review02 mapTest ex-2 60 6. Chạy khi GPU rảnh. Từng label phải mới.

## File và Git

- Kit thêm v25/explainer gồm stage, scenes, timeline, graphics, ink, layout, machine, vendor, LICENSE và upstream.json. Chỉnh kit/tools/setup.sh, kit/v25/world.mjs và kit/v25/runner/render25.mjs. Thêm liên kết ở docs/MINUTE_TWIST_V25_REPORT.md.
- Benchmark thêm explainer/{tests.mjs,check.py,media.py,replay.ps1,research-audit.json,.gitignore,docs}. Research và runs là dữ liệu cục bộ được bỏ qua. Phép đối chứng story và F419 nằm ở runs/regressEx. Các bản thử trước khi sửa nằm ở e01/review và e01/seekAll, dùng e01/final để duyệt.
- Branch feature/visual-engine-v2 tại 53aada49a1b273c78ac8d66d2de28dc79595b225, ahead 3 theo ref local. git diff --stat của toàn Phase 2.5 có 4 file tracked, 79 dòng thêm, 34 dòng bớt trong finish_video.py, pycaps_frames.py, setup.sh và video_qa.py. Hai thư mục mới kit/v25 và benchmarks/visual-v2.5 chưa theo dõi nên không nằm trong thống kê đó. Không stage, commit, push, merge hoặc tạo tag.
- Chờ ngài duyệt hình, chuyển động, độ mượt, Blender, hiệu năng, tập thật và Git. Chưa triển khai Inverted Jenny.
