# Hiệu năng RTX 3060 Laptop · 21/12/2026

600 frame tuần tự sau 30 frame làm nóng. Tổng 90,0232 s, 6,665 FPS dựng offline cho video phát 30 FPS. Phân vị dùng nearest rank. Thời gian tính bằng ms trừ cột giây và FPS.

|Shot|Giây|Mean|Median|P95|P99|Min|Max|FPS|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|01 Day|3.765|62.75|58.16|117.41|133.03|26.54|133.03|15.94|
|02 Golden|3.621|60.35|56.14|112.22|115.09|26.98|115.09|16.57|
|03 Twist|2.855|47.58|37.91|105.26|122.90|26.20|122.90|21.02|
|04 Dialogue|3.796|63.27|58.25|125.94|159.14|27.64|159.14|15.81|
|05 Run|5.471|91.19|85.62|145.30|158.15|81.53|158.15|10.97|
|06 Reaction|3.710|61.83|56.71|117.62|141.10|27.38|141.10|16.17|
|07 Crowd|53.449|890.82|876.60|954.93|1035.27|842.87|1035.27|1.12|
|08 Camera|3.616|60.26|54.76|113.32|123.83|51.01|123.83|16.59|
|09 Prop|4.523|75.38|79.13|138.62|163.20|26.42|163.20|13.27|
|10 Wide|5.212|86.87|82.49|143.56|171.63|52.62|171.63|11.51|
|Toàn bộ|90.023|150.03|59.03|876.56|945.79|26.20 F174|1035.27 F390|6.665|

## Chi phí và bộ nhớ

Trung bình mỗi frame cho calls, tam giác, card hiện gồm FX và ba cột ms. Redraw và hit là tổng theo shot. Sáu cột cuối là đỉnh mẫu độc lập. Chi tiết từng frame trong [CSV](metrics.csv) và [JSON](metrics.json).

|Shot|Calls|Tam giác|Card|Redraw|Hit|JS|Đọc + JPEG|Ghi JPEG|RSS MiB|Dedicated MiB|Shared MiB|GPU %|CPU máy %|CPU nhóm %|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|01|160.97|10623.07|1|58|2|1.76|48.26|1.97|829.84|1171.05|81.44|18.75|42.09|13.14|
|02|169.03|11583.2|1|58|2|1.65|47.28|1.81|878.16|1120.92|81.44|16.86|56.24|16.72|
|03|163.3|10752.8|1|27|33|1.48|34.23|1.69|877.27|1120.92|81.44|18.99|76.11|16.72|
|04|181.1|11211.87|2|59|61|1.67|48.26|2.09|879.62|1120.89|62.81|18.7|56.6|19.29|
|05|179.22|11500.7|2|120|0|1.87|77.43|1.73|893.18|1120.89|62.81|16.62|76.33|13.95|
|06|188.57|11462.23|1.35|50|31|1.64|44.0|1.83|942.02|1120.95|62.75|17.86|50.96|15.11|
|07|339.13|12088.53|30|1800|0|9.24|862.61|2.95|959.98|1120.95|62.88|29.58|83.38|15.39|
|08|193.12|12365.33|1|60|0|1.7|46.59|1.74|788.07|1120.89|62.88|28.65|50.73|15.25|
|09|201|11553.2|2|93|27|1.9|61.45|1.82|791.68|1120.89|62.75|26.22|63.31|16.28|
|10|258.1|14126.73|3|119|61|2.18|72.66|2.0|793.35|1120.89|62.88|25.45|38.94|16.42|

- Đo trực tiếp bằng đồng hồ Node cho vòng lặp, gồm xác minh, truyền dữ liệu, ghi JPEG và 54 cặp ảnh tĩnh. Loại thời gian khởi động, warm-up, profile riêng, kiểm tra lặp và FFmpeg. Tổng shot là tổng wall từng frame, bỏ qua khoảng giữa các vòng. Trung bình đến khi ghi xong JPEG là 144,40 ms. Ghi file đồng bộ chỉ đo đến lúc hệ điều hành trả về.
- Đồng hồ browser đo submit JS 2,51 ms và toDataURL 134,28 ms trung bình, gồm chờ GPU, đọc ảnh, JPEG và base64. JPEG thuần và GPU thuần từng frame chính là N/A. Không đọc getImageData từng card. Xem [profile độc lập](CROWD_PROFILING.md).
- Three r160 tắt autoReset, reset một lần trước từng frame. Trung bình 203,35 calls và 11.726,77 tam giác qua các pass. Mọi shot có trung bình 46 texture và 176 geometry. Redraw ước tính từ thay đổi version texture trên card hiện, 2.444 redraw và 217 hit. Số actor theo kịch bản, kiểm tra tổng card thực với FX. 0 lỗi GL, 0 cảnh báo shader mới trong 600 frame, 1 log X3595 khi làm nóng.
- Windows lấy 815 mẫu trong vòng đo. Mỗi frame ghép mẫu gần trung điểm nhất, lệch tối đa 60,13 ms. Nhiều frame có thể chung mẫu. RSS là tổng working set Node và PID Chrome từ CDP, có thể đếm trùng trang dùng chung. CPU nhóm ước lượng theo chênh CPU time trên 12 luồng. CPU máy lấy counter tổng.
- Dedicated và shared đo trên PID GPU Chrome đúng LUID. GPU % là mức cao nhất trong các engine 3D của PID tại mẫu. Không đại diện toàn card. Đỉnh mẫu có thể bỏ lỡ xung ngắn. Trước đo nvidia-smi báo 6.144 MiB tổng, 5.662 MiB trống toàn GPU. DXGI báo 5.994 MiB dedicated. Hai API có phạm vi báo cáo khác nhau.
