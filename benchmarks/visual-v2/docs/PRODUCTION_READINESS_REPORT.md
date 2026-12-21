# Minute Twist · Đánh giá khả năng sản xuất V2

Ngày 22/12/2026 · feature/visual-engine-v2 · kiểm thử kỹ thuật trên Windows 11 với RTX 3060 Laptop GPU, ANGLE Direct3D11, Chrome 159.0.8154.108, Three r160. Character B, Lighting B, Balanced Cinematic, 1080×1920, 30 fps.

| Quyết định | Kết luận |
|---|---|
| READY FOR CONTROLLED PILOT | **Có điều kiện**. Đã dựng được sandbox. Chờ chủ dự án duyệt và chọn chủ đề trước khi làm tập thật. |
| READY FOR PRODUCTION DEFAULT | **Không**. V1 vẫn mặc định và fallback. Chưa kiểm chứng dây chuyền nhiều tập thật hay trên máy khác. |
| READY FOR STABLE RELEASE | **Không**. Visual và exact determinism còn FAIL. |

## 1–2. Sửa lỗi và giới hạn

Kiểm tra Guard tại 1,5 giây (F45) của turnaround Final cho thấy nét mũi rời mặt. Đã đưa chân nét vào silhouette, làm mờ theo góc và tăng khoảng chân nhìn ngang. [18 hình kiểm tra](../versions/pilot/out/profile.png) gồm ba nhân vật × ±75°, ±90°, ±105°. Tại các mốc này mũi nối mặt, tai và mắt phân tách, không thấy phụ kiện méo hoặc đảo chi rõ ràng. Mắt còn mờ khi quay ra sau ở 105°. Ảnh tĩnh không chứng minh mọi góc chuyển đều không popping. Không đổi thiết kế nhân vật.

Bổ sung bối cảnh độc lập, mẫu thay cast và đạo cụ, kiểm tra chuyển động, cải thiện đóng scene. Giới hạn còn lại gồm sai khác PNG, texture đổi mức chi tiết, mẫu thoại chỉ mô phỏng, cảnh đông còn lặp nét mặt và thời gian chỉnh tay chưa đo.

## 3. Chuyển động

Trong tools/final_actions.mjs, FALL và RECOVER có scale preview 0,215 thay vì 0,32, thu nhỏ 32,8%. Đã giữ nguyên Final, tạo [preview 8 động tác](../versions/pilot/out/action_library_pilot.mp4) cùng scale 0,32 và dịch khung cho tư thế nằm. Đo chiều cao hộp alpha (y max trừ y min) 60 mẫu mỗi động tác. RECOVER 149–289, FALL 149–290, PUSH/PULL 286–290, SIT 232–289, STAND 234–289, JUMP 273–290, LAND 275–290 px. Hộp chiếu đổi theo hướng và tư thế. Không phát hiện co toàn thân do rig ở RECOVER.

[Video 168 frame](../versions/pilot/out/transition_test.mp4) kiểm tra Idle → Walk → Run → Stop, Idle → Jump → Land → Idle, Idle → Fall → Recover → Idle, Reach → Pickup → Carry → Drop và Sit → Stand → Walk. PASS kiểm tra số học đủ 5 chuỗi, nối 7 frame bằng góc và độ dài, không vượt khoảng độ dài hai pose nguồn. Đã xem các mẫu raster. Đây là preview tại chỗ, chưa chứng minh bàn chân khóa đất hay va chạm cho mọi đường chạy.

## 4. Tương tác vật thể

Giữ Shot 09 hai tay. Lấy màu và chiều dài tay từ trang phục, neo theo tọa độ cục bộ vật. Hero, Guard, Villager thử hộp nhỏ/lớn, sách, túi và vật có tay cầm. [Sheet](../versions/pilot/out/props.webp) và [số đo](../versions/pilot/props.json). PASS 15 tổ hợp ×5 mốc ×2 tay, lệch lớn nhất 6,15×10⁻¹⁴ px làm tròn lên. Đo điểm tiếp xúc hình học ở pha cầm, không đo xuyên vật bằng mô phỏng vật lý. Với túi, tay đặt hai bên thân.

## 5. Determinism · FAIL

Bốn lượt PNG mỗi mốc gồm tăng, giảm, đảo có seed và tăng trong browser mới. So hash PNG, RGBA đã giải mã và từng thành phần scene. Giữ ngưỡng visual tối đa 1 mức và ≤0,001% pixel đổi, state phải khớp. [Kết quả](../versions/pilot/results.json).

| Cấu hình | State | Visual | Exact |
|---|---:|---:|---:|
| Balanced Locked |36/36|36/36|36/36|
| Balanced Cinematic |36/36|36/36|36/36|
| Quality Cinematic |36/36|35/36|35/36|
| Tổng |108/108|107/108|107/108|

