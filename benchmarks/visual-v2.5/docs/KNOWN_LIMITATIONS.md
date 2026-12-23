# Giới hạn và nghiệm thu

- **FAIL** V2 Quality F419. Đã tái hiện sai khác bóng. Không thay ngưỡng.
- **PARTIAL** V2.5 exact ở 20 mốc Balanced, chưa chạy mọi frame, profile và máy khác. Chưa đo nhiễu bóng toàn cảnh theo thời gian cho V2.5. Checksum state không chứa toàn bộ GPU state.
- **PARTIAL** Nhân vật giàu thể tích hơn nhưng tỷ lệ, tóc, đường viền và biểu cảm không giống hoàn toàn Proportions B. Một số chuyển động tay, ngón và chân mang tính biểu tượng. Chưa chứng minh hết clipping, lệch lớp, xuyên thân hoặc trượt bàn chân trong mọi pose. Crowd 30 có che nhau, đầu và quần áo lặp.
- **PARTIAL** Động tác nặng và va chạm dùng quỹ đạo có ràng buộc. Cần gạt trong master minh họa va chạm theo beat. Chưa có solver đa vật thể, FABRIK, Verlet hoặc động lực học toàn thân. Handoff là demo riêng. Video động tác dùng khung tại chỗ nên không đại diện root motion mọi clip.
- **PARTIAL** Một số shot rất sát, chữ có thể đè mép thư hoặc phần chân. Bản thử camera có che chủ động. Chưa có mask tránh vật tự động cho mắt và vùng chữ. Thử blur trên đoạn chạy, chưa loại trừ ghosting mọi cut. Master tắt blur.
- **PARTIAL** Ba preset có khác biệt chi phí và bóng, chưa có LOD hình học tự động, batch xuất hoặc tự thích nghi. Chi phí upload GPU riêng, benchmark ngang bằng tuyệt đối, mức rò dài hạn và tương thích máy khác đều **NOT VERIFIED**.
- **PARTIAL** Đã xem sheet, frame tĩnh và chuỗi liên tiếp cục bộ. Không xem real-time trọn phim hoặc nghe kiểm âm chủ quan. Chưa có người xem độc lập thử hiểu twist khi tắt tiếng. Không có voice thật.
- **PARTIAL** Kit đã setup và smoke trên máy hiện tại, chưa phát hành. Mẫu phim do code điều khiển có duration 30 s. Đổi phim đòi hỏi sửa module câu chuyện, môi trường, camera, mốc, cue và quy tắc cắt. Bản điều khiển V2 cũ ở 60 Hz dùng frame phân số nên vẫn phụ thuộc các biểu thức legacy. V1 vẫn mặc định.
- **NOT VERIFIED** Không tuyên bố tương đương kênh tham khảo, đủ điều kiện Stable hoặc khả năng làm tập thật trước khi chủ dự án duyệt.
