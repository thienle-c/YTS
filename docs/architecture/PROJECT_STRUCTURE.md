# Ranh giới
engine/v25 chứa module theo thời gian và runner, dùng grasp.mjs từ kit V2. pipeline chứa các file ngang cấp do Python và setup cần import tương đối. engine/legacy/kit giữ engine V1/V2, example và vendor do build cũ đọc trực tiếp. setup.sh chép công cụ từ pipeline. Không di chuyển venv, dependencies, portable hoặc media. config/project.json chỉ định mặc định, episode.json ghi lựa chọn riêng.

episodes/<slug> chứa tám dự án gốc kèm episode.json. Dự án mới dùng episodes/NNN-slug. skills/minute-twist/legacy giữ hướng dẫn cũ. Xem vendor/README.md và config/vendor-manifest.json cho ba kho độc lập. assets/references chứa ảnh tham khảo, assets/diagnostics chứa ảnh kiểm thử.
