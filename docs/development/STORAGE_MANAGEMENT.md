# Dung lượng trên Windows

Chạy scripts/storage-report.ps1 để đo byte logic từng file vật lý, bỏ qua reparse point. Thêm -Full để tìm bản trùng nội dung theo SHA-256. Báo cáo riêng ở .cache/maintenance/storage.json. Dung lượng trống thực tế còn phụ thuộc NTFS và ghi đồng thời.

Dừng render, encode và tác vụ resume. Chạy scripts/cleanup.ps1 -DryRun và đọc plan-clean.json trong .cache/maintenance/fs261. Dùng -Apply -Safe cho toàn bộ kế hoạch hoặc chọn -Cache, -Frames, -Benchmarks hay -Duplicates. Chỉ chạy trên Windows. Không sửa biên bản. Lưu deleted-*.json để phân biệt file dọn có chủ ý với dữ liệu mất. -Episode 5 được bảo vệ và trả kế hoạch rỗng. Chạy dry-run mới sau mỗi thay đổi phạm vi.

Chỉ bytecode có nguồn và chuỗi đã được duyệt trong qualified.json nội bộ mới đủ điều kiện. Biên bản này do kiểm toán lập sau khi đối chiếu nguồn, bản xuất, FFprobe, decode FFmpeg và mẫu cần giữ. Không có biên bản thì giữ mọi frame. Không xóa riêng hold của chuỗi đang dùng. Giữ nguồn, asset, model, thoại, phụ đề, thumbnail, master, contact sheet, báo cáo và baseline. Buffer, audio tạm, debug và compositing chỉ xét sau khi xác minh vai trò.

Sau render, CLI hiển thị tổng dung lượng frame để xem xét. Không tự dọn sau QA. Khi cần tái tạo, khôi phục dependencies và asset đúng phiên bản, chạy adapter với seed, fps và thông số gốc trong bản sao riêng, kiểm tra metrics và contact sheet. Không dùng MP4 làm nguồn tái mã hóa. Git không chứa frame hay model. Kiểm thử bằng python -B -m unittest discover -s tests.
