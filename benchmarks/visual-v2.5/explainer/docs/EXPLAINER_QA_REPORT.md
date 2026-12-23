# Kiểm chứng e01

| Phạm vi | Kết quả | Bằng chứng |
|---|---|---|
| Node | PASS | [39/39](../runs/e01/node.log), gồm 16 test Explainer. test_time.py PASS timebase, marker và bounce. |
| Setup | PASS mẫu | [V1](../runs/e01/legacy.log), [V2](../runs/e01/install2.log), [V2.5](../runs/e01/install25.log). Có kiểm tra từ chối missing, freeze, black, AV, LUFS, true peak, resolution và sheet 22 giây. Setup chạy trước lần tách canvas cuối. [Fallback procedural](../runs/e01/fallback/metrics.json) chạy 60 frame. |
| Film | PASS kỹ thuật | [1.800 frame](../runs/e01/delivery/metrics.json), f/60, không lặp hash JPEG liên tiếp, không optical flow. [Sheet](../runs/e01/delivery/work/qa_sheet.json) có 0, 1500, 1680, 1799, không ước tính. [Log](../runs/e01/delivery/work/qa.log). |
| Audio | PASS | [4 lần từ premaster](../runs/e01/delivery/work/audio_qa.json). Lần đầu −0,36 dBTP AAC. Cuối limiter −3,69 dBFS, PCM −14,66 LUFS / −3,50 dBTP, AAC −14,71 LUFS / −2,99 dBTP. Audio kết thúc 30,0000003 s. |
| Encode | PASS | [9 MP4](../runs/e01/final/videos.json) kiểm kích thước, thời lượng, frame count, toàn bộ PTS và giải mã FFmpeg -xerror. A–D 480/360/360/360, gallery 720, clean, mobile và phim mỗi bản 1800, comparison 480. |
| Máy | PASS số học | Trên A, đoạn đối chứng mới và phim, mỗi đoạn 480 mẫu. Bước x = 0,85/60, tay biên 0,74, tổng góc hai bánh kề π/16. Chưa chứng minh va chạm mọi bề mặt. |
| Baseline | PASS bảo toàn | 31/31 MP4 khớp SHA-256. 154 mục manifest r01 có [4 mục nguồn hoặc tài liệu thay đổi](../runs/e01/final/baseline-changes.json), không đổi artifact r01. PLAN, words, phrases, mix_raw khớp byte. Không thay manifest lịch sử. |

## Tua và lặp lại

[JSON theo frame](../runs/e01/final/seek.json). So tăng dần với giảm dần, shuffle seed 39173 và phiên Chrome mới. So byte PNG SHA-256, RGBA giải mã và hash trạng thái rút gọn. **PASS mẫu** phim 60 Hz 51/51, phim 30 Hz 48/48, gallery 84/84 và story độc lập 60/60. Chưa thử hoán vị mọi frame và mọi GPU.

[Thử nghiệm đầu](../runs/e01/seek.json) có 46/84 sai khác trong gallery, tối đa 18 pixel, biên độ 1, state như nhau. Chỉ bật willReadFrequently vẫn lệch. Tách vector bằng OffscreenCanvas, reset trước lần vẽ và chép dữ liệu pixel trực tiếp đã loại sai khác trên bộ mẫu. Khoanh vùng được đường raster Canvas, chưa chứng minh nguyên nhân nội bộ Chrome. Không thay ngưỡng. Các clip vector cuối lấy từ B2, C2, D2, library2.

**FAIL** V2 Quality F419 vẫn tái hiện 14 pixel khác (0,000675%, đỉnh 4). Depth map có 10 pixel khác. [Dữ liệu](../../runs/regressEx/f419/trace.json). Sai khác thuộc bài hồi quy V2 cũ, chưa chứng minh nguyên nhân gốc. Chạy lại shadow419.mjs trên run mới để đối chiếu sau khi sửa.

## Bố cục

[Overlap](../runs/e01/final/overlap.json). **PASS trong phạm vi khai báo** 11.002 lượt chữ trên 2.760 frame overlay gồm A–D, gallery và đoạn máy trong phim. Max overlap 0. Không vi phạm vùng [102,1180]–[978,1505], mép 46 px, vật được đánh dấu, cỡ tối thiểu quy về 360 px rộng là 13,67 px. Tương phản danh định thấp nhất 4,59:1. Kiểm tra Canvas TextMetrics, hộp chiếu của thư và marker, test DOM giả lập và test âm tính. Không OCR, không kiểm toàn bộ occlusion, nét raster, padding, tương phản lúc fade hay những vật chưa khai báo. DOM thật **NOT VERIFIED**.

PyCaps chạy sau overlay và không blur. Giữ tool và cue r01, [mốc kiểm tra r01](../../runs/r01/caption_layout.json) dùng x540 ±0,5, rộng ≤876 kể cả bounce, y1276/1410, tối đa hai dòng, 20 ký tự/dòng. Không tính số đo r01 như một lần đo raster e01 mới.

**PARTIAL** Đã xem sheet A–D, 12 cảnh và [mẫu giải mã A/B, mobile cùng một số cảnh thử](../runs/e01/review/decoded.jpg). Ảnh này chụp ở lượt đầu, A/B và mobile có cùng SHA-256 với bản cuối. Thư nằm giữa khung, nhãn ba bước rõ ở mẫu, nhưng nền răng sát nhãn trên và vài shot cận cắt mép nhân vật. Chưa xem liên tục ở tốc độ thật, nghe kiểm âm hay xác nhận người xem hiểu twist khi tắt tiếng.
