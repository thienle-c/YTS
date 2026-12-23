# Git và khôi phục
Giữ feature/visual-engine-v2 tại RC1. Phát triển trên refactor/project-structure-v2.5 và tạo branch riêng từng tập. Kiểm tra diff, secrets, staging allowlist và SHA remote. Không ghi đè tag hoặc main.
Khôi phục riêng bằng git worktree add --detach ../YTS-restore v2.5.0-rc.1. Để lấy trạng thái trước commit, giải nén snapshot.zip vào thư mục trống khác, kiểm từng SHA theo manifest.json. Media và model giữ tại chỗ, cần sao lưu vật lý riêng. Không chép đè workspace đang làm.

Phục hồi tham chiếu RC2 bằng git worktree add --detach ../YTS-rc2 v2.5.0-rc.2. Dùng bản sao riêng và ánh xạ migration để khôi phục dữ liệu ngoài Git trong thư mục mới. Tránh ghi đè workspace đang làm.
