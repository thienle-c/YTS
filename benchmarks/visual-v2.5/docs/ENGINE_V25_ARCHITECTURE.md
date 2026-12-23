# Audit engine và kiến trúc V2.5

Mã gốc ở Stickman Skill/kit. Đã đọc SKILL.md, PHASE1_AUDIT.md, ENGINE_AUDIT, FINAL_RELEASE_REPORT, PRODUCTION_READINESS_REPORT, SOAK_TEST_REPORT, PILOT_GUIDE, VISUAL_ENGINE_V2, scene, modules, fixture, pilot và các tool hậu kỳ. Mốc kiểm tra 53aada49a1b273c78ac8d66d2de28dc79595b225. Không sửa các thư mục đã niêm phong.

| Hệ thống | V2 tại mốc gốc | Nhánh thử V2.5 |
|---|---|---|
| Tạo nhân vật | IMPLEMENTED. v2/scene/main.js Card, core/runtime.mjs, paint, các CanvasTexture có key, LOD và blob. Một mặt phẳng theo máy, giới hạn tự che khuất | IMPLEMENTED. v25/rig.mjs dùng nhóm xương và mesh theo khớp, trục Y lên trên, mặt hướng +Z, depth buffer chung |
| Animation | PARTIAL. sample, rig và sequenceAt dùng frame 30 Hz, blend góc chi 7 frame, runtime tính lại pose | PARTIAL. motion.mjs nhận giây, graph và controller, checkpoint 120 Hz, IK chain tái dùng. Chưa inertialization đầy đủ |
| Đạo cụ | IMPLEMENTED. grasp.mjs dùng worldArms và neo cục bộ trên lift-prop | PARTIAL. Dùng vị trí vật và mục tiêu tay theo shot, có bàn giao, chưa solver va chạm tổng quát |
| Ánh sáng và bóng | BROKEN về exact ở Quality F419. depth card dùng texture alpha, PCFSoft, normal/depth rồi ink và DOF | PARTIAL. Mesh opaque, shadow 1024/2048/3072, depth texture, hậu kỳ cạnh và AO lân cận. Không còn texture alpha cho hình người |
| Camera | IMPLEMENTED. camAt, dofAt, world → camera → projection, focus theo shot | PARTIAL. director.mjs và scout, target, FOV dọc, roll, spline, đổi focus, collision giới hạn |
| GPU/CPU | NOT VERIFIED về thời gian upload riêng V2. Canvas dirty dẫn tới raster và truyền texture, toDataURL gộp chờ GPU và JPEG | IMPLEMENTED phép đo wall, CPU, DXGI, công cụ query riêng. Không raster Canvas động cho actor. WebGL dùng vertex color sau gộp geometry |
| Đầu vào | MISSING timebase có phiên bản. frames30, shotLength, motion.js, bounce, finish_video.py, video_qa.py có giả định 30 | IMPLEMENTED cho đường V2.5. V1/V2 vẫn mặc định 30. Không dùng timing.py hoặc TTS cũ để suy ra FPS mới |
| Export | IMPLEMENTED. Render JPEG → Python → FFmpeg và QA | IMPLEMENTED. Tách sampler theo frame khỏi thời gian thực. PyCaps compositing sau motion blur. Giữ retry AAC |
| Sở hữu | IMPLEMENTED. runtime.dispose và closeScene của V2 | PARTIAL. pool actor, geometry, material và target dùng lại trong scene, dọn lúc đóng. Còn một program theo renderer.info |
| Blender | MISSING trong đường V2 | IMPLEMENTED GLB và procedural fallback. Dữ liệu shader, camera và pose ở Three |

## Ranh giới

Runner render25.mjs phục vụ module cục bộ qua Playwright interception. Chỉ chấp nhận RTX 3060 Laptop và r160 khi đo. Adapter lấy từ DXGI mỗi lần khởi động. Không đặt lại Windows. Giữ kit V2 và V1, tái dùng setup, solver hai đoạn, kiểm âm, caption và encode. Mã dựng độc lập nằm dưới kit/v25, benchmark gọi entry bằng render.mjs. Control.mjs mới đọc fixture V2, mọi lần ghi vào runs theo ID.

## Cách tính thời gian

Phiên bản metadata 2 lưu fps, timebase, duration_seconds, frame_count và marker trong đơn vị frame native. frames30 có thể tồn tại riêng để đối chiếu. Mỗi frame lấy t = f / fps. physics mô phỏng bước 1/120 rồi nội suy. Camera, shader, bụi, tư thế tính lại trực tiếp tại t. Chuyển tiếp mặc định 7/30 giây, đỉnh bounce theo thời gian, chữ căn từ giây. Chuyển metadata bằng convert_legacy. Trường hợp thời lượng không biểu diễn chính xác ở FPS đích sẽ bị từ chối, không tự thay thời lượng.

Dữ liệu mẫu 720 tại 30 Hz → 1440 tại 60 Hz, marker 558/630 → 1116/1260. 600 → 1200. Legacy control đánh giá hàm cũ ở frame phân số (30 × t). Đây là thử tương thích và có thể còn lượng tử hóa trong logic V2. Master mới dùng trực tiếp motion.mjs.