Trước đây 105/108. F360 ở cả hai profile không tái hiện trong bộ này, chưa thể kết luận hết lỗi. Quality F419 ở lượt mới khác ba lượt trước cùng một vùng x585–591, y922–924, 14 pixel (0,000675%), đỉnh 4. [Sai khác ×48](../versions/pilot/out/quality-diff-419-0-3.png). Không đổi ngưỡng, không hạ chất lượng bóng.

## 6. Shot 07 · F360–419

Hai browser độc lập mỗi profile, một lạnh và một đã chạy đủ shot. So PNG cùng frame. Đo cạnh bằng chênh kênh RGB >12 với pixel trên hoặc trái, chỉ để phân tích. Lấy hiệu cold−warm từng frame và trừ hiệu frame trước để tách phần không lặp lại khỏi chuyển động chung. [Dữ liệu](../versions/pilot/temporal.json) · [video ×48, crop ×6](../versions/pilot/out/shot07_difference.mp4).

- Balanced khác 1 pixel tại F407, Quality khác 1 pixel tại F411 và F413. Mỗi lần 0,0000482%, đỉnh 1, đều trên cạnh. Còn lại 117/120 cặp trùng. Đỉnh chênh tuyệt đối trung bình giữa hai frame liên tiếp là 7,29 và 7,22 mức RGB. Sau trừ hai phiên, đỉnh còn 1,61×10⁻⁷, tối đa một pixel mỗi bước. Không thấy bằng chứng nhấp nháy lớn giữa phiên. Nhiễu lặp lại y hệt ở cả hai sẽ bị khử.
- 30 actor liên tục, không mất actor theo bộ đếm. LOD hai phiên trùng từng frame, có thay đổi từ F378 Balanced và F377 Quality, tối đa 5 và 25 card khác LOD ban đầu. Chưa loại trừ popping hình ảnh cùng thời điểm ở cả hai phiên.
- Bốn phiên truy vết riêng so map RGBA depth 2048² tại F360/419. Balanced khác 0/0 texel, Quality khác [15](../versions/pilot/out/shadow-Quality-360.png) và [6](../versions/pilot/out/shadow-Quality-419.png). Cùng ma trận, frustum, bias −0,0006, PCFSoft, thứ tự duyệt, renderOrder, thông số khởi tạo depth material, alphaTest 0,02, mip bật, LinearMipmapLinear, polygon offset tắt. GL báo 24 depth bits ở framebuffer đang bind, chưa đo riêng số bit của attachment bản đồ bóng.
- [Chiếu ngược tia](../versions/pilot/casters.json) sau xác nhận ma trận và hộp hình học. 24 giá trị depth khác nền khớp tam giác 0 hoặc 1 của card, sai số ≤1,91×10⁻⁷, ứng viên kế tiếp cách ít nhất 2,19×10⁻⁴. F360 liên quan card 16,17,20,22,24,25,27,28,29. F419 liên quan 5,6,10,11,12,14,15. Ít bằng chứng cho depth tie. 18/21 texel đổi giữa nền và vật. Nghi vấn lấy mẫu alpha ở biên hoặc mip thực tế. Chưa đọc mức mip từng fragment hay chứng minh các texel này gây đúng 14 pixel ở phiên khác. Bước điều tra tiếp theo là ghi alpha, đạo hàm UV và LOD tại các tam giác đó trong phiên tái hiện lỗi.

## 7–8. Độ bền và cài sạch

[Xem SOAK_TEST_REPORT](SOAK_TEST_REPORT.md). [Hướng dẫn chạy lại](PILOT_GUIDE.md). Git archive chỉ chứa kit từ d98a9aa, venv mới Python 3.11.9, pip check, Playwright Python và playwright-core 1.66.1 trong thư mục riêng, Node 24.13, FFmpeg 9.0.2 từ imageio-ffmpeg, Chrome hệ thống. Không tìm thấy package Node playwright ngoài ý muốn. PyCaps lấy từ GitHub theo revision khai báo. Cùng máy và driver, chưa xác minh máy mới. Thử cài sạch có trước bản sửa cuối chỉ tác động closeScene. Đo lại riêng lifecycle và soak sau sửa.

## 9–10. Sandbox 24 giây

[Video sạch không âm](../versions/pilot/out/pilot_sandbox.mp4) · [Video có PyCaps và âm giả](../versions/pilot/out/pilot_sandbox_with_captions.mp4) · [Contact sheet](../versions/pilot/out/pilot_contact_sheet.webp) · [Môi trường](../versions/pilot/out/pilot_environment_sheet.webp) · [Nhân vật](../versions/pilot/out/pilot_character_sheet.webp) · [QA](../versions/pilot/pilot_qa.json).

