# The Impossible Delivery · Phase 2.5

**[The Impossible Delivery - Blender GLB / Three.js, 1080x1920, 60 FPS](../explainer/runs/press03/delivery/out/impossible_press.mp4)**

[Blender portable + benchmark](BLENDER_LOCAL.md) | [Clip](../explainer/runs/press03/press.mp4) | [QA](../explainer/runs/press03/delivery/out/qa_sheet.jpg) | [SHA-256](../explainer/runs/press03/manifest.sha256)

**[The Impossible Delivery - Explainer e01 - 1080x1920 - 60 FPS - PyCaps + AAC](../explainer/runs/e01/delivery/out/impossible_delivery.mp4)**

[Bổ sung Explainer](../explainer/docs/EXPLAINER_INTEGRATION_REPORT.md) | [A/B](../explainer/runs/e01/final/comparison.mp4) | [QA](../explainer/docs/EXPLAINER_QA_REPORT.md) | [SHA-256 e01](../explainer/runs/e01/final/manifest.sha256)

## Baseline r01

**[Xem ngay bản có âm thanh và PyCaps, 1080×1920, 60 FPS](../runs/r01/delivery/out/delivery.mp4)**

[Bản sạch](../runs/r01/review/clean.mp4) · [Mobile](../runs/r01/review/mobile.mp4) · [Classic ASS](../runs/r01/delivery/out/classic.mp4) · [Contact sheet](../runs/r01/review/contact.webp) · [Bối cảnh](../runs/r01/review/environments.webp) · [QA đầy đủ](../runs/r01/videos.json) · [SHA-256](../runs/r01/manifest.sha256)

**PARTIAL · chờ nghiệm thu kỹ thuật và mỹ thuật.** Đã có phim 30 giây render 1.800 frame native và mã V2.5 opt-in. Không đề nghị đổi mặc định hay phát hành Stable. Branch feature/visual-engine-v2, HEAD 53aada49a1b273c78ac8d66d2de28dc79595b225. Run r01 ngày 23/12/2026.

## Tóm tắt số đo

| Phạm vi | Kết quả | Bằng chứng |
|---|---|---|
| Render trên RTX 3060 Laptop 6 GB | PASS | 75,82 giây bản bàn giao, gồm đọc và ghi JPEG. Lúc này cùng máy có tác vụ thử khác. Không suy ra realtime. |
| 60 FPS native | PASS | 1.800 JPEG t = f/60, không lặp hash liền kề, không nội suy quang học. FFprobe PTS từng frame, giải mã FFmpeg -xerror. |
| Phim sạch, Classic ASS, PyCaps | PASS | 1080×1920, 30,000 giây, 60/1. Audio kết thúc tại 30,0000003 s. Không phát hiện đen, đóng băng hoặc lệch AV theo QA sản xuất. |
| Âm thanh giả | PASS | −14,71 LUFS, −2,99 dBTP trên AAC ở lần thứ tư. [Lịch sử retry PCM và AAC](../runs/r01/delivery/work/audio_qa.json). |
| PyCaps | PASS | 1.767 lượt dòng ở 60 Hz, 860 px tối đa, tâm 540 ±0,5, safe zone 102–978. 24/30 Hz cũng thử, hai dòng, 20 ký tự/dòng, tâm cơ sở y1276/1410. [Số đo](../runs/r01/caption_layout.json). |
| Markers | PASS | [Metadata](../runs/r01/delivery/work/phrases.json), đầu 0, twist 1500, outro 1680, cuối 1799, không ước tính. [Sheet hậu kỳ](../runs/r01/delivery/out/qa_sheet.jpg). |
| Blender | PASS tạo, xuất, load | 18 nhóm, 3 clip, metric bounds và socket. Chưa nghiệm thu tạo hình hoặc auto LOD. |
| Rig và chuyển động | PARTIAL | 4 nhân vật, 36 action có render, thêm release trong sequence. PASS số học bàn chân và grip giới hạn mẫu. |
| Physics, camera, ánh sáng | PARTIAL | Có demo đã xem. Còn giới hạn solver, tránh che và hiệu ứng. |
| V2.5 random seek | PASS trên mẫu | State, visual và exact 20/20 mỗi loại, bốn thứ tự/phiên. |
| V2 Quality Cinematic F419 | FAIL | Tái hiện đỉnh 4, 14 pixel, 6 texel map, không đổi tiêu chí. |
| Soak | PASS trong bài thử | 3.600 frame và 4 lần đóng, 0 geometry/texture sau đóng. Còn một program. |
| V1, V2, V2.5 và regression | PASS trong phạm vi chạy | Setup thư mục mới, V1 fallback, V2 opt-in, V2.5 preview procedural 24 FPS. Node 23/23. Smoke cũ có transient, impact, near, lỗi phụ đề, thiếu frame, black/freeze, loudness, true peak và AV sync. |
| Ngân sách 15% ngang tải | NOT VERIFIED | Giảm 25,31% ở đoạn chạy 30 FPS so với V2 Pilot nhưng nội dung khác. Chi phí gấp đôi frame ×1,92, Quality thêm 6,13%. |

## Đã xem và đã sửa

