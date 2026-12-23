# Phase 2.6.1

Điểm xuất phát v2.5.0-rc.2 (1a2f64ce). Đã chuyển 22.758 file, 9.865.802.971 byte. Không tính các byte này là dung lượng thu hồi.

- bucket-war, emu-war, liechtenstein-81, napoleon-bunnies, pig-war, pig-war-modeB, sergeant-stubby, wojtek-bear vào episodes cùng registry. modeB có motion_preview.mp4 được Git quản lý, chưa xác nhận master.
- Kit vào engine/legacy/kit. Tài liệu cũ vào skills/minute-twist/legacy. Giữ nguyên vị trí bí mật cục bộ.
- Ba kho độc lập vào vendor. Ba vỏ thư mục gốc chỉ chứa thư mục .git rỗng do Windows từ chối di chuyển. Không sửa ACL.
- TTS và model vào .tools. Ảnh tham chiếu, QA vào assets. Archive, TTS test và chẩn đoán cục bộ vào .cache. PHASE1_AUDIT vào docs/reports.
- Tệp văn bản riêng được thêm trong khi kiểm kê vẫn ở gốc. Không đưa thay đổi riêng vào commit.

Biên bản riêng trong .cache/maintenance/fs261. Khôi phục từ snapshot và bản sao dữ liệu riêng theo mapping, vào thư mục mới. Snapshot chỉ chứa phần chọn lọc. Giữ các kho con và dữ liệu ngoài Git độc lập.
