# Minute Twist · Visual Engine V2 · RC3

**Ứng viên đã dựng và kiểm thử độc lập. Chưa phát hành production.** Bản chính nằm trong [rc3/out](../versions/v2.9-integrated/rc3/out/). Các kết quả ở thư mục cha và rc2 là lượt trước khi sửa regression.

## Xem trước

- [Cinematic](../versions/v2.9-integrated/rc3/out/minute_twist_v2_cinematic.mp4) · [Locked](../versions/v2.9-integrated/rc3/out/minute_twist_v2_locked.mp4) · [V1 so với Locked](../versions/v2.9-integrated/rc3/out/minute_twist_v1_vs_v2.mp4)
- [10 cảnh](../versions/v2.9-integrated/rc3/out/before_after_all_shots.jpg) · [Nhân vật](../versions/v2.9-integrated/rc3/out/character_comparison.jpg) · [8 góc](../versions/v2.9-integrated/rc3/out/character_turnaround.jpg) · [Biểu cảm](../versions/v2.9-integrated/rc3/out/expression_library.jpg)
- [Ánh sáng](../versions/v2.9-integrated/rc3/out/lighting_comparison.jpg) · [Camera](../versions/v2.9-integrated/rc3/out/camera_comparison.jpg) · [Overlay khớp và vùng chữ](../versions/v2.9-integrated/rc3/out/camera_diagnostic.jpg) · [Hiệu năng](../versions/v2.9-integrated/rc3/out/performance_comparison.png)
- [Lưới hành động](../versions/v2.9-integrated/rc3/out/action_library.mp4) · [Môi trường](../versions/v2.9-integrated/rc3/out/environment_comparison.jpg) · [Tương tác](../versions/v2.9-integrated/rc3/out/interaction_comparison.jpg) · [Hiệu ứng](../versions/v2.9-integrated/rc3/out/vfx_library.jpg)
- Bản chậm 0,5× giữ 60 frame/clip ở 15 FPS cho [chạy](../versions/v2.9-integrated/rc3/out/slowmo_run_v2.mp4), [phản ứng](../versions/v2.9-integrated/rc3/out/slowmo_reaction_v2.mp4), [hộp](../versions/v2.9-integrated/rc3/out/slowmo_prop_v2.mp4), [đám đông](../versions/v2.9-integrated/rc3/out/slowmo_crowd_v2.mp4) và [camera](../versions/v2.9-integrated/rc3/out/slowmo_camera_v2.mp4).

## Phạm vi và trạng thái

|Phase|Kết quả|Mức|
|---|---|---|
|2.1|3 mức, 4 preset và hướng sáng. Normal giải tích, cel, rim, fill, bounce, mask mặt và cằm. TWIST dùng falloff trên card, GOLDEN bớt fog vàng. B giữ cân bằng tốt nhất trong mẫu.|PASS benchmark|
|2.2|3 tỷ lệ, 3 nhân vật × 10 pose mỗi kiểu. Style B có tay chân và lớp áo rõ hơn A, bớt chật khung hơn C. Tóc, mũ, đai, túi, bốt và bàn tay theo động tác.|PASS mẫu, PARTIAL độ đa dạng|
|2.3|8 góc, thân, đầu, mắt, test thoại và xoay theo camera. Dùng phép vẽ thay đổi theo hướng trên billboard. Orbit sheet là mẫu hướng tương đối, không phải video orbit 360° toàn cảnh.|PARTIAL|
|2.4|20 vector, transition, liếc, phản ứng chậm, double take, biểu cảm khô. Có chớp mắt theo seed. Chưa xác nhận bằng người xem cho mọi hold 9–15 frame.|PASS thư viện, PARTIAL đánh giá|
|2.5|Rig hai đoạn, FK, IK, clip 24 hành động, trễ mũ và chạm hộp. RC3 sửa trượt do billboard và lệch tay qua phép chiếu. Các chu kỳ phụ ở mức minh họa.|PARTIAL|
|2.6|Lớp cây, cỏ, đá, tường, mái, nước, gió, cờ, mây, particles mềm và 10 motif. Tái sử dụng vật liệu vẽ sẵn. Chưa giải va chạm thể tích hoặc tự áp VFX theo ngữ nghĩa.|PARTIAL|
|2.7|16 preset, đường cong, lấy nét, chuyển máy và overlay. RC1 có 40 cảnh báo biên và 168 giao chữ. RC3 Cinematic về 0/0 trong mẫu. Vùng cấm camera gần đúng.|PASS benchmark, PARTIAL tổng quát|
|2.8|4 LOD, 3 profile. Cache theo slot và độ phân giải, Canvas ưu tiên raster CPU khi tạo context, giảm cập nhật pose không nhìn thấy. Vượt mục tiêu tốc độ với Balanced.|PASS Balanced|
|2.9|Hai bản 600 frame và video so sánh, QA, gói review, tài liệu, fallback. Chưa kiểm định việc phát hành vào kit.|PASS demo, PARTIAL production|

