# Phase 2.0 · Biên bản preview trước HARD GATE

Đã dừng ở mục 7. Git ban đầu sạch trên feature/visual-engine-v2, HEAD 6097814157fa7cc7c0574bdada78471140e82037, đã fetch origin và xác nhận tổ tiên Phase 1.1 cùng tag v1.1.0-infrastructure.

## Phạm vi xác minh

- Mốc danh nghĩa 1080×1920, 30 fps, 20 giây, 10 cảnh, 600 frame. Chỉ xuất 50 vị trí chuẩn và 322, 325, 327, 332. Không dựng MP4. Audio, TTS, caption đều tắt.
- PASS danh sách 54 vị trí và 54 cặp JPEG/PNG đúng kích thước. Không có ảnh đen theo kiểm tra luminance và xem sheet. 30 ảnh pose riêng, 3 biến thể ánh sáng bổ sung ở F030. PASS kiểm tra lại SHA-256 của 14 đầu vào và 145 ảnh gồm 4 sheet theo manifest.
- PASS ở các mẫu cho số actor theo shot, cờ visible, ma trận hữu hạn, WebGL getError và không ghi nhận lỗi console hoặc shader. Đã kiểm tra bằng mắt các sheet, chưa thấy mất nhân vật chính, mất asset, chữ đảo chiều hay camera xuyên hình nghiêm trọng ở các mốc. Không có chữ trong cảnh ngoài dấu chấm than. Không kết luận cho frame chưa xem hoặc mức che khuất của từng người ở hàng sau.
- Thiết bị WebGL trong lượt preview là ANGLE Intel UHD Graphics D3D11, Chrome 159.0.8154.108, Three.js r160. Chưa đo thời gian, VRAM, RAM, draw calls, tốc độ GPU, độ mượt liên tục hay tính tái lập khi đảo thứ tự. Không gắn nhãn RTX 3060.
- Đã sửa lỗi setup của bản thử. Shot 01 dịch điểm ngắm để tóc không chạm cạnh phải ở F045/059. Shot 05 đổi tốc độ vì các mẫu 15 frame gần trùng pha. Shot 09 tách trạng thái mở nắp khỏi Shot 06. Các bản nháp chỉ lưu ở cache. Không sửa kit, shader, pipeline audio, phụ đề hoặc tập cũ.

## Các cảnh cần duyệt

| Shot | Frame | Quan sát |
|---|---|---|
| 01 | 000–059 | Hero chớp mắt ở 015, cười ở 030, nghiêng đầu trong khung cận. Viền đậm, tóc và chân mày gần màu nhau. |
| 02 | 060–119 | GOLDEN nhuộm cảnh và áo. Bóng trên khuôn mặt gần như giữ nguyên, không có rim riêng. |
| 03 | 120–179 | Mắt và miệng mở rõ từ 150. TWIST đổi nền tím, độ sáng mặt cao, không có đèn rọi vật lý. |
| 04 | 180–239 | Cánh tay chỉ rõ ở 195 và Guard phản ứng ở 210. Hai thân người vẫn hướng về camera. |
| 05 | 240–299 | Chân duỗi và co khác nhau ở 240/255. Tóc che phần mắt khi nhìn nghiêng. Bụi có cạnh phẳng ở 270. Cần video để kiểm tra trượt chân. |
| 06 | 300–359 | 322 bắt đầu lấy đà, 325 nén và mở hộp, 327 kéo giãn, 332 gần hạ xuống. Mũ đi cùng đầu. |
| 07 | 360–419 | 30 actor mỗi mẫu. Hero đứng trước. Hàng sau che nhau ở 360 và nhạt dần theo fog ở 419. |
| 08 | 420–479 | Nét chuyển từ hàng rào sang Hero, tiền cảnh che cẳng chân cuối cảnh. Mặt trước tiếp tục quay theo camera. |
| 09 | 480–539 | Villager vươn tay và hộp rời bệ. Điểm nắm khó đọc ở 525, bàn tay chạm mép hộp, không có ngón ôm hoặc khóa tay vào mesh. |
| 10 | 540–599 | Hàng rào, ba người, nhà và núi tạo lớp. Sương vàng làm giảm phân biệt nền và nhân vật ở cuối. |

## Đọc sheet

- contact_sheet.jpg gồm 10 hàng × 5 cột 9:16, ảnh 1896×7448. motion_sheet.jpg gồm các cảnh 05, 06, 09, ảnh 2256×2694.
- character_sheet.jpg 2696×1650. Happy dùng grin, Angry dùng stern, Confused dùng nervous. Walk dùng step. Hero chạy bằng march nghiêng tăng tốc. Guard và Villager dùng tư thế bước nghiêng thân. Hold đặt hộp minh họa trên pose belly, không phải kiểm tra khớp cầm vật 3D. Khuỷu và tay ở pose reach gần sát giới hạn ngang của card.
- lighting_comparison.jpg 2240×1162 giữ camera, khung, pose và thế giới ở F030. Chỉ đổi preset và tint tương ứng. MONO lấy logic night với saturation bằng 0 từ sergeant-stubby/web/story.js dòng 8.

Xem [audit có dẫn dòng](ENGINE_AUDIT.md), [cấu hình và lệnh chạy](../README.md), [manifest](../baseline/v1.1/manifest.json). Chờ duyệt trước mọi lượt đo tải hoặc render đầy đủ.
