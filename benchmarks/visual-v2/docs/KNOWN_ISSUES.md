# Giới hạn tại RC3

|Mức|Phát hiện và ảnh hưởng|Hành động trước phát hành|
|---|---|---|
|Cao với triển khai|V2 là adapter cho benchmark. Hook gắn theo đoạn mã và phụ thuộc hợp đồng scene, chưa kiểm thử setup tập thật.|Chuyển thành entry có version và API chính thức. Chạy dự án giả qua setup và finish trước rollout.|
|Cao với dữ liệu|Chưa có commit do bộ duyệt tự động. Media, raw và metrics chi tiết nằm trong thư mục ignored.|Sao lưu nguyên thư mục trước khi dọn workspace. Duyệt danh sách file nguồn rồi mới checkpoint.|
|Vừa|Locked giữ khuôn V1, có 284 frame cảnh báo biên và 171 cảnh báo giao vùng chữ ước lượng, gồm nhân vật phụ và cận cảnh. Đây là phép thử đối chứng.|Dùng Cinematic để duyệt bố cục. Đối chiếu bbox chữ thật trước sản xuất.|
|Vừa|Thân và đầu vẫn là card. Góc nhìn nghiêng, chuyển qua mặt sau, cổ tay ở góc cực trị và tư thế ngã có thể lộ hình phẳng. Bộ 24 động tác có mức hoàn thiện khác nhau.|Duyệt bổ sung cảnh đặc thù, góc trái/phải, đạo cụ và chuyển động nối dài.|
|Vừa|Đo tay là tâm cổ tay trùng hình chiếu mục tiêu, không bảo đảm mọi ngón tay không xuyên vật. Chân trụ đo tại mắt cá trong benchmark chạy thẳng.|Thử va chạm với đạo cụ khác, thay góc máy và mặt đất nghiêng.|
|Vừa|Bản camera thử dùng vùng cấm xấp xỉ, quy tắc trục thoại do người lập shot giữ. Không kiểm tra mọi hình học hoặc occlusion tự động.|Rà lại đường máy khi thay nhà, cây, vị trí nhân vật. F457 hàng rào đi qua chân trong chuyển máy.|
|Vừa|RAM working set và shared tăng. Chưa chạy dài hàng giờ, chưa đo đầy đủ 600 frame Quality. Không có phép đo GPU upload riêng của RC3.|Đo Quality, giám sát bộ nhớ dài hạn và tái lập trên máy khác nếu phát hành.|
|Thấp|Baseline cũ giữ nguyên F325 FAIL. Cả hai lượt RC3 được đánh giá theo ngưỡng nghiêm ngặt mới.|Không dùng ngoại lệ cũ để bỏ qua sai lệch mới.|
|Phạm vi|Không audio, không phụ đề, không TTS, không kiểm chứng sử liệu trang phục minh họa.|HARD GATE 1 và 2 vẫn áp dụng cho tập lịch sử.|