## Đo lường

Node 24.13.0, Python 3.11.9, Chrome 159.0.8154.108, Playwright Core 1.66.1, Three r160, FFmpeg 9.0.2, RTX 3060 Laptop 6144 MiB, driver 621.24, ANGLE D3D11. Truy vấn DXGI và xác nhận WebGL trong từng phiên. Seed 20261221. Warm-up 30 frame ngoài kết quả. Tính vòng lặp 600 frame gồm JPEG 0,96, ghi đĩa và 54 keyframe PNG, không tính khởi động browser, warm-up, determinism hoặc FFmpeg. Một lượt mỗi bản, không có khoảng tin cậy.

|Metric|V1|V2 Locked|V2 Cinematic|
|---|---:|---:|---:|
|Thời gian s|90,023|29,417|28,061|
|FPS dựng|6,665|20,396|21,382|
|Mean ms|150,03|49,02|46,76|
|Median ms|59,03|39,58|39,29|
|P95 ms|876,56|92,85|92,86|
|P99 ms|945,79|113,37|110,21|
|Min ms|26,20|24,40|24,86|
|Max ms|1035,27 F390|158,75 F375|154,63 F419|
|Dedicated MiB|1171,05|493,56|461,08|
|Shared MiB|81,44|120,97|131,94|
|RSS nhóm MiB|959,98|1123,22|1013,88|
|GPU 3D peak %|29,58|20,64|14,04|
|CPU máy peak %|83,38|71,52|47,69|
|CPU nhóm ước lượng peak %|19,29|17,92|20,31|
|Calls/frame|203,35|210,02|218,02|
|Tam giác/frame|11726,77|17824,00|18261,73|
|Texture trung bình|46|73|55|
|Geometry trung bình|176|183|186|
|Redraw / hit|2444 / 217|2028 / 633|2056 / 605|
|Submit JS ms|2,51|17,57|15,50|
|Chờ, đọc và JPEG ms|134,28|18,76|18,49|
|Ghi JPEG ms|1,96|1,93|1,92|

Đỉnh từ 267 mẫu Locked và 255 Cinematic. GPU 3D và bộ nhớ GPU thuộc PID Chrome GPU. RSS cộng working set Chrome và Node, có thể đếm trùng. CPU máy có cả tải ngoài. Tổng thời gian encode đo riêng cho Locked 16,8 s, Cinematic 18,4 s và đối chiếu 35,0 s. Các chi phí GPU bất đồng bộ chồng lấn, không cộng với thời gian chờ. Chưa tách JPEG thuần hoặc upload GPU riêng cho RC3.

|Shot|V1 s|Locked s|Locked ms/frame|Cinematic s|Cinematic ms/frame|
|---|---:|---:|---:|---:|---:|
|01 Close|3,765|2,520|42,00|2,608|43,46|
|02 Golden|3,621|2,476|41,26|2,549|42,48|
|03 Twist|2,855|2,127|35,45|2,137|35,61|
|04 Dialogue|3,796|3,514|58,56|3,434|57,23|
|05 Run|5,471|2,630|43,83|2,605|43,41|
|06 Reaction|3,710|2,840|47,33|2,821|47,02|
|07 Crowd|53,449|4,899|81,65|4,205|70,08|
|08 Camera|3,616|2,508|41,80|2,504|41,74|
|09 Prop|4,523|3,435|57,25|2,681|44,68|
|10 Wide|5,212|2,464|41,07|2,512|41,87|

