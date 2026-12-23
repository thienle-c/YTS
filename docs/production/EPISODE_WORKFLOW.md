# Quy trình
Trong PowerShell gọi scripts/list-episodes.ps1, scripts/new-episode.ps1 -Number 5 -Slug inverted-jenny khi số còn trống. Tạo metadata trước. Xác minh lịch sử, bản quyền và xin duyệt chung script.txt cùng work/FACT_CHECK.md ở HARD GATE 1. Xin duyệt giọng riêng trước khi dùng dịch vụ. Không tự tạo bằng chứng duyệt.

Sau duyệt, chuẩn bị audio/voice.mp3, scene/story.js, work/PLAN.md và work/phrases.json. Với V2.5 tính i/60, ghi twist và outro đúng timebase. Viết adapter riêng scene/preview.mjs chỉ tạo preview/contact.jpg lấy mẫu toàn thời lượng, scene/render.mjs xuất output/master.mp4 qua hậu kỳ. Không dùng demo làm tập thật.

Gọi scripts/preview.ps1 -Episode 5. HARD GATE 2 dừng chờ duyệt sheet gồm đầu, twist, outro và cuối. Sau duyệt mới chạy scripts/render.ps1 -Episode 5, scripts/qa.ps1 -Episode 5 và scripts/export.ps1 -Episode 5 -Platform youtube. Export kiểm QA và chép riêng, không upload. Receipt metadata/gate1.json, voice.json, gate2.json cần approved=true và sha256 theo đường dẫn tương đối đúng các file liệt kê trong tools/maintenance/project.py. Chỉ ghi sau duyệt thực tế. Xem quy chuẩn PyCaps và loudness trong skills/minute-twist/SKILL.md.

Duyệt fact check và bản quyền tại HARD GATE 1 trước thoại. Duyệt voice riêng. Với V2.5 kiểm tra 60 FPS native. HARD GATE 2 yêu cầu duyệt contact sheet trước render toàn bộ. Kiểm tra audio, caption, đồng bộ và master trước export. Giữ toàn bộ dữ liệu đang sản xuất.
