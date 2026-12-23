# Kiểm thử Phase 2.6.1

Hai lần chạy fs261pre và fs261post trên Windows đều đạt doctor, 39 test Node, timebase, marker và bounce. Cài mới V1 fallback 30 FPS, V2 opt-in và V2.5 opt-in 60 FPS đều đạt. Blender background xuất press.glb, explainer đọc lại, 48 so sánh seek mỗi lần không có lỗi. GPU demo RTX 3060 Laptop. Cảnh thử procedural có 30/30 JPEG trùng SHA-256 giữa hai lượt.

Smoke legacy và V2 kiểm tra PyCaps, ASS, FFmpeg, FFprobe, giới hạn âm thanh, trường hợp lỗi và contact sheet 22 giây. Stress AAC đạt −14,08 LUFS và −2,02 dBTP sau điều chỉnh headroom. Không nới ngưỡng.

Kiểm tra cú pháp Python, Bash, PowerShell và sáu test cleanup đạt. Trường hợp symlink có nhánh mô phỏng nếu hệ điều hành từ chối tạo liên kết. Kết quả chỉ áp dụng cho mẫu đã chạy. V2 Quality F419 vẫn là vấn đề đã biết, chưa kiểm chứng lại toàn bộ baseline.

---

## Archive 2.6

# Hồi quy Phase 2.6
PASS trên Windows x64. git fsck, diff --cached --check, kiểm cú pháp Python, Bash và PowerShell, Node 39/39, test_time.py. Đã thử doctor, cleanup dry-run, list, tạo mới, chặn trùng và chặn render chưa duyệt. Checkout sạch bằng git checkout-index trong đường dẫn Unicode có khoảng trắng, gọi test từ ngoài checkout, setup Git Bash và Chrome RTX xuất 60 frame procedural ở 60 Hz. Dùng dependency Python có sẵn và npm cache, không giả định máy trắng.

- m26 kiểm story 30 Hz và 48/48 so sánh RGBA, SHA, state của ex-press 60 Hz sau Blender background build và GLTFLoader. Kiểm nhân vật và camera trong mẫu.
- m26 lỗi cp do glob cũ, sửa cả nhánh V25. m26b phát hiện script thoại đổi giữa setup và test. m26c chạy lại từ đầu PASS legacy, install2 và install25, gồm PyCaps, ASS, encode, âm thanh, thiếu frame, freeze, QA và metadata. Lỗi in cp1252 sau tạo thư mục sửa bằng UTF-8 và in đường dẫn tương đối, kiểm lại tại đường dẫn Unicode.
- So trước và sau 83.696 file, gồm 340 MP4, 14 voice.mp3 và toàn bộ thư mục tập ngoại trừ credential, không sai hash. Manifest artifact r01, e01, press03 lần lượt 112, 68 và 72 mục khớp. Không tái render tập cũ. Báo cáo chi tiết ở .cache/maintenance/protected.json. V2 Quality F419 là lỗi cũ chưa xử lý. Không thay ngưỡng QA.
- Không thử dịch vụ trả phí, xuất bản, sản xuất trọn tập mới hay tải sạch mọi phụ thuộc. CLI preview/render đòi adapter do tác giả từng tập viết sau duyệt, chưa có adapter tập 5. Không có xác minh độc lập bốn URL đã đăng.
