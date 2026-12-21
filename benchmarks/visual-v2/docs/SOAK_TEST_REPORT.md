# Soak test V2 · 22/12/2026

**PASS trong phạm vi thời lượng thử.** Một browser chạy liên tiếp 5×600 frame và một browser mới chạy 600 frame. Mỗi phiên warm-up 30 mốc, đủ 10 shot gồm 30 actor, DOF, camera và nâng vật. WebGL xác nhận RTX 3060 Laptop GPU. [Dữ liệu sau sửa](../versions/pilot/post-soak.json) · [Thử vòng đời](../versions/pilot/lifecycle.json). Lệnh từ benchmarks/visual-v2 là `node tools/pilot_soak.mjs --post` và `node tools/pilot_lifecycle.mjs`.

| Vòng | Giây | P95 ms/frame | RSS | Dedicated | Shared | JS heap cuối |
|---|---:|---:|---:|---:|---:|---:|
|1|23,38|59,91|1003,34|458,00|131,22|11,42|
|2|22,88|58,48|907,93|433,90|121,30|11,24|
|3|23,18|59,19|908,62|433,89|121,30|10,29|
|4|23,04|59,59|916,91|433,89|121,30|7,59|
|5|23,04|59,27|919,55|433,89|121,30|18,69|
|Mới|21,69|56,21|1004,45|467,20|130,72|8,57|

Bộ nhớ tính theo MiB. RSS là cực đại mẫu nhóm Node và Chrome. Dedicated/shared lấy theo GPU process bằng bộ đếm Windows. Heap dùng Runtime.getHeapUsage qua CDP, không ép GC. Thời gian gồm render và tạo JPEG trong browser, chỉ chuyển độ dài về Node. Dùng benchmark đầy đủ để đánh giá ngân sách có ghi đĩa.

Mọi vòng kết thúc ở 187 geometry, 55 texture, 106 material trên scene, 19 program và 3 render target hậu kỳ. Không context loss, lỗi GL, shader hoặc warning được runner ghi nhận. Sau vòng 1, GPU ổn định, RSS tăng 11,62 MiB từ vòng 2 tới 5 nhưng thấp hơn vòng 1. Heap dao động, đỉnh cuối cần theo dõi nếu chạy lâu hơn. Phù hợp với cache có giới hạn trong cửa sổ thử, chưa đủ để loại trừ rò rỉ dài hạn.

Lượt trước sửa còn 1 texture và 4 program sau đóng. Test riêng đổi actor, màu áo, kích cỡ vật, chế độ camera và shot phát hiện chỉ 333/335 tài nguyên có sự kiện dispose. Khi lớp môi trường bị gỡ, duyệt scene bỏ sót vật liệu dùng chung. Đã thu hồi thêm palette, texture và vật liệu hạt. Chạy lại bốn vòng thay đổi trên cùng pool ổn định 165 geometry, 55 texture và 19 program. Sau đóng 335/335 tài nguyên được quan sát đã nhận dispose, geometry/texture/target về 0 ở cả hai browser. Còn 95 tham chiếu material khi duyệt scene và bộ đếm 2 program sau dispose. Đây không phải phép đo VRAM được trả về hệ điều hành. Đóng browser khi hết project. Không kiểm chứng thay nóng toàn bộ project trong cùng context.