Mara chạy qua phố tìm sách, hỏi người giữ kho, nâng sổ, gặp thị trưởng giữa quảng trường. Chính ông là người mượn. Hình phạt là đọc cho mọi người nghe. Tám shot, ba vai chính và 18 người phụ. Phố có lan can và mái che, phòng lưu trữ có giá sách và đồng hồ, quảng trường có cột, cờ và crowd. Các lớp tiền cảnh, bóng chân và sương tạo chiều sâu. Đã xem mẫu MP4 có chữ, cận mặt và tay đọc được, cảnh rộng còn lặp trang phục, chữ đôi khi che phần chân. Chưa có thoại thật. Kiểm tra thủ công bố cục, đồ lịch sử và diễn xuất vẫn cần thiết.

## 11. Hiệu năng

Ba cặp 600 frame Balanced Cinematic gồm readback, JPEG và ghi file. RC3 30,10 / 30,09 / 29,39 giây. Kit pilot 29,35 / 29,50 / 30,23. Trung vị giảm 1,97% so với RC3, **PASS ngân sách ≤15%**. Không suy ra tăng tốc ổn định từ ba lần.

| Thời lượng | Render | PyCaps riêng | Mix | Encode sạch | QA riêng | Finish PyCaps | Tổng máy |
|---|---:|---:|---:|---:|---:|---:|---:|
|24s đo thật|38,49|23,00|0,77|7,71|3,26|38,04|77,31|
|30s ước tính|48,12|28,76|0,97|9,64|4,08|47,55|96,64|
|45s ước tính|72,17|43,13|1,45|14,46|6,11|71,33|144,95|
|60s ước tính|96,23|57,51|1,93|19,28|8,15|95,11|193,27|

Đơn vị giây. Tổng máy = render + mix + finish có phụ đề, encode và QA. Các phép đo riêng chạy độc lập, PyCaps gồm I/O, encode sạch không âm. Không cộng hai lần. Finish Classic 24,10 giây cho mẫu 24 giây. Ngoại suy tuyến tính một mẫu, phụ thuộc độ dày chữ và số actor. Chưa gồm cài đặt, nghiên cứu, viết, voice, thiết kế, preview, duyệt hoặc sửa.

## 12. Regression và QA

Node 18/18. Cài sạch PASS V1 mặc định có render thử, Quality 60 frame, Balanced 720 frame, PyCaps, Classic ASS, bất biến word timing, sheet 40 mẫu gồm 0/558/630/719, không ước lượng. Cả hai bản có âm −14,00 LUFS, −5,40 dBTP sau AAC, audio kết thúc 24,0000003 giây. [FFprobe và SHA](../versions/pilot/media.json) của 5 MP4, FFmpeg giải mã hết với -xerror.

PASS bốn ca chữ khó, rộng 742/842/653/760 px. Từ chối thiếu PyCaps, thiếu từ hoặc từ ngoài thời lượng, thiếu frame, sai thông số, đen, đứng hình, lệch AV, sai LUFS và true peak. Transient qua lần đầu, impact và near cần hai lần từ nguồn sạch. Near −1,16 dBTP sau AAC vượt ngưỡng, giảm limiter PCM xuống −2,19 dBFS, cuối −14,08 LUFS và −2,02 dBTP. V1 có cảnh báo compiler X3595 về gradient trong vòng lặp, không chặn xuất frame.

## 13. Git và bằng chứng

Đầu phiên sạch tại f31a7527b29483f6579e813d061f256f08dd8f1d. Mã kit d98a9aa801726f163d0323fe6baa1cf504783187. Commit kế tiếp chứa cleanup, runner pilot, test và tài liệu. Dùng git log -1 -- benchmarks/visual-v2/docs/PRODUCTION_READINESS_REPORT.md để lấy SHA của báo cáo. Kiểm lại manifest và SHA output của V1 (145), V1 RTX (792), RC3 (108), RC4 (435), Final (3.006). Không ghi lại baseline. Không push, merge, tag, chuyển main hay sửa tập cũ.

## 14. Năm đề xuất cho tập thật

Đối chiếu thư mục tập đã có gồm Bucket War, Emu War, Liechtenstein 81, Napoleon Bunnies, Pig War (cả Mode B), Sergeant Stubby và Wojtek Bear. Điểm biên tập /10 cân nhắc sức hút của hook, độ rõ của twist, độ tin cậy và công dựng. Đây là đánh giá đề xuất, chưa có số liệu khán giả.

### 1. The Upside-Down Plane Worth a Fortune · 9,6/10 · dễ

**Hook** “He paid $24 for a printing mistake and sold it for $15,000.”

