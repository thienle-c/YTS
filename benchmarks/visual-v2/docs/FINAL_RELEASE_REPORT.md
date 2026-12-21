# Minute Twist V2 · Final Release Candidate

## 1. PARTIAL WITH KNOWN LIMITATIONS

Đã hoàn thành 3 bản 600 frame và smoke test đủ hậu kỳ. Chưa đề xuất phát hành. Visual và exact determinism chưa đạt ngưỡng cũ trong cảnh crowd. Đây là đánh giá kỹ thuật và tự xem mẫu, chưa có phê duyệt mỹ thuật cuối cùng.

## 2. Thay đổi từ RC4

- Giữ tỷ lệ B, light B, Three r160, 1080×1920 và 30 FPS. Chỉnh độ hiện tai khi quay, chuyển lớp mũi, thu cổ áo ở profile, lag tóc, túi, đai và phản ứng sau impact. Thêm bài thử giày trên raster và ảnh thực.
- Thêm hai tay 3D dùng IK vào nhân vật card. Đổi staging Shot 09, đưa Villager ra sau hộp và chỉnh bệ 0,60 m, nâng 0,26 m vì bản thử trước che mắt. Hai cánh tay có giới hạn từng đốt 0,262 m. Giữ 60 frame của shot. Thử thả và gắn lại trong clip riêng.
- Tách lựa chọn camera khỏi profile. Chặn cấu hình sai, thiếu asset và khởi tạo sai engine. Thử khởi tạo pool trước frame yêu cầu. Lỗi giữa phiên còn tồn tại.

## 3–7. Video và ảnh nghiệm thu

|Nội dung|Mở file|
|---|---|
|Bản chính|[Balanced + Cinematic](../versions/v2.9-integrated/final/out/minute_twist_v2_final.mp4) · [Quality + Cinematic](../versions/v2.9-integrated/final/out/minute_twist_quality_final.mp4) · [Balanced + Locked](../versions/v2.9-integrated/final/out/minute_twist_locked_final.mp4)|
|RC4 so với Final|[Cùng Cinematic](../versions/v2.9-integrated/final/out/minute_twist_rc4_vs_final.mp4), có đổi staging và diễn xuất|
|V1 so với Final|[Cùng Locked](../versions/v2.9-integrated/final/out/minute_twist_v1_vs_final.mp4), ma trận camera trùng ở 10 mốc chuẩn|
|Profile|[Balanced và Quality cùng Cinematic](../versions/v2.9-integrated/final/out/minute_twist_balanced_vs_quality_final.mp4)|
|Chuyển động|[Turnaround hai chiều](../versions/v2.9-integrated/final/out/character_turnaround_final.mp4) · [24 action](../versions/v2.9-integrated/final/out/action_library_final.mp4) · [Slow 0,5×](../versions/v2.9-integrated/final/out/minute_twist_final_slowmotion.mp4) · [Chân](../versions/v2.9-integrated/final/out/foot_contact_debug.mp4)|
|Shot 09|[Thường](../versions/v2.9-integrated/final/out/prop_interaction_final.mp4) · [0,25×](../versions/v2.9-integrated/final/out/prop_interaction_slow.mp4) · [Khớp](../versions/v2.9-integrated/final/out/prop_interaction_debug_final.mp4) · [Đặt xuống, thả, bám lại](../versions/v2.9-integrated/final/out/carry_release.mp4)|
|Pipeline|[PyCaps và audio tổng hợp 20 s](../versions/v2.9-integrated/final/out/production_smoke_final.mp4) · [QA Classic](../versions/v2.9-integrated/final/classic.json)|
|Ảnh|[10 shot](../versions/v2.9-integrated/final/out/contact_sheet_final.webp) · [8 hướng](../versions/v2.9-integrated/final/out/eight.jpg) · [Mỗi 15°](../versions/v2.9-integrated/final/out/character_turnaround_final.webp) · [Nhân vật](../versions/v2.9-integrated/final/out/character_comparison_final.webp) · [Ánh sáng](../versions/v2.9-integrated/final/out/lighting_comparison_final.webp) · [Hướng sáng](../versions/v2.9-integrated/final/out/directions_final.webp)|
|Biểu cảm|[Hero](../versions/v2.9-integrated/final/out/expressions0.jpg) · [Guard](../versions/v2.9-integrated/final/out/expressions1.jpg) · [Villager](../versions/v2.9-integrated/final/out/expressions2.jpg) · [Motion](../versions/v2.9-integrated/final/out/motion_sheet_final.webp)|
|Tiếp xúc|[60 frame](../versions/v2.9-integrated/final/out/prop_frames.jpg) · [Cận cảnh](../versions/v2.9-integrated/final/out/contact_detail.png) · [Guide](../versions/v2.9-integrated/final/out/camera_diagnostic_final.webp) · [Chữ thật](../versions/v2.9-integrated/final/out/captions.png) · [Grip và đế giày](../versions/v2.9-integrated/final/contact.json)|

