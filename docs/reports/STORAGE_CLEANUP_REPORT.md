# Kết quả Phase 2.6.1

Hai lượt xóa thủ công sau dry-run, 8.036 lượt thành công trên 8.030 đường dẫn, tổng 2.129.392.407 byte. Sáu cache được tạo lại giữa hai lượt. 2.405 frame tập cũ, 5.617 frame benchmark và 14 lượt dọn cache. Trong đó 288 bản trùng tạm, không cộng hai lần. Không có lỗi xóa. Lần dry-run cuối còn 0 ứng viên.

Chỉ lấy chuỗi đã đối chiếu SHA, số frame, nguồn, FFprobe và FFmpeg decode hoặc demo giả lập vừa kiểm chứng. Giữ mẫu đầu, cuối, keyframe, phần sau các tập cũ, master và toàn bộ bằng chứng QA. Giữ kết quả smoke cần đối chiếu và môi trường thử. Không chạy lại tập cũ. Không cam kết tái tạo từng pixel cho mọi GPU.

Biên bản deleted-*.json trong .cache/maintenance/fs261 là bằng chứng loại bỏ chủ động. Giữ manifest gốc. Không dùng biên bản xóa để coi checksum file đã xóa là khớp.
