# Minute Twist · Visual Engine V2

Preview 10 cảnh đã được duyệt. Xem [bàn giao 2.0B trên RTX](baseline/v1.1-rtx3060/BASELINE_REPORT.md) để chạy và so sánh benchmark đầy đủ. Video đạt QA nhưng determinism chưa đạt ở F325. Các hướng dẫn preview dưới đây dành cho bộ Intel lịch sử.

## Xem kết quả

- [Tổng quan 10 cảnh](baseline/v1.1/out/contact_sheet.jpg) · [Ba nhân vật](baseline/v1.1/out/character_sheet.jpg) · [Ánh sáng](baseline/v1.1/out/lighting_comparison.jpg) · [Chuyển động](baseline/v1.1/out/motion_sheet.jpg)
- [Ảnh gốc](baseline/v1.1/stills/) · [Manifest preview](baseline/v1.1/manifest.json) · [Kiểm tra engine](docs/ENGINE_AUDIT.md) · [Biên bản preview](docs/BASELINE_REPORT.md)

## Chạy lại từ E:\Videos\YTS trong PowerShell

Dùng Node 24, Git, Chrome cục bộ hoặc Chromium của Playwright và Python trong .venv có Pillow. Máy thử có cache npm của playwright-core 1.66.1. Lệnh cài đặt chỉ cần khi chưa có module này trong benchmark.

```powershell
$bench = 'benchmarks/visual-v2'
if (!(Test-Path "$bench/node_modules/playwright-core")) {
    npm.cmd install --prefix $bench --offline --no-audit --no-fund --no-save playwright-core@1.66.1
    if ($LASTEXITCODE) { throw 'Cần cache npm playwright-core 1.66.1' }
}
$env:YTS_PYTHON = (Resolve-Path '.venv/Scripts/python.exe').Path
node "$bench/tools/run_benchmark.mjs" preview-02
if ($LASTEXITCODE) { throw 'Kiểm tra lỗi preview trước khi tiếp tục' }
```

Dùng tên mới mỗi lần, ví dụ preview-03. Kết quả ghi vào versions/preview-02. Mặc định v1.1 dành cho lần dựng đầu ở baseline/v1.1. Runner từ chối thư mục đã tồn tại. Trên bản clone chỉ có manifest, dùng tên mới và đối chiếu ảnh ở versions. Ảnh lớn, frame, runtime, cache, tệp tạm và MP4 không đưa vào Git. Các manifest, cấu hình, tài liệu và metrics ở baseline hoặc versions vẫn có thể đưa vào Git.

## Tổ chức

- config/benchmark.json lưu thông số, seed, bảng nhân vật và offset. config/shots.json lưu key theo thứ tự frame cục bộ, camera x/y/z, điểm ngắm x/y, góc dọc, easing tùy chọn. Điểm ngắm z=0.
- web/benchmark.js dựng một làng thử nghiệm từ primitive và texture kit. web/story.js điều khiển camera, pose, đạo cụ và hiệu ứng theo frame. web/presets.js giữ preset tham chiếu của tập cũ, không phụ thuộc thư mục tập khi chạy.
- tools/run_benchmark.mjs ghép module trong bộ nhớ qua Playwright route nội bộ. Dùng trực tiếp vendor hiện hành. Không sinh bản sao Three.js. Chỉ đọc nguồn có tên xác định. Seed điều khiển bố trí và random của trang. Thời gian hệ thống chỉ dùng ghi ngày tạo manifest.
- tools/make_sheet.py kiểm tra độ phân giải, độ sáng của 54 cặp ảnh và dàn trang. JPEG dùng chất lượng 0,96 theo render.mjs dòng 17. PNG lấy trực tiếp từ cùng canvas. Ảnh pose là canvas trong suốt 1200×2000. Các nhãn đặt ngoài hình.
- Manifest ghi mã commit gốc, SHA-256 file đầu vào, cấu hình, danh sách frame, số actor, phiên bản, lỗi và SHA-256 đầu ra. Đường dẫn trong hashes tính từ repo, outputs tính từ thư mục phiên bản. Đây là manifest preview. Phần đo tải, full render, so sánh phiên bản và đánh giá toàn video nằm sau bước duyệt.
## V2 Final Candidate

Xem [hướng dẫn chạy và chuyển dự án](docs/VISUAL_ENGINE_V2.md) cùng [báo cáo nghiệm thu](docs/FINAL_RELEASE_REPORT.md). V1 vẫn là mặc định. Không chạy writer vào các thư mục RC4 và Final đã niêm phong. Dùng bản sao riêng khi tái tạo, giữ frame tham chiếu ngoài Git.
