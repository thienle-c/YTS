# Quy trình đề xuất cho người vận hành

Chỉ áp dụng phần production sau phê duyệt. Trong bản thử hiện tại chỉ chạy benchmark.

1. Tạo thư mục dự án mới, lấy nội dung đã xác minh độc lập theo Stage 0. Hoàn thành work/FACT_CHECK.md và script.txt, dừng HARD GATE 1 chờ duyệt chung trước mọi trả phí và dựng tập.
2. Sau duyệt dùng quy trình setup ổn định và nhánh V2 opt-in đã kiểm chứng. Trong bản hiện tại chưa phát hành tùy chọn đó. Giữ ElevenLabs chính, Kokoro am_adam dự phòng, thời gian từng từ và master hiện hành. Không gọi TTS để kiểm tra hình.
3. Sau PLAN.md ghi twist_frame và outro_frame thực vào work/phrases.json, kiểm tra 0 ≤ twist_frame ≤ outro_frame < frames30. Khóa seed, ghi manifest, chọn trang phục và đạo cụ từ tư liệu. Dùng ví dụ V2_API cho nhân vật, ánh sáng, góc và camera.
4. Dựng contact sheet có đầu, cuối, twist, outro và các frame có tương tác. Kiểm tra tầm mắt, bóng, tiêu điểm và caption ở đỉnh bounce. Dừng HARD GATE 2 chờ duyệt contact sheet trước render toàn tập. Quyền tự duyệt nội bộ của benchmark không áp dụng cho tập thật.
5. Sau duyệt render vào output mới. Nếu dùng PyCaps 0.3.0, Impact #FFD700, x=540 ±0,5, rộng không quá 876 px kể cả bounce, x=102–978, hàng y=1276 và 1410, tối đa 20 ký tự mỗi hàng và hai hàng. Truyền bbox thực nếu có. Thiếu dependency phải dừng, không âm thầm đổi sang Classic ASS.
6. Dùng nguyên finish.sh, finish_video.py, pycaps_frames.py và QA. Kiểm tra −14 LUFS ±1, True Peak sau AAC ≤ −1,5 dBTP, AV sync, phụ đề, thứ tự và tính liên tục toàn video. Các phép đo này không áp dụng cho demo im lặng.

## Chạy benchmark

Từ gốc repo với Node 24.13.0, Chrome 159, Playwright Core 1.66.1, Three r160, Python 3.11.9, NumPy, Pillow, OpenCV và imageio-ffmpeg 9.0.2. Cần bộ RTX baseline cục bộ gồm cả file ignored và ảnh preview Phase 2.1. Không tự cài toàn hệ thống. Dùng tên RC chưa tồn tại.

```powershell
& .\benchmarks\visual-v2\tools\v2_run.ps1 -Candidate rc4
```

Runner kiểm tra unit và hash, chạy tuần tự Locked và Cinematic, xuất thư viện, metrics, sheets, video, decode, manifest. Không chạy song song nhiều Chrome. Nếu thiếu preview ánh sáng có thể tạo lại trong workspace thử mới bằng node tools/v2_preview.mjs 1. Không chạy lại preview trong thư mục đã bàn giao khi cần giữ nguyên ảnh trung gian. Bảo quản cả file ignored cùng manifest. Không đẩy media vào Git.