Đã giải mã đủ [15 MP4](../versions/v2.9-integrated/final/probe.json). Tám video chính và so sánh có [kiểm tra PTS và từng pane](../versions/v2.9-integrated/final/video_qa.json), 0 checksum trùng, 0 đoạn đen hoặc freeze, không có pane gần frame lân cận hơn frame đích. Các bản đôi 2160×2000 gồm dải tiêu đề. Chỉ bản smoke có audio. Tôi xem chuỗi ảnh giải mã từ bản thường và chậm, không phát trực tiếp theo thời gian thực. [Mẫu 360×640 phần đầu](../versions/v2.9-integrated/final/out/mobile0.png) và [phần sau](../versions/v2.9-integrated/final/out/mobile1.png) phủ F000, 030, 090, 150, 210, 240, 255, 270, 285, 299, 322, 325, 327, 332, 360, 390, 419, 450, 570, 599. Kiểm tra thêm [tóc](../versions/v2.9-integrated/final/out/hair.png), [crop 1:1](../versions/v2.9-integrated/final/out/detail.png) và chuỗi 480–539.

## 8. Hiệu năng

RTX 3060 Laptop GPU, ANGLE D3D11, LUID truy vấn lại từng lần, driver 621.24, Chrome 159.0.8154.108, Playwright Core 1.66.1. Warm-up 30 frame ngoài thời gian render. Cùng 10 shot, 600 ảnh JPEG 0,96, không tính encode MP4. Dùng trung vị của ba phiên riêng cho từng chỉ số. [Dữ liệu gốc tóm tắt](../versions/v2.9-integrated/final/trials.json) · [Biểu đồ theo shot](../versions/v2.9-integrated/final/out/performance_comparison.png). Biểu đồ gồm cả camera khác nhau, không dùng để chấm ngân sách.

|Balanced + Cinematic|Ba lượt (s)|Trung vị s|FPS|Mean ms|P50|P95|P99|Shot 07 ms/frame|
|---|---|---:|---:|---:|---:|---:|---:|---:|
|RC3|28,756 / 28,420 / 28,954|28,756|20,87|47,92|40,02|93,17|114,54|72,56|
|RC4|28,772 / 28,916 / 28,783|28,783|20,85|47,97|40,22|94,07|115,91|73,62|
|Final|28,290 / 29,142 / 29,059|29,059|20,65|48,42|40,41|93,43|114,92|73,04|

Final tăng 1,05% so với RC3, 0,96% so với RC4. Đạt ngân sách 15%. Số liệu dưới đây thuộc lượt dựng file đầu ra, không phải trung vị. Quality và Locked có thời gian chạy chồng bài chẩn đoán khác nên chỉ tham khảo.

