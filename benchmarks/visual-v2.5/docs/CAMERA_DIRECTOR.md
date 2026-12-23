# Máy quay, ánh sáng và hiệu ứng

Xem [PLAN](../PLAN.md), [reel kể chuyện](../runs/r01/review/camera_reel.mp4), [scout](../runs/r01/review/camera.mp4), [thử thủ pháp](../runs/r01/review/directorLab.mp4) và [cơ cấu](../runs/r01/review/macro_cutaway.mp4).

director.mjs chọn góc theo beat. Dolly vào đồng hồ đặt hạn chót. Góc rộng rồi tracking ngang giữ hướng chạy. Máy nâng ở đoạn né và hạ gần đường ray ở đoạn phanh. Góc nghiêng cho thấy khe máy. Từ giây 15 tới 23, focus chạy theo tâm thư, zoom vào bộ truyền rồi trả về người nhận. Reveal mở khung ở giây 25, hold từ giây 28. Lens dùng FOV dọc, eye và focus ở world space. Camera locked tắt easing theo shot, tracking vẫn theo nhân vật.

Scout lấy điểm theo chiều dài đường cong Catmull-Rom, nhìn trước theo tiếp tuyến, đổi hướng bằng quaternion SLERP và bank theo cung. Giới hạn tránh hộp tàu, chưa có tránh va chạm tổng quát, damping trạng thái hay tối ưu composition tự động. DirectorLab thử crane, over-the-shoulder, rack focus, whip, crash zoom, cột tiền cảnh quét khung, match theo dấu thư và reveal. Có frame bị che theo chủ ý khi wipe. Thư trong lab dùng làm mốc bố cục cố định.

[Chín đối chứng ánh sáng](../runs/r01/review/lighting.webp) và [video khóa pose](../runs/r01/review/lightingLock.mp4). B là tái tạo tham chiếu trong hệ shader mới. Day, golden, overcast, night, interior, machine, twist, mono dùng key, hemisphere fill, rim, bóng PCFSoft và fog. AO xấp xỉ từ depth, viền phát hiện chênh depth và vignette. Quality thêm MSAA 4 mẫu, shadow 3072 và cộng sáng lân cận ngưỡng cao. Không có pass volumetric shaft, specular chuyên biệt hoặc bloom có mask đối tượng.

Bụi, hạt khói, tia va chạm, chuyển động phụ, vệt tốc độ lab dùng pool có giới hạn. Hạt khói tàu còn cách điệu. Motion blur tùy chọn 90/180 độ tích lũy bốn subframe tại thời điểm giới hạn trong từng shot. Master dùng OFF. Chữ ghép sau, không bị blur. Đã xem mẫu đối chứng, không đủ bằng chứng loại bỏ mọi ghosting ở mắt khi bật.
