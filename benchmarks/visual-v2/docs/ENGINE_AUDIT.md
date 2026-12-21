# Minute Twist · Kiểm tra engine tại 6097814

Phạm vi là mã hiện hành và ảnh tĩnh 2.0. IMPLEMENTED nghĩa là có triển khai trong mã dẫn chiếu. PARTIAL chỉ ra phần có và phần thiếu. MISSING giới hạn trong đường vẽ khảo sát. NOT VERIFIED dành cho kết luận chưa có phép đo. F là chỉ số frame từ 0 trong baseline/v1.1/stills. Không suy ra độ mượt từ ảnh tĩnh.

Quy ước đường dẫn từ gốc kho. E = Stickman Skill/kit/engine, V = Stickman Skill/kit/vendor, S = Stickman Skill/kit/example/soldier, T = Stickman Skill/kit/tools, B = benchmarks/visual-v2. M = E/main.js, R = E/roman.js, P = E/paint.js, A = E/motion.js, U = V/toon.ts. Số sau tên file là dòng.

## A · Nhân vật

| Thành phần | Mức | Mã và quan sát |
|---|---|---|
| Card và tỉ lệ | IMPLEMENTED | M 263–281, R 61–70. CanvasTexture 1200×2000, thiết kế 600×1000, cao 2,25 m, đế y=975. Bán trục đầu 118, thân 1,08 và chân 1,38 lần chiều cao đầu. U 429–432 dùng 1,1 và 1,4 cho người lớn ở biến thể khác. |
| Hướng và góc nhìn | PARTIAL | M 383–395 quay quanh Y về camera, có yaw bổ sung, roll và flip. R 61–68,184–211 điều chỉnh facing trên mặt. U 327–336,627–727 có profile riêng. F420/479 cho thấy cùng mặt trước khi đổi góc. Không nội suy liên tục góc đầu. |
| Mắt, mày, miệng | IMPLEMENTED | U 234–255,315–336, R 1–3,211. FACE và trạng thái mí riêng, cặp neutral/grin F000/030, nervous/shock F135/150. |
| Tóc, mũ và màu da | IMPLEMENTED | U 380–406, R 182–211. Mảng màu và bóng vẽ trên canvas. B/tools/run_benchmark.mjs 46–51 chỉ chọn màu quần, thắt lưng và bỏ chi tiết mũ mang dấu hiệu thời kỳ cho cast thử. |
| Tay và chân | PARTIAL | R 78–115. Hai chân nâng theo sin, tay theo danh sách pose. U 616–652 có giải khớp gối trên hình nghiêng và U 695–704 hỗ trợ tay đẩy. F495/525 dùng reach, hộp là mesh độc lập, không có ràng buộc nắm hộp trong đường này. |
| Nghiêng thân và đầu | IMPLEMENTED | R 90,183–185 xoay theo hông rồi cộng headTilt tại cằm. F000/059. |
| Cache | IMPLEMENTED | M 276–284,383–388. Mỗi vị trí danh sách giữ một card và key gần nhất. Trùng key thì bỏ vẽ, khác key thì xóa canvas và cập nhật texture. A 48–49 có q. Card từng dùng vẫn ở pool. |

## B · Ánh sáng

| Thành phần | Mức | Mã và quan sát |
|---|---|---|
| DAY và GOLDEN | IMPLEMENTED | S/story.js 26–39 có hai preset. B/web/presets.js 1–4 lấy bảng màu các tập mới. B/web/story.js 9–13 đặt azimuth GOLDEN −34° cho nguồn chếch sau, F060. Tint vàng lấy từ S/story.js 140–141. |
| TWIST và MONO | PARTIAL | sergeant-stubby/web/story.js 5–8 dùng night với chân trời tím và nhánh night có sat=0. B/web/story.js 7–12 tái dùng cách đó. Không phải hai preset chung của mẫu. Xem lighting_comparison.jpg, cùng F030. |
| Spotlight vật lý và rim trên card | MISSING | M 83–88,269–273,338–352,391. Chỉ HemisphereLight và DirectionalLight. TWIST F150 không có nón đèn. Không có shader rim cho card. |
| Nguồn sáng và sương | IMPLEMENTED | M 71–88,338–352,434. Hướng từ az/el, HemisphereLight cho trời và đất, Fog tuyến tính theo preset. F599 cho thấy lớp xa tiệp màu chân trời. |
| Bóng | IMPLEMENTED | M 10,85–87,272–275,351,392–394. PCFSoft 2048², shadow camera theo điểm nhìn, alpha depth 0,5, blob nằm ngang gần chân ở mặt đất. F240 và F332. |
| Tương tác nhân vật | PARTIAL | M 271,391, R 189–201. MeshBasicMaterial dùng tint, fog và bóng vẽ sẵn. Hướng nắng không chiếu lại từng mặt da. Đối chiếu bốn cột lighting_comparison.jpg. |

## C · Render