|Cấu hình|s|FPS|P95 / P99 ms|RSS / dedicated / shared MiB đỉnh|Draw calls / textures|Ghi đĩa ms|
|---|---:|---:|---|---|---|---:|
|[Balanced Cinematic](../versions/v2.9-integrated/final/cinematic/summary.json)|28,29|21,21|92,65 / 112,51|1077 / 438 / 120|221 / 55|1,91|
|[Quality Cinematic](../versions/v2.9-integrated/final/quality/summary.json)|38,49|15,59|141,70 / 168,03|1246 / 523 / 169|221 / 76|2,05|
|[Balanced Locked](../versions/v2.9-integrated/final/locked/summary.json)|33,67|17,82|100,16 / 141,16|1175 / 497 / 122|213 / 73|2,01|

[Profiler riêng, 16 mẫu](../versions/v2.9-integrated/final/profile.json) trung bình scene 0,20 ms, chuẩn bị actor và rig 0,40 ms, callback vẽ Canvas 1,32 ms, thời gian gọi API upload CPU 24,13 ms, GPU timer query 5,95 ms, readPixels 7,39 ms, toDataURL JPEG sau readback 23,33 ms. Không cộng các số đo vì GPU bất đồng bộ và toDataURL có thể đọc lại. Chi phí truyền texture thuần và encode JPEG thuần chưa tách được. Giữ cache theo card/LOD, chỉ vẽ khi key thay đổi, dùng lại hình học và vật liệu tay. Balanced Cinematic có 603 cache hit, Quality 71. Shot 07 đủ 30 vai, Quality 132,84 ms/frame ở lượt này. Không giảm độ phân giải để đạt ngân sách.

## 9. Determinism

|Profile|Scene state|Visual|Exact PNG và RGBA|Lỗi|
|---|---:|---:|---:|---|
|[Balanced Locked](../versions/v2.9-integrated/final/locked/determinism.json)|36/36|36/36|36/36|Không|
|[Balanced Cinematic](../versions/v2.9-integrated/final/cinematic/determinism.json)|36/36|35/36|35/36|F360|
|[Quality Cinematic](../versions/v2.9-integrated/final/quality/determinism.json)|36/36|34/36|34/36|F360 và F419|
|Tổng|108/108|105/108|105/108|FAIL visual và exact|

Giữ nguyên seed, 36 frame, thứ tự tăng, giảm, xáo có seed và browser mới. [Stress 9 phiên](../versions/v2.9-integrated/final/stress.json) mở trực tiếp F360, 390 hoặc 000 trên từng cấu hình. Không cộng stress vào mẫu chuẩn. Tỷ lệ cũ 102/108 exact và 103/108 visual được xác minh từ JSON RC4. Quality RC4 dùng Locked nên không gán cải thiện toàn bộ cho thay đổi engine.

|Bản đồ ×48|Số pixel|Max kênh|Mean RGBA|Hộp (x,y)|
|---|---:|---:|---:|---|
|[Cinematic F360](../versions/v2.9-integrated/final/cinematic/out/diff-360-0-3.png)|47|5|0,00002496|(853,1196)–(864,1202)|
|[Quality F360](../versions/v2.9-integrated/final/quality/out/diff-360-0-3.png)|50|3|0,00001350|(101,926)–(111,932)|
|[Quality F419](../versions/v2.9-integrated/final/quality/out/diff-419-0-3.png)|14|4|0,00000699|(585,922)–(591,924)|

[RC4 lạnh/nóng](../versions/v2.9-integrated/final/diagnose.json) · [Khởi tạo pool](../versions/v2.9-integrated/final/primed.json) · [Thứ tự crowd](../versions/v2.9-integrated/final/order.json) · [Upload sớm](../versions/v2.9-integrated/final/upload.json) · [Ba pose mỗi shot](../versions/v2.9-integrated/final/pool.json). Trong 30 ảnh chẩn đoán, SHA raw WebGL sau đảo hàng bằng RGBA giải mã từ PNG. PNG không tạo sai khác ở các mẫu này. Thử ưu tiên Canvas CPU riêng không khắc phục F000 RC4. Khởi tạo pool theo shot xử lý F000 trong bộ chuẩn. Khi thay lịch sử crowd, F360 Cinematic khác từ shadow map, sau đó màu và ink, cuối cùng DOF. Hash Canvas, key, thứ tự đối tượng đã đo, settings mip/filter/alpha/color space và normal-depth không đổi. Fonts đã sẵn sàng. Gọi initTexture sớm và tăng số pose khởi tạo không loại bỏ sai khác. Giữ MSAA 4 mẫu, bóng, shader và độ phân giải. Chưa chứng minh được primitive, shader, depth tie hay driver cụ thể gây khác biệt. Chưa cô lập riêng F419. Nên đo alpha mip và độ sâu từng caster ở vùng khác trước khi quyết định sửa. Không thay thế ảnh hoặc nới ngưỡng.

