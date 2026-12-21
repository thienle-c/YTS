
- 2.0 preflight · 792 outputs / 30 sources OK. Chrome 159, RTX 3060.

- 2.1 lighting · B cân màu và sáng. 27 mẫu mỗi nhóm 62.31 → 62.70 ms, không tính crowd. 0 redraw khi đổi hướng.

- 2.2 character · Style B giữ khoảng thở hơn C, rõ tay chân hơn A. 10 mẫu GL sạch. Cần kiểm tra lề cận cảnh.

- 2.3 angles · Xoay theo camera tại F210/450/525. Cần sửa tai chồng mắt ở góc 3/4.

- 2.4 expression · 20 vector cảm xúc, F030/150/210/325 đã xem. Mặt đọc rõ, cận cảnh locked bị cắt tóc bên trái.

- 2.5 motion · Rig 24 action, 4/4 unit. F270 đã thấy mặt nghiêng. Cần đưa điểm nắm F525 lên mặt trước hộp.

- 2.6 environment · F150/390/450/570. Đã thay hạt vuông, thêm cây cỏ và cờ. Phát hiện gối idle gập quá nhiều.

- 2.7 camera · 7 ảnh cinematic. F030 đủ đầu, F525 tiếp xúc cạnh hộp. Cần chẩn đoán suốt video.

- 2.8 performance · Balanced F390 62 ms, Quality 147 ms. Đã sửa rò cấu hình forceHeight. F030 rõ nét trở lại.

- 2.9 integrated · RC3. Locked 29.417s, Cinematic 28.061s, exact + visual 10/10 mỗi bản, 8 video chính đạt QA. Chờ duyệt tích hợp.