| Thành phần | Mức | Mã và quan sát |
|---|---|---|
| Render targets và MSAA | IMPLEMENTED | M 6–15,286–291,439–452. Pixel ratio 1, antialias của canvas tắt, color HalfFloat yêu cầu 4 samples. ND và ink HalfFloat riêng. Không khẳng định số samples driver thực cấp. |
| Normal và depth | IMPLEMENTED | M 41–55,403–415,441–445. Thay vật liệu để ghi normal và khoảng cách. Card mask cắt alpha 0,5, loại sky và blob, tắt bóng và fog tạm thời. |
| Ink | IMPLEMENTED | M 294–313,448. Lấy cạnh phía gần theo độ sâu và nếp theo normal, bỏ lân cận card, giảm theo khoảng cách. Bán kính đặt 2,5 px. Viền tóc F030 do Pen vẽ. |
| Grade và vignette | IMPLEMENTED | M 314–319,343,448. Saturation, gain, lift, vignette, flash mặc định 0. Camera B/web/story.js 15–23 không tạo flash. |
| DOF | IMPLEMENTED | M 320–334,450–452. 48 mẫu có trọng số CoC, nhánh bỏ qua khi đủ nét, chuyển màu đầu ra. F420/450 dùng rack từ hàng rào sang Hero. |
| Lọc và alpha | IMPLEMENTED | P 4–8, M 19–21,270–274,288. Texture sRGB, anisotropy 4, gradient hai bậc và ND dùng nearest. Card DoubleSide transparent với alphaTest 0,02 ở pass màu. |
| Bề mặt | IMPLEMENTED | P 13–32,52–64,75–105 và M 22–32,64–69. Canvas vẽ gỗ, đá, cỏ, đất, mái và UV theo kích thước. F540. |

## D · Chuyển động

| Thành phần | Mức | Mã và quan sát |
|---|---|---|
| Easing và anticipation | IMPLEMENTED | A 7–14 có smooth, easeIn/Out, back, anticip, spring. B/web/story.js 70–76 dùng nén từ 322 tới 325, bật ở 327. |
| Follow-through và secondary | PARTIAL | A 13, M 423–433, R 224–238. Có spring, bụi, card mũ rời riêng của mẫu. Mũ trơn của Guard vẽ cùng đầu, chưa có độ trễ độc lập. F325/332. |
| Stagger và squash | IMPLEMENTED | sergeant-stubby/web/story.js 48–51 dùng scale nghịch đảo. B/web/story.js 36–47,70–90 neo chân, sy=0,92 rồi 1,06 và các thành viên đám đông lệch 2 frame. |
| Idle và blink | IMPLEMENTED | A 38–45, U 250–253. Hàm theo frame và seed. F015 có chớp mắt. |
| Walk và run | PARTIAL | A 46–47, U 638–652,704. F240/255/270 chạy bằng march nghiêng tăng tốc, có vung tay và đổi chân. Không có chu kỳ bay riêng cho chạy. Trượt chân liên tục chưa đo. |
| Camera và rung | IMPLEMENTED | A 15–37, B/web/story.js 15–29. Spline theo path, creep, kick giảm dần 7 frame tại 325. F420/450/479 cho thấy thị sai. |

## E · Hiệu năng

| Đại lượng | Mức | Bằng chứng và giới hạn |
|---|---|---|
| Draw calls và triangles | NOT VERIFIED | M 439–452 có nhiều pass. Chưa tổng hợp renderer.info qua các pass. |
| Texture, geometry và redraw | NOT VERIFIED | M 267–284. Manifest counts của F360–419 ghi 30 actor tại mỗi mốc, không đếm texture hoặc lần redraw. |
| VRAM, RAM, GPU time và nút thắt CPU/GPU | NOT VERIFIED | baseline/v1.1/manifest.json trường env chỉ định adapter WebGL. Chưa chạy đo tải, không quy đổi texture thành byte. |
| JPEG và ghi đĩa | PARTIAL | T/render.mjs 17,102–105 dùng toDataURL chất lượng 0,96 và writeFileSync. B/tools/run_benchmark.mjs 123–137 còn xuất PNG. Không dùng thời gian preview làm số liệu production. |

## Đối chiếu các tập, chỉ đọc

- sergeant-stubby/web/main.js 201–208,224,265,299,351 giữ card, MSAA, DOF và ink. web/story.js 48–51,83,135,179 tự vẽ chó, lính và profile, có nén tại chân.
- pig-war/web/main.js 230–237,253,294,328,380 giữ cùng đường vẽ. web/story.js 5–15 chỉnh fog và DOF theo cảnh, 46,114,216 vẽ người và lợn riêng.
- liechtenstein-81/web/main.js 111–112 có texture biển với anisotropy 8, alphaTest 0,4. Card thường tại 252–259 vẫn là 4, MSAA tại 275 và DOF tại 316. web/story.js 9–14 đổi az/el theo thời gian và tách bối cảnh.
- Đối chiếu git diff --no-index từng bản web/motion.js, paint.js, roman.js với E cho cả ba tập không có khác biệt. Các biến thể nhân vật của tập nằm trong story.js. Không nạp tập cũ lúc chạy benchmark.
- T/setup.sh 10–17,20–33 chép engine, công cụ và ghép toon.ts với roman.js. B/tools/run_benchmark.mjs 29–62 dựng module trong bộ nhớ, dùng trực tiếp Three r160 từ V/three.module.js dòng 6, thay cảnh cầu và biến trạng thái của mẫu, giữ các pass và shader. Không chạy setup vào thư mục tập.
