# Shot 07 · Đo độc lập

F360–419 chiếm 53,449 s trong 90,023 s (59,37%). 60 frame đều có 30 card phải vẽ lại, không hit. F390 mất 1.035,27 ms. Shot 10 có nhiều tam giác hơn nhưng chỉ mất 86,87 ms/frame. Số tam giác riêng lẻ không giải thích được khác biệt.

Profile trong phiên Chrome riêng, cùng GPU. Các mẫu F365 tới F415 bước 5 và F419. [Dữ liệu](crowd.json) lưu các phép đo riêng. Trung bình ms/frame, gồm những khoảng lồng nhau.

|Phần|JS hoặc thời gian chờ|GPU timer|Diễn giải|
|---|---:|---:|---|
|Shot, ánh sáng, camera|0.025|N/A|Đánh giá story|
|actorsAt và fxAt|0.067|N/A|Tạo pose và key|
|World|0.017|N/A|worldAt và worldState|
|Tra card, so key|0.017 + 0.042|N/A|0 hit, 30 miss mỗi mẫu|
|Card draw tổng|7.333|N/A|Gồm Canvas 2D 7.008 và đánh dấu needsUpdate 0.050|
|texSubImage2D|0.933|N/A|30 lệnh, chi phí gọi API|
|generateMipmap|0.033|N/A|30 lệnh|
|Shadow|1.700|N/A|Wrapper shadowMap.render, có cả lần gọi bỏ qua|
|Color gồm shadow và cập nhật texture|3.800|865.554|Khoảng GPU trội, có thể gồm chờ dữ liệu|
|Normal/depth|0.542|0.169|Pass riêng|
|Ink và grading|0.033|0.435|Pass riêng|
|DOF|0.033|0.534|dofAt thêm 0.033 ms JS|
|renderFrame|12.633|N/A|Gồm các lời gọi JS trên|
|readPixels RGBA|868.217|N/A|Đồng bộ cả việc đang chạy trước đó|
|Canvas JPEG sau đồng bộ|23.408|N/A|Có cả đọc canvas và base64|
|Đợi kết quả query|3.392|N/A|Chỉ lượt profile|
|Browser ↔ Node|~9.307|N/A|Phần dư round trip gồm giao thức, lịch chạy và xử lý khác|
|Giải base64 Node|0.293|N/A|Sau khi nhận|
|Ghi JPEG|2.946|N/A|Từ 60 frame chính, không ghi trong profile|
|Round trip profile|916.957|N/A|Chứa cả readPixels và query|

EXT_disjoint_timer_query_webgl2 đo theo render target. Không cộng readPixels với colorGPU hoặc JS lồng nhau. Chưa tách được upload thực, thời gian raster Canvas bất đồng bộ, bóng và màu thuần trong cùng query. Các khoảng JS rất ngắn chịu độ phân giải đồng hồ. Chưa thể quy toàn bộ 865,55 ms cho upload. Mốc 753,66 ms trước đó khác quy trình, chưa đủ căn cứ gọi là regression.

## Thử nghiệm đề xuất cho 2.8

1. Đo LOD theo kích thước card trên màn hình và bỏ card ngoài frustum trước khi vẽ, tính cả vùng đổ bóng. So viền tóc và tay ở hàng xa.
2. Key hiện chứa toàn bộ pose kể cả pha vẫy trước khi tay vẫy. Thử bỏ tham số không tác động pixel, cache pose và dùng lại card. Invalidate theo trang phục, góc, biểu cảm, ánh sáng và LOD.
3. Tách phần tĩnh dùng texture chung, atlas có padding mip và cập nhật vùng thay đổi. Đo lại số upload, hit, VRAM và colorGPU.
4. Chỉ thử instancing với nhân vật cùng material khi calls còn đáng kể. Kiểm tra sắp xếp alpha và bóng. Chạy từng biến thể riêng trên cùng 60 frame và so với F390. Chưa áp dụng tối ưu nào.

## Cảnh báo X3595

Log chương trình DOF trên ANGLE D3D11 ghi hai dòng giống nhau tại (62,12–86). Fragment shader trong crowd.json có nhánh trả sớm tùy độ mờ rồi vòng 48 mẫu ở GLSL đã ghép dòng 62–65, đọc depth qua coc và màu qua texture2D. Xem Stickman Skill/kit/engine/main.js khoảng 323–331. Tọa độ do trình biên dịch báo không ánh xạ chắc chắn 1:1 sang file JS. Đạo hàm ngầm dùng chọn mip có thể không xác định ở biên phân kỳ, có nguy cơ thay đổi độ mờ hoặc chi phí. Không có lỗi link hay mất context. Chưa có bằng chứng nối cảnh báo với F325 hoặc nghẽn crowd. Đề xuất sau này kiểm tra biên gần/xa với LOD tường minh trong bản thử riêng. Giữ shader nguyên trạng.
