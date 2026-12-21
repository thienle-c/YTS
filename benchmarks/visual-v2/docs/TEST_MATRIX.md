# Ma trận kiểm định RC3

Bằng chứng tính từ benchmarks/visual-v2. R = versions/v2.9-integrated/rc3. Quy ước PASS chỉ trong mẫu đã chạy.

|Nhóm|Bằng chứng|Trạng thái|
|---|---|---|
|Baseline|145 ảnh Intel, 792 đầu ra RTX và 30 file nguồn khớp. Không ghi đè.|PASS|
|Syntax và import|node --check cho MJS, compileall tools, Chrome khởi tạo từng phase, package 15 module chạy từ đường dẫn có khoảng trắng|PASS|
|Unit|4 nhóm trong tests/v2.test.mjs. 20 vector, 24 hành động × 60 mốc, cờ, IK và lookAt. Đã sửa lệch số thực tại mix=1 và chiều dài chân.|PASS|
|Cờ runtime|tests/browser.json có 22 trường hợp. Tắt riêng 10 cờ làm thay đổi ảnh mẫu tương ứng. Bật rồi tắt về legacy trả đúng SHA F030 và khớp PNG V1.|PASS|
|Ánh sáng|versions/v2.1-lighting/preview.json. Đổi hướng không redraw. Ảnh MONO A/B/C độ lệch tối đa giữa kênh bằng 0. Chi phí +0,63% trên 27 mẫu mỗi phía ngoài Crowd.|PASS trong mẫu|
|Alpha, ink, ngược chữ|Kiểm tra trực quan contour và dấu ! trên ảnh. Không có bộ OCR hay đo viền alpha tự động trên mọi pose.|PARTIAL|
|Khung thời gian|R/locked/summary.json và R/cinematic/summary.json. 600 SHA JPEG phân biệt mỗi bản. Locked khớp camera và projection 10/10. Cinematic đổi chủ đích.|PASS|
|Renderer|RTX 3060 Laptop D3D11 ở mỗi lần chạy, 0 lỗi GL, 0 cảnh báo shader. 600 frame kiểm tra ma trận hữu hạn và material đang hiển thị.|PASS|
|Tái lập|R/*/determinism.json, repeat.json. Tăng, giảm, ngẫu nhiên cùng môi trường, SHA PNG và RGBA khớp 10/10, state khớp.|PASS|
|Bộ nhớ|4 vòng 10 cảnh sau thử cờ giữ 81 texture và 164 geometry. Trong vòng chính Locked 73, Cinematic 55 texture. Chưa soak dài.|PASS trong mẫu|
|Chân|R/*/regression.json. 41 điểm contact mỗi bản, kiểm tra trượt XZ giữa các frame trụ liên tiếp. Sai số tối đa dưới 1e-12 m.|PASS trong Shot 05|
|Tay|F499–539, sai số tâm cổ tay chiếu lên điểm nắm dưới 1e-9 px. Không đo thể tích từng ngón.|PASS hình chiếu, PARTIAL va chạm|
|Camera|Cinematic 0 clip và 0 overlap trên 600 frame theo khung mặt ước lượng. Locked còn 284 và 171, giữ để đối chứng.|PASS Cinematic, PARTIAL Locked|
|Tính liên tục|Theo dõi chênh lệch sáng nội cảnh. Đỉnh tại F326 trong phản ứng, F457 hàng rào đi ngang. Đã xem chuỗi mẫu. Không có đo tự động mọi cú giật đầu, xuyên hình, tách bóng hay nhấp nháy.|PARTIAL|
|Video|R/video_qa.json kiểm tra H.264, yuv420p, faststart, PTS, count, duration, black, freeze, duplicate, đối chiếu ảnh thu nhỏ cả hai pane. R/out/decoded.json giải mã 13 video bằng OpenCV.|PASS|
|Âm thanh, caption và lịch sử|Ngoài benchmark hình, vị trí chữ là mô phỏng.|NOT APPLICABLE|
|Tích hợp kit|Gói thử độc lập và tài liệu có sẵn. Chưa chạy một tập thật, setup và hậu kỳ end-to-end.|NOT VERIFIED|
|Git checkpoint|Bộ duyệt tự động từ chối thao tác ghi lịch sử. Không stage hay commit.|BLOCKED|

Lệnh kiểm tra lại không render từ thư mục benchmark

```powershell
node --test --test-isolation=none tests/v2.test.mjs
$env:MT_RC = 'rc3'
& ../../.venv/Scripts/python.exe tools/v2_verify.py
```

Bảo toàn cả .cache/repeat trong từng bản vì kiểm định lại đọc các PNG gốc. Không dọn các tệp ignored trước khi lưu trữ.