## 10. QA theo tiêu chí

|#|Tiêu chí|Trạng thái|Bằng chứng và giới hạn|
|---|---|---|---|
|01|Engine startup|PASS|Khởi tạo Chrome và WebGL|
|02|V1 compatibility|PASS|Legacy không cấu hình và V1 chỉ định|
|03|V2 opt-in|PASS|Ba tổ hợp, chặn bốn config sai và module thiếu|
|04|Clean project setup|PASS|Bản sao chỉ có nguồn cần thiết và Playwright Core khai báo|
|05|Character proportions|PASS|B, giữ ba vai và màu nhận diện|
|06|Eight-direction rig|PASS|Sheet 8 hướng, thêm bước 15°|
|07|Continuous turnaround|PARTIAL|360 frame hai chiều, xem mẫu giải mã, chưa loại trừ mọi popping|
|08|Expression library|PASS|20 biểu cảm × ba vai, các sheet 0/45/90°|
|09|Action library|PARTIAL|24 × 90 mẫu seek được, hoạt ảnh cách điệu, chưa xác minh chất lượng mọi chuyển pha|
|10|Foot contact|PASS|Chi tiết phép đo bên dưới|
|11|Two-hand prop interaction|PASS|Hai tay, 39 frame khóa, giới hạn xương và bài thử thả|
|12|Occlusion|PARTIAL|Xem chuỗi hộp, chưa có collision tổng quát|
|13|Secondary motion|PARTIAL|Lag có giới hạn, chưa đánh giá hết trang phục và va chạm|
|14|Lighting|PASS|B, bốn preset trên V2 và bốn hướng sáng|
|15|Shadows|PARTIAL|Bóng theo vật, còn sai khác shadow map|
|16|Camera framing|PASS|Hai bản Cinematic đều 0 clip và 0 overlap theo hộp bao, tự xem mẫu|
|17|Caption compatibility|PASS|Hai engine, timing và các ca lỗi|
|18|Crowd 30 actors|PASS|Đủ 60 frame mỗi bản|
|19|GPU verification|PASS|RTX và D3D11 do WebGL xác nhận|
|20|Performance budget|PASS|+1,05% so với RC3|
|21|Memory stability|PARTIAL|[4 vòng 165 geometry, 81 texture](../versions/v2.9-integrated/final/browser.json), chưa soak dài|
|22|Scene-state determinism|PASS|108/108|
|23|Visual determinism|FAIL|105/108|
|24|Exact pixel determinism|FAIL|105/108|
|25|Full benchmark render|PASS|3 bản đủ 600 frame khác nhau|
|26|Video decoding|PASS|15 MP4, FFprobe và giải mã|
|27|Production smoke|PASS|Balanced 600 frame, Quality 60 frame|
|28|Audio QA|PASS|AAC hai bản đủ 20 s −13,96 LUFS, −8,87 dBTP|
|29|Regression Phase 1.1|PASS|[Kiểm thử](../versions/v2.9-integrated/final/integration.json), sheet 22 s, chặn lỗi, retry AAC|
|30|Git integrity|PASS|Mốc RC4, tag hạ tầng, rà soát diff và file sinh|
|31|Documentation|PASS|SKILL.md, README, hướng dẫn và báo cáo này|
|32|Clean installation reproducibility|PARTIAL|Sao chép dependency tối thiểu trên máy hiện tại, chưa chạy trên máy trắng|

