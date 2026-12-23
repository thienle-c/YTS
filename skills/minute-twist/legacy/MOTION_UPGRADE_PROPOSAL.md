# Nâng cấp 1 — Chuyển động và Karaoke

**Bản nháp chờ duyệt.** Chưa thay đổi SKILL.md, kit hoặc pipeline sản xuất. Đề xuất duyệt chuyển động và phụ đề độc lập. Clip thử chỉ minh họa phụ đề trên hình đã dựng.

## Phạm vi và nguồn

Đối chiếu [animation-principles](../motion-skills/skills/animation-principles/SKILL.md) và [motion-art-direction](../motion-skills/skills/motion-art-direction/SKILL.md) tại iart-ai/motion-skills, commit eaa73411fc299ef205c89ada88f0d74f018378d1, với mục 4.2, 4.5, 4.6 và 4.8 của Stickman Skill. Các con số dưới đây là cấu hình thử cho 30 fps. Chưa có dữ liệu về tỷ lệ giữ chân.

## 4.2 — Đạo diễn theo nhịp lời

- Mỗi shot ghi một chủ thể, một từ khóa với frame đích F = round(30 × thời điểm bắt đầu từ), một phản ứng phụ và khoảng nghỉ. Đặt điểm chạm hoặc khoảnh khắc hé lộ vào F. Giữ nguyên timing gốc.
- Dùng nhịp cơ sở 3 khung. Thử 6–9 khung cho phản ứng, 12–24 cho hành động lớn, 18–45 cho camera. Cho các nhân vật phụ lệch 2 khung mỗi nhóm, tổng dưới 21 khung. Cờ và bụi chuyển động nhẹ, tránh cạnh tranh với chủ thể.
- Mở bằng tình huống gây tò mò. Khi căng thẳng tăng, rút ngắn khoảng cách giữa các điểm nhấn xuống 15–24 khung nếu lời cho phép. Đây là nhịp hành động trong cảnh. Sau cú hài, giữ dáng 9–15 khung để đọc biểu cảm, vẫn duy trì idle và camera trôi.
- Ưu tiên nối bằng cùng hướng chuyển động hoặc đổi cỡ cảnh liên tục. Chỉ cắt cứng kèm flash khi đổi nơi hoặc thời điểm theo kit. Giữ nguyên outro. Không thêm rung vào từng từ.

## 4.5 — Dùng trực tiếp web/motion.js

Kit đã có easing, anticipation, spring và walk. Dùng lại trong story.js, tránh thêm thư viện. Chỉ dùng tiến độ tuyến tính cho chuyển động đều như pha bước hoặc vòng lặp.

| Tình huống | Cách làm ở 30 fps |
|---|---|
| Xuất hiện, rời khung | M.easeOut trong 9–15 khung khi vào, M.easeIn trong 6–9 khung khi ra. |
| Đổi vị trí | M.smooth trên tiến độ, spline qua điểm trung gian khi đi xa hơn 1/3 khung. Camera duy trì camFromKeys và creep. |
| Nhảy, giật mình | Neo ở chân. Nén chiều cao xuống 92% trong 3 khung, kéo lên 106% lúc bật, về 100% ở đỉnh. Khi đáp, nén 94% trong 2 khung rồi hồi trong 5 khung. Bề ngang bằng nghịch đảo chiều cao. Dùng quỹ đạo parabol cho trọng tâm khi bay. |
| Giơ tay | Lấy đà ngược 5–8° từ F−9 tới F−6, xoay quanh vai theo cung đến F, cổ tay theo sau 2 khung rồi ổn định ở F+6. |
| Bắn | Tì vai từ F−3. Giật lùi tại F, hồi trong 6–9 khung, tay áo trễ 2 khung. Giữ kick 7 khung hiện có, tránh cộng hai lớp rung. |
| Chạy rồi dừng | Dùng walk theo quãng đường, tay đối chân, nhấp thân 3–7%. Hạ trọng tâm trước tăng tốc 3 khung. Khi chân trụ dừng, thân và mũ trễ 1–2 khung. |
| Đồ họa hài | M.back cho vật nhẹ. Với vật nặng giảm độ vượt đích, kéo dài thời gian. Không cộng M.back và spring toàn biên độ trên cùng trục. |

