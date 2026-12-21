# Di chuyển có kiểm soát

Bản RC chạy độc lập với bộ dựng V1 đã chốt tại 6097814. Nhánh thử nghiệm dùng fixture của 9f213fe. Không thay file kit trên nhánh chính. Không chép choreography làng mẫu sang tập thật.

## Thử gói module

Từ benchmarks/visual-v2, dùng tên đích chưa tồn tại.

```powershell
& ../../.venv/Scripts/python.exe tools/v2_export.py 'Review copy 01'
node --input-type=module -e "import './versions/runtime/Review copy 01/engine-v2/core/runtime.mjs'"
```

Script chỉ ghi trong versions/runtime, lưu checksums.json. Module debug/sequence dành cho fixture, không trong gói. Gói cần adapter của host Three.js, chưa phải bộ cài production. Phải giữ kiểm tra import và đối chiếu hash trước tích hợp.

## Bản thay đổi cần duyệt

1. Trong một bản sao kit có version riêng, bổ sung engine-v2 từ gói. Cho trình phục vụ tĩnh của tools/render.mjs phục vụ .mjs với MIME JavaScript. Giữ bản main.js hiện tại làm lựa chọn mặc định.
2. Bổ sung entry V2 riêng. Tại engine/main.js dùng các điểm móc đã thử ở tools/v2_fixture.mjs để liên kết ánh sáng, card, lịch pose, độ phân giải, camera và DOF. Adapter hiện so khớp chính xác từng đoạn nguồn và dừng nếu anchor thay đổi. Trước production cần chuyển sang lời gọi hàm chính thức. Không chạy công cụ thay chuỗi lên file tập.
3. Trong story mẫu, khai báo trường actor tùy chọn và chuyển preset thành dữ liệu, tách camAt và director. Không lấy giả định đường, hộp, 60 frame/shot hay 30 người làm quy tắc chung. Đối với tập thiếu actor, dùng đường vẽ cũ.
4. Chỉ sau khi duyệt, cập nhật kit/tools/setup.sh để sao chép cây module V2, entry, mẫu cấu hình và khai báo version vào dự án mới có opt-in. Giữ nguyên toàn bộ file hậu kỳ. Kiểm tra các đường dẫn có khoảng trắng và tiếng Việt.
5. Trước phát hành chạy fixture synthetic, so V1, kiểm thử âm thanh/caption giả lập và một dự án giả không cần TTS. Cần kiểm định lại dependency, tính nhất quán từ setup đến finish và chất lượng caption thực trên frame. Chỉ đổi mặc định khi ngài duyệt. Không sửa tập cũ.

Các điểm cần duyệt gồm entry V2, adapter story, manifest asset runtime, main.js, render.mjs, setup.sh và SKILL.md. Không cần sửa các API thoại, mastering và captions.
