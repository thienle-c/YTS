# Đánh giá hình ảnh · RTX 3060

Đã giải mã toàn bộ video chính 1× và bốn clip 0,5×, đối chiếu ảnh theo chuỗi thời gian cùng [contact sheet](out/contact_sheet.jpg), [chuyển động](out/motion_sheet.jpg), [nhân vật](out/character_sheet.jpg) và [ánh sáng](out/lighting_comparison.jpg). Đánh giá bằng frame mẫu, chưa có lượt người xem trực tiếp liên tục hay kiểm thử điện thoại vật lý. F tính từ 0. Mức ảnh hưởng là nhận xét định tính. Các phase sau 2.1 là đề xuất phân công.

|Hạng mục|Hiện trạng và bằng chứng|Nguyên nhân hoặc giả thuyết cần kiểm chứng|Ảnh hưởng|Hướng xử lý và phase|
|---|---|---|---|---|
|1. Thiết kế|F180, F570 và hàng Neutral có ba silhouette gần giống, phân biệt chủ yếu qua màu và mũ|Cùng tỷ lệ đầu, thân và trục chân trong bộ vẽ card|Cao|2.3 phân biệt vai, dáng và đầu khi nhìn dưới dạng bóng|
|2. Biểu cảm|F030 lông mày Hero nằm trên tóc, F150 mắt và miệng sốc rõ hơn|Neo mày chưa bù đường chân tóc|Cao|2.3 ràng buộc mày theo vùng trán, rà lại khi nghiêng|
|3. Hình khối|F210, F270 tay chân mảnh, ít thể tích|Nét đơn ít biến thiên độ dày|Cao|2.2 thêm khối và sắc độ ở khớp|
|4. Ánh sáng|F030 cùng pose DAY/GOLDEN/TWIST, F150 nền tối mà mặt rất sáng|Card tô sẵn, story chủ yếu đổi tint vàng, không có đáp ứng theo hướng sáng trên nét mặt|Cao|2.1 cân fill và key theo preset, 2.2 thử shading định hướng|
|5. Bóng|F270, F390 có bóng tiếp đất nhưng ít mô tả khối từng chi|Bóng từ mặt phẳng và blob|Vừa|2.4 kiểm tra bóng dưới chân và hướng nắng|
|6. Vật liệu|F510 mặt gỗ có vân, áo và da ít khác biệt khi đổi sáng|Màu vẽ phẳng trên cùng card|Vừa|2.2 tách vùng da, vải, kim loại|
|7. Môi trường|F390, F570 có nhiều lớp cảnh, hạt ambient hiện rõ thành ô vuông|Dấu điểm có biên vuông, nổi trên nền đồng màu|Vừa|2.7 thử mask alpha mềm theo độ sâu|
|8. Bố cục|F210 hai người tách rõ nhưng mắt chưa gặp nhau|Billboard hướng camera, look chỉ dịch nét mặt|Cao|2.3 góc 3/4 và hướng mắt theo bạn diễn|
|9. Chiều sâu|F450 hàng rào và hậu cảnh phân lớp, F570 lớp xa bị vàng lấn|Fog màu chân trời, GOLDEN có fogFar 28|Vừa|2.1 tách màu fog khỏi skyHor, thử dải xa|
|10. Camera|F420–479 camera đổi vị trí nhưng thân vẫn chính diện|Mặt phẳng xoay theo máy, thị sai thân yếu|Vừa|2.3 chuyển góc nhìn giữ nguyên camera kiểm tra|
|11. Chuyển động thân|F240–299 bước Hero chưa rõ trọng lượng. Ô Run của Guard và Villager giống nghiêng người|Chỉ Hero dùng profile chạy, hai mẫu còn lại dùng tilt và step|Cao|2.5 thêm pose tiếp đất, nén và bật riêng từng vai|
|12. Chuyển động phụ|F322, F325, F332 mũ Guard đi cùng đầu|Thiếu độ trễ độc lập của mũ|Vừa|2.5 thử trễ có giới hạn, khóa khi đứng yên|
|13. Tiếp đất|F255–285 chân, bụi và bóng chưa tạo cảm giác chịu lực rõ|Bụi theo phase, chưa có chứng cứ khóa điểm tì|Vừa|2.5 theo dõi chân trong pha chống, đo trượt trước khi sửa|
|14. Tương tác|F525 và F539 hộp rời bệ, thiếu điểm đỡ thuyết phục|Hộp và cánh tay dùng lift nhưng tay vẽ 2D chưa neo vào cạnh hộp 3D|Cao|2.6 chiếu điểm nắm, kiểm tra thứ tự che khuất|
|15. Màu sắc|F090 và F570 GOLDEN có màn vàng dày, TWIST F150 tương phản mặt và nền lớn|Màu fog, tint và độ sáng card chưa cân theo cảnh|Cao|2.1 so cùng mặt ở bốn preset, giữ màu áo dễ phân biệt|
|16. Đọc trên màn nhỏ|F390 Hero dễ thấy nhưng nét mặt hàng cuối mất khi thu nhỏ|30 actor chiếm ít pixel mỗi mặt|Vừa|2.7 kiểm tra ở chiều rộng 360 px, đơn giản hóa hàng xa|
|17. Nhận diện|F030, F210 và F570 giữ nét viền đậm, áo xanh dễ nhận. Phân vai yếu khi bỏ màu|Phụ thuộc bảng màu và phụ kiện|Vừa|2.3 giữ nét viền, thử silhouette đơn sắc|
|18. Chi phí|F390 mất 1.035,27 ms, cả shot không hit cache|Key pose thay đổi liên tục, 30 lần cập nhật texture mỗi mẫu profile|Cao|2.8 thử LOD và cache theo [profile](CROWD_PROFILING.md)|

## Năm ưu tiên thị giác

1. Cân ánh sáng mặt và fog giữa DAY, GOLDEN và TWIST.
2. Sửa vị trí lông mày, tách silhouette và tạo khối chi.
3. Cải thiện eye contact bằng góc mặt phù hợp.
4. Tạo trọng lượng bước chạy và độ trễ mũ.
5. Neo tay với hộp khi nhấc.

[Xem kiểm tra engine](../../docs/ENGINE_AUDIT.md). Chưa sửa hình ảnh hoặc áp dụng đề xuất.