Đế giày đo trên đường chỉ màu da liền mạch giữa hai viền tối, đo tâm trong ảnh JPEG thực, chiếu lại bằng cùng ma trận camera để bỏ chuyển động nền. Mẫu số là 71 đơn vị ngang của boot nhân hệ số chiếu. Đã phát hiện đường chỉ ở 41/41 mẫu chân tiếp đất trong Shot 05 mỗi cấu hình. Sai lệch lớn nhất giữa hai frame liên tiếp trong stance 0,747% Cinematic và 0,672% Locked. [Bài raster 2× riêng](../versions/v2.9-integrated/final/foot.json) tính theo quãng đường thế giới có bù tọa độ actor cho walk/run/sprint/land, tối đa lần lượt 0,391/0,443/0,274/0,352%. Các số này không đo mọi điểm biên khi giày xoay.

Shot 09 đo mặt trong lòng bàn tay từ đầu cuối chuỗi IK so với mặt bên hình học hộp theo ma trận vật, F501–539. Sai số ≤2,28 × 10⁻¹³ px và ≤6,94 × 10⁻¹⁷ m. Có kiểm tra bổ sung vùng màu thực, xem chuỗi, tầm với và chuyển động sau nhả. Không suy ra tiếp xúc hoàn hảo từ phép chiếu. Các vật liệu tay mẫu gắn với Villager. Hệ thống không mô phỏng lực hoặc kiểm tra va chạm với mọi mesh.

## 11. Vấn đề tồn tại

Xem các mục FAIL và PARTIAL. Locked giữ camera RC4/V1, báo 284 frame có nguy cơ cắt và 171 frame chạm vùng chữ theo hộp bao. Đây không phải số frame xác minh được chữ che mặt. PyCaps thật che một phần chân và bệ, mẫu đã xem không che mắt hay hai điểm cầm. Chưa thử giao diện Shorts trên thiết bị thật. Không gọi dịch vụ trả phí, không thay đổi hệ thống và tập cũ.

## 12–13. File và Git

Mốc đầu phiên sạch trên feature/visual-engine-v2 tại 4b04a5f9a264cf2ff46c3bbb8c9a904562f458e2, đã có RC4 trong lịch sử. Không tạo lại checkpoint. Tag hạ tầng 6097814157fa7cc7c0574bdada78471140e82037. Không push, merge, tag hoặc đổi engine mặc định. [Manifest](../versions/v2.9-integrated/final/manifest.json) và [SHA-256](../versions/v2.9-integrated/final/manifest.sha256) áp dụng cho artifact cục bộ, các video không nằm trong Git.

- Stickman Skill/SKILL.md, kit/tools/{setup.sh,render.mjs}, kit/v2/scene/{main,story,benchmark}.js.
- kit/v2/engine-v2/{character/draw,character/portrait,core/runtime,motion/acting,motion/cycles,rig/solver,rig/grasp}.mjs.
- benchmarks/visual-v2/README.md, docs/{VISUAL_ENGINE_V2,FINAL_RELEASE_REPORT}.md, tests/final*.mjs, tools/final_*, versions/v2.9-integrated/final/. Tệp raw, cache và media ở ngoài phần nguồn.

## 14–15. Cách dùng và đề xuất

[Hướng dẫn vận hành, nhân vật, animation, chuyển đổi và kiểm thử](VISUAL_ENGINE_V2.md). Tạo dự án thử mới bằng Git Bash với `bash "Stickman Skill/kit/tools/setup.sh" demo-v2 v2 balanced cinematic`. Giữ V1 mặc định, không triển khai sản xuất thật. Cần xử lý lỗi determinism hoặc quyết định chấp nhận có chủ đích từ chủ dự án, cùng duyệt mỹ thuật và quyền phát hành riêng. Giữ HARD GATE 2.
