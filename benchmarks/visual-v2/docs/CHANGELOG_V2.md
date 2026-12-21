# Thay đổi của nhánh phát triển

- 2.1 Thêm hook trên MeshBasicMaterial, grade preset, bộ đo thay hướng sáng và cờ legacy.
- 2.2 Vẽ lại bằng Canvas, tách brush, chân dung, thân và phụ kiện. Chọn Style B, giảm cỡ đầu từ 1 xuống 0,92 ở lượt chỉnh góc.
- 2.3 Tính yaw camera tương đối và đổi lớp tay, tai và mắt. Điều chỉnh tai sau kiểm tra F210. Tách hướng thân khỏi hướng đầu.
- 2.4 Bổ sung 20 trạng thái, alias story cũ, chuyển biểu cảm và phản ứng nhìn lệch.
- 2.5 Rig hai đoạn và điểm bám. Điều chỉnh độ dài trong pha trụ. Tách độ trễ mũ khỏi độ nghiêng đầu. Bổ sung trình lấy mẫu 24 hành động và clip lưới.
- 2.6 Thêm lớp cảnh, cỏ và đá instanced, mặt nước, cờ, hạt mềm. Điều chỉnh gối đứng yên sau khi xem F390.
- 2.7 Tách đường camera thử khỏi thư viện. Bổ sung tọa độ chiếu, hộp cảnh báo, đường camera và vùng chữ.
- 2.8 Lưu cache card theo slot và độ phân giải. Chọn LOD theo chiều cao hình chiếu, bỏ pha vẫy không liên quan, lượng tử hóa đám đông trong Balanced. Sửa lỗi runner giữ forceHeight và chạy lại phép đo.
- 2.9 RC1 cho thấy gương mặt sát biên và có thể vướng chữ. RC2 chỉnh góc mở, hướng nhìn, tư thế tay và DOF dùng textureLod mức 0. RC3 bù hướng billboard khi chạy, giải điểm nắm bằng giao tia nhìn và mặt phẳng nhân vật. Bổ sung xuất gói, kiểm tra browser và bộ báo cáo. Không áp vào kit.

- 2.9 integrated · RC3. Locked 29.417s, Cinematic 28.061s, exact + visual 10/10 mỗi bản, 8 video chính đạt QA. Chờ duyệt tích hợp.
