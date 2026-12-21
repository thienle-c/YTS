# Các quyết định kỹ thuật

|Lựa chọn|Bằng chứng và giới hạn|
|---|---|
|Ánh sáng B|F030 bốn preset. A dịu nhưng ít khối ở TWIST. C có vùng tối rõ trên mặt. B giữ da dễ đọc và giảm ám vàng. Dùng độ phủ alpha, normal xấp xỉ và mask theo màu. Không thêm PBR toàn mặt phẳng.|
|Tỷ lệ B|F210 và 3 sheet 30 pose. A còn mảnh, C sát biên. B có bốt, khớp và áo đọc được ở 360×640. Ba biến thể dùng chung ngôn ngữ hình và khác tỷ lệ.|
|Card theo camera|Giữ đúng hợp đồng normal-depth và bóng. Dùng nét vẽ khác nhau khi quay. Không lật âm ký hiệu. Giới hạn là góc khuất và tính thể tích khi orbit.|
|Mặt phẳng chạy song song đường|Xoay tự động làm trượt chân dù IK đúng cục bộ. Chỉ triệt tiêu yaw của card chạy trong bản thử đường thẳng.|
|Tia nhìn nắm vật|Chiếu neo 3D lên plane trước khi giải IK. Giữ hộp cứng và không làm giả chuyển động hộp bằng co giãn. Chưa suy ra lực hoặc va chạm thể tích.|
|Balanced|F390 sau sửa runner khoảng 52 ms Preview, 62 ms Balanced, 147 ms Quality. Giữ card gốc cận cảnh. Chọn Balanced để duyệt demo, cần duyệt riêng Quality trước khi chọn mặc định thật.|
|Bộ nhớ|Mỗi slot có tối đa bốn mức canvas, dùng lại map cho normal, depth và màu. Tránh readPixels riêng khi đo chính. Không gộp actor vào atlas do rủi ro mip/alpha và đã vượt mục tiêu tốc độ.|
|WebGL2|Hai framebuffer nguồn DOF không dùng chuỗi mip. Đọc mức 0 tường minh ở hai phép lấy mẫu loại X3595 trong phép đo. V1 giữ nguyên.|
|So sánh|Video so V1 với Locked, cùng 600 chỉ số. Cinematic thay đổi camera và điểm nhìn có chủ đích, không dùng để đo riêng lợi ích của tối ưu renderer.|
|Phát hành|Chờ duyệt RC3 và chiến lược tích hợp. Bộ duyệt tự động đã chặn checkpoint cục bộ. Không thử lách kiểm soát hoặc ghi lịch sử Git bằng cách khác.|

- 2.9 integrated · RC3. Locked 29.417s, Cinematic 28.061s, exact + visual 10/10 mỗi bản, 8 video chính đạt QA. Chờ duyệt tích hợp.