Ví dụ áp dụng hệ số tương đối vào tư thế gốc mỗi frame, không tích lũy qua các khung. M.spring nhận giây, còn M.smooth nhận tiến độ 0–1.

```js
import { M, ramp, lerp } from './motion.js';

function landingScale(f, hit) {
  const dip = M.smooth(ramp(f, hit, hit + 2));
  const recover = M.smooth(ramp(f, hit + 2, hit + 7));
  const sy = 1 - 0.06 * (dip - recover);
  return { sx: 1 / sy, sy };
}
function armAngle(f, F, rest, raised) {
  const prep = M.smooth(ramp(f, F - 9, F - 6));
  return lerp(rest - prep * Math.PI / 30, raised, M.easeOut(ramp(f, F - 6, F)));
}
```

## 4.8 — Phụ đề thử riêng

Bản ASS cũ dùng Impact 100, viền 9, MarginV 400 và thu từ 108% về 100% trong 65 ms. Giữ captions.py làm mặc định. Nếu được duyệt, thêm lựa chọn pycaps và chỉ ghép một lớp phụ đề vào hình sạch, bỏ bước burn ASS cho riêng lựa chọn đó.

- [test_pycaps.py](../test_pycaps.py) dùng CssSubtitleRenderer của [francozanardi/pycaps](https://github.com/francozanardi/pycaps/tree/e2d36edfa08e3307d65b15bb20f17399dc2c9b40) 0.3.0 để vẽ chữ bằng Chrome cục bộ. Python điều khiển độ nảy theo frame, FFmpeg mã hóa. Tránh cài gói PyPI cùng tên dành cho Linux.
- Dùng bucket-war/frames, mix.wav và words.json. Gom 2–3 từ theo nghĩa riêng cho 10 giây này. Khi mở rộng cần dùng lại group_words của captions.py và kiểm tra độ rộng cụm tự động.
- Impact 100 px CSS, viền đen 16 px vẽ dưới phần tô, bóng 5 px, trắng và #FFD700. Tâm dòng ở y=1450, lề ngang tối thiểu 60 px. Mỗi từ có ô cố định. Nén 96%, lên tối đa 110%, hồi 100% trong tối đa 6 khoảng khung. Từ ngắn dưới 3 khung chỉ nhấn nhẹ 104%. Khi ngắt lời dài, tắt highlight.
- Chữ CSS nhìn lớn và thoáng hơn ASS dù cùng cỡ danh nghĩa. Đây là so sánh tổng thể, có khác biệt về nhóm từ và cỡ chữ. Để tách riêng tác động của độ nảy, lượt sau nên giữ cùng nhóm từ và chiều cao chữ thực tế.

## 4.6 — Duyệt thử và quay lại bản cũ

1. Sau khi duyệt đề xuất, thử riêng cảnh giơ tay, chạy và nhảy trước khi áp dụng rộng. Xem ở tốc độ thường và 0,5×. Rà F−3, F, F+2, F+7 để phát hiện trượt chân, sai điểm neo, giật camera hoặc lỡ nhịp. Giữ cả hai HARD GATE.
2. Tại E:\Videos\YTS, chạy lại bằng `.\.venv\Scripts\python.exe test_pycaps.py`. Môi trường hiện tại dùng Python 3.11, Chrome, Playwright và imageio-ffmpeg. Không cần API, nhận dạng giọng hay TTS.
3. [Clip thử](../out/test_pycaps_10s.mp4) và [đối chiếu vùng chữ](../out/compare_captions_10s.mp4) dùng cùng mốc thời gian, bản gốc trên, thử nghiệm dưới. Kiểm tra độ dễ đọc khi các từ ngắn đi liền nhau và khi chữ đi qua chiếc xô.
4. Nếu chữ rung, che hình hoặc môi trường Chrome không sẵn sàng, giữ luồng ASS hiện có. Bản thử ghi riêng trong out, không thay thế video tập gốc.
