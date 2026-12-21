# Quay lại V1

Production hiện không phụ thuộc vào V2. Không cần reset, đổi tag hoặc xóa dữ liệu.

- Trong thử nghiệm gọi Object.assign(opt,options(0)) để tắt cờ. Shader DOF ở entry thử vẫn dùng LOD 0. Muốn khôi phục pipeline gốc hoàn toàn, dừng browser thử, dùng entry production tại 6097814 trong dự án riêng, không dùng v2_fixture.
- Khi đã tích hợp sau này, chọn engine version V1 trước bước setup, giữ cùng input thoại, caption, story và seed. Nếu đã dùng trường riêng V2 hãy chọn story legacy đã lưu. Không ghi đè bản giao.
- Đối chiếu lại SHA baseline, khung hình đại diện và renderer. Nếu thay đổi shot, làm lại duyệt contact sheet theo quy trình. Khi phát hiện lỗi âm thanh, timing hoặc gate, dừng phát hành và dùng bản ổn định đã xác minh.
