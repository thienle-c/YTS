# Nguồn, giấy phép và phụ thuộc

[doorlessai/explainer-video · 54a75ec737d3f184998b5efeff1e823d6253c048](https://github.com/doorlessai/explainer-video/tree/54a75ec737d3f184998b5efeff1e823d6253c048) · MIT · Copyright (c) 2026 Crazy Mei (@CrazyKaomei / github.com/kaomei). Bản nghiên cứu riêng tại explainer/research/upstream, detached HEAD. [42 tệp đọc tĩnh](../research-audit.json). Không cài skill hay chạy script upstream.

| Quyết định | Nguồn → kit/v25/explainer | SHA-256 của byte gốc |
|---|---|---|
| REUSED | LICENSE → [LICENSE](../../../../Stickman%20Skill/kit/v25/explainer/LICENSE) nguyên văn | 9bfd90cd031a80c5f09dc32ca79f8a8c94061fcbc88900d48763f2de8f020ca2 |
| REUSED | core/runtime/motion.js → vendor.mjs, chỉ đổi đuôi, không dependency | fd9baf989219e7a6bf93b5b657b2fe20cd999d1cc05d35fa04e58b332b8a014d |

[Manifest máy đọc được](../../../../Stickman%20Skill/kit/v25/explainer/upstream.json). Khi phân phối lại giữ LICENSE cùng module. Không nhập template, logo, ảnh minh họa, texture, dữ liệu địa hình, giọng, nhạc hoặc font upstream. Phông Arial và Georgia do Windows cung cấp, không đóng gói file font. Quyền phân phối lại font và tài sản bên ngoài **NOT VERIFIED**, loại khỏi gói. Màu, nét, họa tiết và sơ đồ vẽ bằng code. Máy dùng GLB riêng từ Blender của r01, WAV tổng hợp và cue nội bộ giữ nguyên.

## Audit runtime

- README, styles/INDEX và package v4.0.0 mô tả nhiều kiểu và workflow. REJECTED nhập cả thư viện do thừa phụ thuộc và chưa làm rõ quyền từng asset.
- stage.js, player.js và render-video.mjs dùng điều khiển theo thời gian. ADAPTED giao diện seek. REJECTED đồng hồ phát rAF, HUD, WebP trung gian và pipeline TTS. browser.mjs có --no-sandbox, không dùng. Chrome hệ thống giữ sandbox, ANGLE D3D11, Playwright Core nội bộ.
- readcheck.mjs dùng diện tích giao nhỏ hơn theo cặp và ngưỡng 0,32. REIMPLEMENTED kiểm tra vùng chữ do renderer cung cấp. core/tests/run-all-tests.mjs và thumbnail.test.mjs đọc tĩnh, **NOT VERIFIED** khi chạy upstream. Các test CLI, MCP, thumbnail và dịch vụ ngoài không thuộc runtime này.
- Upstream khai báo three ^0.170.0, playwright-core ^1.50.0. Kit giữ Three r160 và GLTFLoader cùng revision. Shader toon dùng colorspace_fragment, màu ánh sáng ở không gian tuyến tính trước khi xuất. Render target với depth texture cho post, PCFSoftShadowMap và material opacity thuộc r160. Canvas 2D nhận ảnh sau post. Không thêm texture màu, chunk r170 hay object khác revision. WebGL2 trên RTX đã chạy, không có lỗi shader trong mẫu. **NOT VERIFIED** tương thích template r170 nguyên bản.
- Benchmark dùng Node, Chrome, three, playwright-core, Python 3.11, NumPy, Pillow, imageio-ffmpeg, ffprobe-installer, PyCaps và toolchain có sẵn như [hướng dẫn gốc](../../docs/PRODUCTION_GUIDE_V25.md). Không thêm dependency global.
