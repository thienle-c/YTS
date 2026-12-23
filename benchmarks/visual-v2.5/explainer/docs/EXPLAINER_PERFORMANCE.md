# Hiệu năng e01

[Frame timing và memory JSON](../runs/e01/final/timing-memory.json) · [Mẫu theo frame và tiến trình phim](../runs/e01/delivery/metrics.json) · [Đối chứng](../../runs/regressEx/old/metrics.json) · [Sau tích hợp](../runs/e01/new/metrics.json)

Chrome 159.0.8154.108, Playwright Core 1.66.1, Node 24.13.0. WebGL báo ANGLE NVIDIA GeForce RTX 3060 Laptop GPU D3D11, Three revision 160. Không chạy chồng các benchmark GPU. Mỗi lần mở browser riêng, 12 frame warm-up ngoài số đo. Balanced, Cinematic, GLB khi có 3D, shutter 0, 1080×1920. Tổng đo vòng lặp vẽ, xuất JPEG, CDP, ghi và hash. Thời gian frame dừng trước hash của runner. FPS là thông lượng xuất offline, video phát ở 60 FPS.

| Nội dung | Frame | Giây | FPS | Mean ms | Median ms | P95 ms | RSS / VRAM riêng / shared đỉnh MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| story 15–23 s |480|13,13|36,57|27,12|27,07|30,40|457 / 154 / 23|
| ex-film 15–23 s |480|14,30|33,58|29,55|29,26|33,92|464 / 240 / 23|
| A |480|15,05|31,90|31,10|31,06|34,06|482 / 240 / 23|
| B2 |360|26,78|13,44|74,07|74,44|81,74|477 / 75 / 34|
| C2 |360|14,02|25,68|38,70|38,33|43,97|467 / 75 / 34|
| D2 |360|14,59|24,68|40,34|39,88|45,32|465 / 75 / 26|
| library2 |720|37,16|19,38|51,35|44,12|82,88|499 / 241 / 38|
| Phim |1800|51,83|34,73|28,60|28,27|32,66|524 / 300 / 27|

Đo cặp cùng đoạn và điều kiện, thay đổi nội dung cảnh. Chi phí thời gian tăng 8,9%, VRAM riêng quan sát tăng 86 MiB. Đây là một cặp đo, không tách chi phí nội dung khỏi chi phí engine. Không dùng 75,82 giây bản r01 để suy ra tốc độ tăng do tải máy khác.

Đổi đường vẽ vector để khớp pixel có chi phí. B tăng 12,75 → 26,78 s, C 10,42 → 14,02 s, D 10,20 → 14,59 s, gallery 21,71 → 37,16 s. Canvas vector dùng đọc và chép toàn khung, dù WebGL báo RTX. Không quy toàn bộ thời gian này cho GPU. Đường phim và A không tạo OffscreenCanvas vector.

[Soak](../runs/e01/soakExp/metrics.json) chạy hai lượt 30 s, 3.600 lần draw, 14,36 giây không xuất ảnh, đỉnh 492 / 367 / 31 MiB. Bốn lần đóng scene đều 0 geometry, 0 texture và 1 program trước renderer.dispose(). Đỉnh là mẫu Windows PerformanceCounter của GPU process và tổng WorkingSet64 những PID lấy lúc mở, không bảo đảm bao phủ tiến trình con tạo muộn. Chưa đủ để kết luận không rò dài hạn.
