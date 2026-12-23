# Thư viện cảnh tùy chọn

[Xem 12 cảnh, mỗi cảnh tua nhanh còn 1 giây](../runs/e01/final/library.mp4) · [Sheet](../runs/e01/final/scenes.jpg) · [Dữ liệu mẫu](../../../../Stickman%20Skill/kit/v25/explainer/scenes.mjs)

Mã ex-N chọn dòng N. Render riêng dùng thời lượng gốc trong cột giây. Mỗi cấu hình nhận nội dung data, seed 1307 mặc định, durationSeconds, camera.zoom hoặc fov, palette và safeZone. Dùng config(type,data,{seed,durationSeconds,camera,colors,safeZone}) rồi truyền spec cho create trong stage.mjs cùng mode khớp loại. CLI dùng library mặc định. Mỗi lần sample tạo lại RNG theo seed. sceneWindow điều khiển vào và ra của nhãn, thêm chuyển màn cho vector. close giải phóng tài nguyên, không cần giữ state ở frame trước.

| N | Loại | Giây | Dữ liệu và chuyển động |
|---|---|---:|---|
|0|MECHANICAL_CUTAWAY|8|steps, teeth, macro bám phong bì, băng tải, cửa gạt, tay biên và dập dấu|
|1|EXPLODED_VIEW|6|Tách cụm theo chiều sâu rồi lắp, biên độ lớn hơn cảnh 0|
|2|MAP_FLYOVER|6|route và endpoints, camera pan/zoom, marker bung lần lượt|
|3|BATTLE_MAP|6|Hai bên hội tụ, mũi tên chỉ hướng, bài tập giả lập|
|4|TERRITORY_TIMELAPSE|6|Hai vùng màu đổi diện tích trong mặt nạ, địa giới giả lập|
|5|HISTORICAL_DOCUMENT|6|Bản ghi cách điệu, dòng hiện nối tiếp và con dấu|
|6|DATA_COUNTER|6|prefix và value, số nguyên theo easing|
|7|TIMELINE|6|Hai mốc items xuất hiện theo thứ tự|
|8|OBJECT_CALLOUT|6|Tách bánh chủ động, nhãn và đường dẫn tới bộ phận|
|9|PRICE_REVEAL|6|Cước hai số thập phân tăng đến giá đầu kỳ, footer ghi ngày|
|10|BLUEPRINT_EXPLANATION|6|Hai bánh răng, thanh truyền, khuôn dập trên lưới|
|11|DIAGRAM_TRANSITION|6|Mặt nạ quét ngang từ bản vẽ sang hình thư|

## Quyết định kỹ thuật

**ADAPTED** ý tưởng trình bày từ styles/INDEX. **REIMPLEMENTED** hình học, chuyển động, nhãn và màu. Không port nguyên scene, nhận diện hay nội dung kênh.

| Mẫu nghiên cứu | Kỹ thuật giữ hoặc loại |
|---|---|
|branch-hardware-3d|Tách cụm, tái dùng hình và vật liệu cho máy|
|aviation-design-chronicle|Tạo hình khối theo chương, tương phản vật liệu. Không dùng thân máy bay|
|macro-cycle-clock|Định vị răng theo góc, quay ngược và camera macro|
|battle-map-tactics|Đường tiến và marker trên nền nét khắc|
|spotlight-map-flyover|Camera dẫn mắt theo tuyến, thay độ cao thực bằng minh họa|
|empire-territory-timelapse|Chiếu tọa độ chung, cắt vùng theo biên thay cho atlas|
|rise-fall-map-essay|Thay đổi diện tích và nhấn mốc|
|vox-halftone|Chấm và nét tự sinh. REJECTED dữ liệu nhúng và ảnh EOX|
|kento-bento-blueprint|Lưới, đường dẫn, mặt nạ hé lộ sơ đồ|
|geopolitics-chokepoint|Phân lớp đất nước và tuyến di chuyển, bỏ texture ngoài|

Mốc 03/04/1860 và cước 5 USD mỗi nửa ounce theo [Smithsonian](https://postalmuseum.si.edu/exhibition/about-philately-covers-and-letters-land-and-sea-land-mail/pony-express-mail). Đoạn St. Joseph – Sacramento theo [NPS](https://www.nps.gov/articles/000/commemoration-of-the-pony-express.htm). Bản đồ là sơ đồ, không dùng để xác định tọa độ lịch sử. Các số giữa chuyển động đếm không phải bảng giá theo thời gian.

## API

timeline.mjs dùng lại ease dưới tên smoothstep và lerp của V2.5, tránh hai API cạnh tranh. REUSED spring và springStagger cho gật đầu phản ứng, thư và marker, stagger cho các nhãn, smootherstep cho camera và cửa, remap cùng Easing cho số, sceneWindow cho cut, noise2D và createRng cho nét và drift, lerpColor cho màu bản vẽ. driven tính góc theo tỉ số số răng với lệch nửa bước. GLB hiện chỉ hỗ trợ bộ 16 răng, tỷ lệ khác thử ở mức hàm. Các góc và vị trí được tính từ thời gian tuyệt đối. Chưa mô phỏng ăn khớp vật lý dưới tải.
