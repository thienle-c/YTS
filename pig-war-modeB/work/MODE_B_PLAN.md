> Cập nhật 20/12/2026 · HARD GATE 1 đã duyệt với ngoại lệ Meta. Chỉ triển khai B2 tới HARD GATE 2. Phần dưới là kế hoạch trước quyết định này.

# Kế hoạch A/B · Pig War · 20/12/2026

**Chỉ chuẩn bị.** [Stage 0](FACT_CHECK.md) đang BLOCKED. Chưa dựng tập, chưa gọi dịch vụ ảnh hoặc giọng. Repo đã có sẵn tại [stickman-video-director](../../stickman-video-director), main và origin/main cục bộ cùng ở 2fea0b1373d4ce147a77c8c77cf8f292985e5f65. Không clone đè, không sửa hai skill.

## Kiểm tra khả năng chạy

- Môi trường PowerShell tại thư mục skill mới, chỉ đặt biến cho phiên hiện tại.

```powershell
Set-Location 'E:/Videos/YTS/stickman-video-director/skills/directing-stickman-videos'
$env:Path = 'D:/workspace/DACN_NCKH/.tools/ffmpeg;' + $env:Path
$env:B6_PYTHON = (Get-Command python.exe).Source
foreach ($style in 'B2','B6') {
    node scripts/autopilot.mjs doctor --style $style
    node scripts/autopilot.mjs style-check --style $style --ratio 9:16
}
```

- Hai bộ kiểm tra phụ thuộc đều đạt. Đã thử cục bộ bằng dữ liệu tổng hợp tạm thời, điều chỉnh kích thước và tốc độ mẫu kiểm thử trong bộ nhớ. B2 dùng [runtime.test.mjs](../../stickman-video-director/skills/directing-stickman-videos/tests/runtime.test.mjs), một hình vuông có vùng an toàn dọc, 26 khung, giải mã đạt. B6 dùng [b6-runtime.test.mjs](../../stickman-video-director/skills/directing-stickman-videos/tests/b6-runtime.test.mjs), blocking-calibration, 60 khung, giải mã đạt. FFprobe xác nhận cả hai ở 1080×1920, 30/1. B6 là bài thử kỹ thuật, không dùng cảnh mẫu cho sản xuất.
- RTX 3060 Laptop GPU được nhận diện. FFmpeg h264_nvenc mã hóa thử 30 khung testsrc2 1080×1920, 30 fps thành công. Đây là phép thử riêng. [B2](../../stickman-video-director/skills/directing-stickman-videos/scripts/autopilot-render.mjs#L351) và [B6 sản xuất](../../stickman-video-director/skills/directing-stickman-videos/scripts/b6_production.py#L578) mặc định dùng libx264. Chưa đo tốc độ tập thật hoặc xác nhận tăng tốc CUDA ở khâu vẽ.
- [B2](../../stickman-video-director/skills/directing-stickman-videos/references/b2-colorful-handdrawn.md) cho phép tạo PNG nhiều lớp từ mã vẽ. Giữ nền trống không người tách khỏi nhân vật theo [hướng dẫn chung](../../stickman-video-director/skills/directing-stickman-videos/references/cross-platform-code-animation.md). Có thể làm bản tùy chỉnh hoàn toàn cục bộ với tranh tự vẽ. Không mặc định đạt chuẩn mẫu.
- [B6](../../stickman-video-director/skills/directing-stickman-videos/references/b6-installed-production.md) cần bộ tranh đúng nhân vật, góc nhìn, tư thế, mốc khớp và kiểm tra nguồn. Chưa có tranh đã duyệt cho người, lợn và tàu năm 1859. Dùng tranh tự chuẩn bị có quyền và phù hợp yêu cầu. Không dùng lại ảnh mẫu, không giả bằng chứng tạo ảnh. Nếu thiếu tài sản, dừng ở phân cảnh. APIMart và các công cụ sinh ảnh là tùy chọn, không có phí API bắt buộc cho phép thử. Không tự gửi dữ liệu hay mua lượt. TTS ElevenLabs sau duyệt là khoản riêng.

## Phương án sau khi qua hai bước duyệt

1. Hoàn thành Stage 0 rồi xin duyệt đồng thời FACT_CHECK.md và script.txt. Chỉ sau khi ngài đồng ý mới dùng bản sao công cụ hậu kỳ trong dự án. Gọi tts_elevenlabs.py một lần cho cả hai bản, speed 1.12, stability 0.35, similarity_boost 0.80, style 0.35 và outro 1 giây. Nếu muốn toàn bộ chuỗi không phát sinh phí dịch vụ, dùng bản thu sẵn có quyền và căn từ cục bộ thay cho ElevenLabs.
2. Giữ nguyên voice.mp3, words.json và work/phrases.json. Chuyển riêng danh sách {w,s,e} sang {words:[{word,start,end}]} cho B2, dùng giây thực trên bản thu ở tốc độ 1×. B6 nhận timeline riêng theo story.json và formats/portrait.json, không dùng chung manifest B2. Chốt N = frames30, 30 khung cuối dành cho outro.
3. Tạo hai thư mục A-B2 và B-B6 ngoài repo. Dùng chung 12 nhịp dự kiến gồm mở đầu, bản đồ, luống khoai, phát hiện lợn, cắt khỏi sự cố, đe dọa bắt, quân Mỹ, tàu Anh, đối đầu, Baynes, thỏa thuận và câu kết. Khóa thời điểm theo lời đã duyệt. Không thay đổi nội dung lịch sử giữa hai bản.
4. A dùng nền giấy, mực mảnh, nhân vật đầu tròn, ánh mắt và đạo cụ chuyển động theo từ. B dùng tranh nhiều lớp, khớp nhân vật, biểu cảm mạnh, camera 2.5D và thị sai. Không gắn bộ xương người cho lợn. Dựng dọc từ đầu và dành khoảng trống phụ đề. Thử cùng đoạn ngắn có tương tác với luống khoai, xem ảnh và chuyển động rồi dừng xin duyệt cả hai trước render dài.
5. Viết bộ xuất hình riêng trong dự án, lấy lớp hình trước khi vẽ phụ đề và ghép âm. Không giả định silent.mp4 sạch chữ. Kiểm tra mẫu không có chữ karaoke, chữ mặc định hay audio trùng. Xuất N khung theo cùng chỉ số cho hai bản. Đây là quy trình tùy chỉnh, không thay xác nhận chất lượng chính thức của repo.
6. Dùng chung một bản nhạc và SFX theo cùng thời điểm, mix.py với lọc 80 Hz, tăng 2 dB tại 120 Hz và 4 kHz, nén giọng 2,2:1. Nhạc và SFX mỗi lớp ở 50% RMS có cổng so với giọng, khoảng −6,02 dB. Giới hạn đỉnh SFX 70% đỉnh giọng. captions.py đọc words.json gốc, Impact 100 px, vàng #FFD700, viền đen, MarginV 400. Chỉ chèn một lần bằng finish.sh. Không dùng đồng thời nhãn Poppins của B2 hoặc Archivo Black của B6.
7. Kiểm tra hai MP4 bằng FFprobe và xem nghe toàn bộ. Cùng fps, số khung, mốc từ, âm thanh, hiệu ứng và cấu hình encode. Kiểm tra cờ, hướng nhìn, tiếp xúc vật thể, chữ che hình, khung đen, đứng hình, mức âm và đỉnh. So sánh khả năng hiểu câu chuyện, đọc chữ, độ rõ hành động và thời gian dựng. Chưa đăng lên nền tảng nào.