Ngày 14/5/1918, William Robey mua cả tờ 100 tem máy bay hai màu. Giữa hai lượt in, hình máy bay bị đảo so với khung đỏ. **Twist** — chỉ một tờ lỗi lọt qua kiểm tra. Người mua bán lại nó với giá gấp 625 lần mệnh giá. [Smithsonian National Postal Museum](https://postalmuseum.si.edu/us-postal-stamps).

Dựng Robey, nhân viên quầy, người mua lại. Dùng phòng in, bưu cục và bàn sưu tầm. Cắt từ máy in sang quầy, cận cảnh tay xoay tờ tem, giữ nguyên chiều chữ trên khung khi lộ chiếc máy bay. Dùng đạo cụ giấy tự vẽ, hai tay và camera cận. **Ưu tiên số 1** vì khán giả có thể tự nhận ra lỗi trước khi nghe giá bán, ít nhân vật và không cần crowd.

### 2. The Girl Who Traveled by Mail · 9,1/10 · vừa

**Hook** “A four-year-old traveled by mail because postage cost less than a train ticket.”

Ngày 19/2/1914, Charlotte May Pierstorff đi tàu từ Grangeville, Idaho tới nhà ông bà cách khoảng 73 dặm. **Twist** — em đi với người họ hàng làm việc trên toa thư, không hề bị nhét vào bao hàng. [Smithsonian Magazine](https://www.smithsonianmag.com/smart-news/brief-history-children-sent-through-mail-180959372/).

Dựng May, cha mẹ, nhân viên đường sắt và ông bà ở quầy, toa thư và sân ga. Chuyển từ bảng giá sang bánh tàu rồi kéo máy ra để lộ người đi cùng. Tránh minh họa em bé trong bao.

### 3. The River That Nearly Moved Parliament · 8,9/10 · vừa

**Hook** “A river smelled so bad that Parliament considered moving away.”

Mùa hè 1858, nước thải và cái nóng khiến mùi sông Thames ảnh hưởng công việc nghị viện Anh. Rèm được ngâm hóa chất để át mùi. **Twist** — người ta đã cân nhắc chuyển hoạt động sang Oxford hoặc St Albans. Không nói việc di dời đã xảy ra. [UK Parliament](https://www.parliament.uk/about/living-heritage/building/palace/estatehistory/from-the-parliamentary-collections/thames/estimatethamespurification/).

Một thư ký, người phục vụ và vài nghị sĩ trong phòng họp nhìn ra sông. Máy quay đi từ mặt nước tới rèm ướt, các gương mặt nhăn nhó rồi bản đồ. Tái dùng nhóm nội thất và phản ứng lệch nhịp.

### 4. The Newspaper That Found Moon People · 8,7/10 · vừa

**Hook** “A New York newspaper reported that bat people lived on the Moon.”

Năm 1835, New York Sun đăng sáu bài mô tả sinh vật trên Mặt Trăng, gán phát hiện cho John Herschel. **Twist** — tác giả thật là phóng viên Richard Locke, người nói rằng mình viết châm biếm. [Library of Congress](https://www.loc.gov/collections/finding-our-place-in-the-cosmos-with-carl-sagan/articles-and-essays/life-on-other-worlds/peoples-and-creatures-of-the-moon).

Dùng tòa soạn, phố bán báo, hình tròn qua kính viễn vọng. Người bán, độc giả, Locke. Để sinh vật trong minh họa báo có khung rõ ràng rồi kéo máy ra bàn viết, tránh mô tả phát hiện như sự thật.

### 5. The Army That Inflated Its Tanks · 8,5/10 · khó

**Hook** “Some American tanks in World War II were filled with air.”

Đơn vị 23rd Headquarters Special Troops thành lập năm 1944 kết hợp mô hình bơm hơi, liên lạc vô tuyến giả và hiệu ứng âm thanh. **Twist** — cả dấu hiệu nhìn thấy lẫn nghe được của một lực lượng lớn có thể do đội nghi binh tạo ra. [National WWII Museum](https://www.nationalww2museum.org/war/articles/wwii-museum-exhibit-ghost-army).

Dùng trại, bãi xe và bàn vô tuyến với lính kỹ thuật, người vận hành âm thanh, quan sát viên. Từ toàn cảnh đoàn xe cắt sang van bơm rồi loa. Cần thêm silhouette xe và hiệu ứng âm thanh có quyền sử dụng.

## 15. Khuyến nghị

Dùng kit theo từng tập, chọn Inverted Jenny sau khi duyệt sandbox. Tái dùng config cast và phục trang, nhóm cảnh, socket đạo cụ, đường camera, chuỗi động tác, LIGHTS và cue âm có giấy phép theo [hướng dẫn](PILOT_GUIDE.md). Mỗi tập cần xác minh nguồn, duyệt kịch bản, khóa timing, kiểm tra bàn tay, chữ, bóng và contact sheet trước khi render. Chưa tạo voice, chưa dựng tập thật. Chờ quyết định riêng về chủ đề, push, merge và release.
