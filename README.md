# Minute Twist
Phim ngắn lịch sử dọc 1080×1920. V1 mặc định, V2 và V2.5 chỉ dùng khi chọn rõ.

- engine/v25 — nhân vật, camera, renderer, explainer
- pipeline — thoại, âm thanh, phụ đề, encode và QA
- engine/legacy/kit — V1, V2, vendor, setup và smoke cũ
- episodes — hồ sơ và dự án mới
- tools/blender, assets/blender, scripts — công cụ, khóa phiên bản và CLI
- benchmarks và docs — mẫu thử và báo cáo

[Cài máy mới](docs/development/SETUP.md) · [Phụ thuộc](docs/development/DEPENDENCIES.md) · [Quy trình tập](docs/production/EPISODE_WORKFLOW.md) · [Git và phục hồi](docs/development/GIT_WORKFLOW.md) · [Di chuyển](docs/reports/MIGRATION_REPORT.md).

Chạy scripts/doctor.ps1 trước sản xuất. Nếu thiếu Chrome, GPU hoặc công cụ, xem log và sửa phụ thuộc trước khi tiếp tục. Kiểm tra quyền từng ảnh, font, nhạc và thoại. Giữ LICENSE MIT cùng module explainer. Không đưa model, key hoặc video lên Git.

## Vận hành trên Windows

Trên máy mới làm theo SETUP, phục hồi dữ liệu riêng từ backup, chạy scripts/doctor.ps1 và scripts/list-episodes.ps1. Tám dự án cũ nằm trong episodes/<slug>. Kho độc lập ở vendor, Kokoro ở .tools, dữ liệu sinh tạm ở .cache.

Ví dụ cho một số tập chưa sử dụng, trong PowerShell:

~~~powershell
./scripts/new-episode.ps1 -Number 999 -Slug example-story
# Duyệt lịch sử, bản quyền, lời kể và voice. Chuẩn bị scene adapter.
./scripts/preview.ps1 -Episode 999
# Dừng tại HARD GATE 2 tới khi duyệt contact sheet.
./scripts/render.ps1 -Episode 999
./scripts/qa.ps1 -Episode 999
./scripts/export.ps1 -Episode 999 -Platform youtube
./scripts/storage-report.ps1
./scripts/cleanup.ps1 -DryRun
# Xem biên bản, dừng mọi render trước khi chọn nhóm.
./scripts/cleanup.ps1 -Apply -Cache
./scripts/cleanup.ps1 -DryRun
./scripts/cleanup.ps1 -Apply -Frames
~~~

Xem [quy tắc lưu trữ và tái tạo frame](docs/development/STORAGE_MANAGEMENT.md).
