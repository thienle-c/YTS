# Minute Twist
Phim ngắn lịch sử dọc 1080×1920. V1 mặc định, V2 và V2.5 chỉ dùng khi chọn rõ.

- engine/v25 — nhân vật, camera, renderer, explainer
- pipeline — thoại, âm thanh, phụ đề, encode và QA
- Stickman Skill/kit — V1, V2, vendor, setup và smoke cũ
- episodes — hồ sơ và dự án mới
- tools/blender, assets/blender, scripts — công cụ, khóa phiên bản và CLI
- benchmarks và docs — mẫu thử và báo cáo

[Cài máy mới](docs/development/SETUP.md) · [Phụ thuộc](docs/development/DEPENDENCIES.md) · [Quy trình tập](docs/production/EPISODE_WORKFLOW.md) · [Git và phục hồi](docs/development/GIT_WORKFLOW.md) · [Di chuyển](docs/reports/MIGRATION_REPORT.md).

Chạy scripts/doctor.ps1 trước sản xuất. Nếu thiếu Chrome, GPU hoặc công cụ, xem log và sửa phụ thuộc trước khi tiếp tục. Kiểm tra quyền từng ảnh, font, nhạc và thoại. Giữ LICENSE MIT cùng module explainer. Không đưa model, key hoặc video lên Git.
