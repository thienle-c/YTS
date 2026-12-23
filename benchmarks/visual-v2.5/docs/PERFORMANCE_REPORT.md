# Hiệu năng

[Telemetry](../runs/r01/technical.json) · [GPU query](../runs/r01/profile/gpu.json). Chrome headless, ANGLE NVIDIA GeForce RTX 3060 Laptop GPU Direct3D11, driver 621.24. DXGI LUID đọc động. Không dùng Intel hay SwiftShader. Mỗi hàng 3 browser mới, 12 frame làm nóng, đoạn chạy 4–7 s, cùng 1080×1920, JPEG 0,965, ghi ra đĩa. P50 và P95 lấy tất cả frame, FPS lấy thời lượng chạy trung vị.

| Cấu hình | Frame/lượt | Ba lượt (s) | Trung vị s | ms trung bình | P50 ms | P95 ms | FPS render |
|---|---:|---|---:|---:|---:|---:|---:|
| V2 Dispatch 30 |90|2,978 / 3,074 / 3,375|3,074|34,91|29,37|54,25|29,28|
| V2.5 Balanced 30 |90|2,219 / 2,355 / 2,296|2,296|25,25|24,93|28,17|39,20|
| V2.5 Balanced 60 |180|4,414 / 4,388 / 5,228|4,414|24,66|24,66|32,89|40,78|
| V2.5 Quality 60 |180|4,684 / 4,661 / 5,531|4,684|27,35|26,33|34,48|38,43|

V2.5 30 giảm 25,31% theo phép đo này nhưng cảnh, pose, driver xuất và vật liệu khác. **Ngân sách ≤15% cùng workload tương đương chưa xác minh.** Tăng gấp đôi frame ở cùng scene tăng tổng thời gian 92,23%. Quality thêm 6,13% ở 60 Hz. Benchmark ba giây không đại diện toàn phim. Không đạt tốc độ render realtime 60.

## Bản bàn giao

1.800 frame Balanced mất **75,82 s**, tương đương 23,74 frame/s trong khi máy chạy thêm tác vụ khác. Bản trước sửa bù chuyển động ngang mất 47,53 s ở tải khác. Không dùng hai con số này để quy chi phí bản sửa. Thời gian trung bình mỗi frame gồm 0,374 ms đánh giá (rig 0,198 và lấy mẫu simulation 0,019 đã nằm trong đó), 2,434 ms submit main gồm shadow, 0,084 ms submit post, 26,74 ms toDataURL và 2,82 ms ghi. Phần còn lại gồm truyền dữ liệu và lập lịch. RSS đỉnh nhóm process 555,96 MiB, dedicated 157,76 và shared 25,74 MiB theo bộ đếm process, không phải toàn card. Hậu kỳ PyCaps khoảng 158,1 s, Classic 81,77 s, tổng hai lần 239,88 s. Không cộng cả hai cho một bản duy nhất.

Đo riêng bằng EXT_disjoint_timer_query_webgl2 tại giây 5, 18, 27. Trung vị 15 mẫu mỗi pass, shadow 0,194 ms, phần sau shadow trong main 0,328 ms, post 0,346 ms. 45 lần readPixels đồng bộ có trung vị 6 ms gồm chờ GPU, JPEG trên canvas CPU riêng 24,4 ms. Không cộng các phép thử riêng với đường xuất chính. CPU encode ảnh, đọc lại và qua IPC là điểm cần tối ưu trước. Không có canvas raster động cho nhân vật. Chi phí upload riêng **NOT VERIFIED**. Giữ frustum culling, gộp mesh cùng asset, pool, cache geometry/material và dọn resource. Chưa có batch export, atlas hay LOD tự động theo khoảng cách.

## Soak

3.600 frame trong một phiên, hai vòng đầy đủ, không đọc JPEG mọi frame, 25,74 s. Không mất context hay lỗi shader. Cuối mỗi 600 frame có 16/21/21/21/21/21 geometry và 4 texture. Đóng bốn lần, mở lại ba lần, mỗi lần 0 geometry, 0 texture, 1 program. RSS đỉnh trong sáu đoạn lấy mẫu từ 425 tới 463 MiB, dedicated 156–216 MiB, shared 26,6–30 MiB, đoạn cuối gồm khởi tạo lại. Bộ đếm texture ổn định. Không kết luận hết rò rỉ dài hạn hoặc VRAM đã được OS thu hồi hoàn toàn.
