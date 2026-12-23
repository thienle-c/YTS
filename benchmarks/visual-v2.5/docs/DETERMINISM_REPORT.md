# Tái lập hình và bóng

## V2.5 · PASS có giới hạn

[technical.json](../runs/r01/technical.json) chứa kết quả 20 mốc 0, 83, 148, 296, 468, 583, 733, 780, 827, 852, 889, 990, 1095, 1190, 1300, 1431, 1500, 1614, 1740, 1799. Thứ tự tăng, giảm, đảo bằng LCG seed 39173 và tăng trong browser mới. Không cache ảnh. So sáu cặp mỗi mốc. Độc lập hash state, hash PNG, RGBA đã decode và sai khác. Visual yêu cầu state giống, lệch đỉnh ≤1 mức và ≤0,001% pixel thay đổi.

| Phép đo | Kết quả |
|---|---|
| State được lấy mẫu | 20/20 |
| Visual | 20/20 |
| PNG và pixel exact | 20/20 |

State ghi camera, vị trí và góc thư, root, một tay và một chân mỗi người. Không bao gồm toàn bộ uniform, GPU hoặc mọi khớp. Kiểm tra exact chỉ trong môi trường này. Bản A giữ góc thư từ shot cũ, B còn góc hạt sau tia lửa. Đặt lại góc khi lấy mẫu loại bỏ lỗi theo lịch sử. C và D đều khớp PNG, D gồm bù bàn chân và đã đối chiếu đầy đủ. Không dùng kết quả này để thay phép thử cũ.

## V2 Quality Cinematic F419 · FAIL

Chạy lại shadow419.mjs với hai browser, một vào thẳng F419 và một warm-up đủ F360–419. Cùng ma trận, bias, 30 card, matrixWorld, alphaTest, minFilter, mip, polygonOffset và renderOrder. Khác 6 texel map depth và 14 pixel ảnh (0,000675%, đỉnh 4). Vượt ngưỡng đỉnh. [Trace](../runs/r01/f419/trace.json) · [cold](../runs/r01/f419/false-frame.png) · [warm](../runs/r01/f419/true-frame.png).

Theo [điều tra pilot](../../visual-v2/docs/PRODUCTION_READINESS_REPORT.md), các ứng viên F419 là card 5, 6, 10, 11, 12, 14, 15. Nghi cạnh alpha và chọn mip khi dựng depth. Chưa chứng minh phép lấy mẫu cụ thể dẫn tới sai khác, không quy lỗi cho driver. Chưa sửa V2. V2.5 dùng mesh opaque nên không phụ thuộc phép cắt alpha của card V2. Không thay threshold hay giảm chất lượng bóng.