[Slice 8 giây](../runs/r01/review/vertical_slice.mp4) xuất từ 480 frame, được xem bằng chuỗi JPEG trước phim đầy đủ. Đầu tiên chuyển tay cầm ra phía máy, hạ thư để không che mặt, tách góc đưa vào máy. Tiếp theo đặt lại góc thư và hạt theo mỗi mẫu để tránh lưu trạng thái, điều chỉnh khoảng cách reveal. Cuối cùng bù chuyển động ngang của chân ở cảnh né xe sau khi phát hiện độ trượt 81,93%. [Bản chụp QA từ video có chữ](../runs/r01/captions.png).

Đã xem F462–464 liên tiếp, cận tay, chuyền thư, phòng máy, đồng hồ, phản ứng và reveal trên màn hình thu nhỏ. Dấu đỏ dễ theo dõi. Khi máy lùi ở giây 25, hai người đứng cùng khung hình trước đồng hồ. Góc nhận và bàn giao vẫn hơi cứng. Chữ có lúc gần mép dưới lá thư. Chưa có người xem độc lập xác nhận twist khi tắt tiếng. Không có playback real-time đầy đủ.

## Video đối chứng và demo

| Mục | Video hoặc sheet |
|---|---|
| A, D · Pilot và nhân vật lớp | [V2 billboard / V2.5](../runs/r01/review/pilot_vs_layered.mp4) cùng đoạn chạy, không khóa tuyệt đối hình học, pose và lens giữa engine |
| B · Nhịp chuyển động | [30 và 60 FPS](../runs/r01/review/cadence.mp4), reel 60 FPS, chỉ nửa đối chứng lặp theo nhịp 30 FPS |
| C · Shutter | [OFF với 90°](../runs/r01/review/shutter90.mp4) · [OFF với 180°](../runs/r01/review/shutter180.mp4) |
| E · Máy quay | [Locked tracking và cinematic](../runs/r01/review/director.mp4), cùng V2.5, chưa cô lập riêng camera V2 cũ |
| F · Asset | [Procedural và GLB](../runs/r01/review/prop.mp4) |
| G · Lighting | [Lighting B và 8 preset khóa pose](../runs/r01/review/lightingLock.mp4) · [Sheet](../runs/r01/review/lighting.webp) |
| H · Chất lượng | [Balanced và Quality](../runs/r01/review/quality.mp4) |
| Turnaround | [360° hai chiều](../runs/r01/review/turn.mp4) · [0,25×](../runs/r01/review/turn_slow.mp4) · [Sheet](../runs/r01/review/turnaround.webp) |
| Action | [Thư viện](../runs/r01/review/actionsB.mp4) · [Sheet](../runs/r01/review/action_library.webp) · [Chuyển tiếp](../runs/r01/review/sequenceB.mp4) |
| Khuôn mặt | [Biểu cảm](../runs/r01/review/face.mp4) · [Sheet](../runs/r01/review/expression.webp) |
| Tương tác | [Thùng và bóng](../runs/r01/review/physics.mp4) · [Nâng và đặt](../runs/r01/review/lift.mp4) · [Trao thư](../runs/r01/review/handoffB.mp4) · [Vùng chữ và điểm nắm](../runs/r01/review/debug.mp4) |
| Camera | [Reel](../runs/r01/review/camera_reel.mp4) · [Spline](../runs/r01/review/camera.mp4) · [Góc thử](../runs/r01/review/directorLab.mp4) · [Cơ khí](../runs/r01/review/macro_cutaway.mp4) |
| Stress | [30 actor](../runs/r01/review/stress.mp4) · [Né xe 0,25×](../runs/r01/review/slow_025.mp4) |
| V2 cũ tại 60 Hz | [Dispatch 1.440 frame](../runs/r01/review/dispatch60.mp4) · [Benchmark 1.200 frame](../runs/r01/review/reference60.mp4) |

## Mã và tài liệu

[Kiến trúc](ENGINE_V25_ARCHITECTURE.md) · [Blender](BLENDER_PIPELINE.md) · [Animation](ANIMATION_SYSTEM.md) · [Camera](CAMERA_DIRECTOR.md) · [Hiệu năng](PERFORMANCE_REPORT.md) · [Determinism](DETERMINISM_REPORT.md) · [Chạy lại](PRODUCTION_GUIDE_V25.md) · [Giới hạn](KNOWN_LIMITATIONS.md) · [PLAN](../PLAN.md).

Đã kiểm lại SHA output của V1 145, V1 RTX 792, RC3 108, RC4 435, Final 3.006 và năm video Pilot. [Git status](../runs/r01/status.txt) · [git diff --stat](../runs/r01/diff-stat.txt). Diff tracked 4 file, thêm 78 dòng, bớt 34. File mới trong kit/v25 và benchmarks/visual-v2.5 chưa stage, không tính trong thống kê tracked. Không gọi dịch vụ voice, không sửa tập đã xong, không đổi V1 mặc định. Không có render nền ở lần kiểm tra CIM.

Dừng tại FINAL HARD GATE. Chờ duyệt mỹ thuật, chuyển động, nhịp hình, Blender, hiệu năng, khả năng áp dụng vào tập thật và quyết định Git. Chưa triển khai Inverted Jenny.