Locked giảm 67,32% tổng thời gian, nhanh gấp 3,06 lần. Riêng Crowd giảm 90,83%, vẫn 30 người và 60 frame. Locked có 562 hit trong 1.800 lượt card (31,22%), Cinematic 551 (30,61%). Lượt V1 có 0 hit. Phần đọc và JPEG Crowd giảm từ 862,61 xuống 20,21 ms Locked. Đây là thay đổi đồng thời của thiết kế, độ phân giải xa, lưu cache và đường raster, không thể quy toàn bộ cho cache. Không bật atlas hay giảm số actor. Trong vòng đo, Locked có 587 lượt card cao 2.000, 691 ở 1.000 và 1.383 ở 500. Mức 250 được thử riêng. Quality chỉ có micro benchmark. Không suy ra tốc độ Quality hoặc dựng thời gian thực 30 FPS.

## QA và quyết định phát hành

Mỗi bản có 600 JPEG khác nhau, 54 PNG. Video dọc 1080×1920, 30 FPS, 20 s. Bản đối chiếu 2160×2000 gồm hai pane nguyên kích thước và 80 px nhãn ngoài nội dung. libx264 preset slow CRF 17 yuv420p faststart. Im lặng, không nội suy. Đã kiểm tra thứ tự, freeze, đen, trùng, số frame và giải mã. Xem [QA](../versions/v2.9-integrated/rc3/video_qa.json) và [ma trận](TEST_MATRIX.md).

Cả hai bản khớp 10/10 SHA PNG và RGBA, camera, projection, transform, vật liệu, pose và animation khi lặp tăng, giảm, ngẫu nhiên. Áp giới hạn 0,001% và 1/255, không dùng ngoại lệ cũ. Locked so V1 khớp camera và projection 10/10. Công cụ so phiên bản cảnh báo thay đổi world, pose, animation và metadata ánh sáng đúng với phạm vi. V1 giữ nguyên FAIL đã chấp nhận. Xem [Locked](../versions/v2.9-integrated/rc3/locked/summary.json) và [Cinematic](../versions/v2.9-integrated/rc3/cinematic/summary.json).

Đã mở ảnh gốc, bản 360×640, thumbnail và chuỗi frame giải mã 1× và 0,5×. F030 mày trên da, F150 mắt còn rõ, F210 hướng nhìn đọc được. F270 cho thấy bước chạy và bụi. F325–332 biểu cảm đổi nhanh, mũ lệch khỏi đầu có kiểm soát. F525–539 tay có điểm đỡ hộp. F390 hàng sau vẫn nhỏ. Không phải thử nghiệm người xem trên điện thoại. Độ trượt chân đo tại khớp và sai số tâm tay không đại diện cho mọi điểm hình học.

## Mã nguồn, chạy lại và bàn giao

Nhánh feature/visual-engine-v2, HEAD 9f213fed98a61d6bc856d8c45475dc886c86f1fd. Stable v1.1.0-infrastructure vẫn ở 6097814. Không có local commit V2, không stage, push hay merge. Bộ duyệt tự động từ chối lệnh ghi Git. Tất cả thay đổi mới trong benchmarks/visual-v2. git diff --stat trống do file mới chưa theo dõi. Giữ cả media ignored, dữ liệu đo, PNG lặp và manifest. Không xóa .cache/repeat. Mã triển khai trong engine-v2, tools/v2_*, tests. Danh sách chi tiết ở progress.json.

Từ gốc dự án, chọn số RC chưa dùng cho lần chạy mới.

```powershell
& .\benchmarks\visual-v2\tools\v2_run.ps1 -Candidate rc4
```

Xem [API](V2_API.md), [migration](V2_MIGRATION.md), [hướng dẫn vận hành](V2_PRODUCTION_GUIDE.md), [rollback](V2_ROLLBACK.md), [đề xuất Skill](V2_SKILL_PROPOSAL.md), [quyết định](DECISIONS.md) và [giới hạn](KNOWN_ISSUES.md).

Đề xuất duyệt Style B và ánh sáng B trên Cinematic. Dùng Balanced để review, thử Quality trên dự án giả trước lựa chọn mặc định. Chỉ tích hợp opt-in sau khi duyệt adapter, kiểm tra bbox caption thật và chạy setup-to-finish giả lập trên bản sao kit. Chưa thay đổi production, âm thanh, TTS, PyCaps, Classic ASS, sử liệu và hai HARD GATE. Không khởi động tập 8.
