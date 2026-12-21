# Minute Twist · Phase 2.0A · Chẩn đoán GPU

Nhánh feature/visual-engine-v2, HEAD 6097814157fa7cc7c0574bdada78471140e82037. Chỉ kiểm tra các mẫu nhỏ. Chưa duyệt và chưa render 600 frame. Không có tác vụ nền, audio, TTS, caption, thay đổi driver hoặc thiết lập đồ họa Windows.

**Kết luận.** Chrome đã tạo được WebGL 2 trên cả hai GPU. Trên cùng 20 mẫu, RTX đạt 4,211 FPS và Intel đạt 2,965 FPS. Nên dùng phiên RTX chọn theo DXGI cho phép đo tốc độ sau khi được duyệt. Giữ bộ Intel hiện tại cho đối chiếu ảnh. RTX chưa đạt yêu cầu tái lập tuyệt đối từng pixel. Không cần đổi Windows Graphics Preferences ở thời điểm này.

## 1. Kiểm kê và log

| Nguồn | Kết quả |
|---|---|
| PowerShell Get-CimInstance Win32_VideoController | Intel(R) UHD Graphics, 32.0.101.7092, OK. NVIDIA GeForce RTX 3060 Laptop GPU, 32.0.16.2124, OK. |
| C:\Windows\system32\nvidia-smi.exe | NVIDIA 621.24, tổng 6144 MiB. Trống 5623 MiB lúc kiểm kê, 5615 MiB trước run-01 và 5754 MiB trước run-02. Số đo toàn GPU dao động theo tải. |
| DXGI trong [settings](run-02/settings.json) | Intel 0x8086 / 0x9a68, LUID 0,68851. NVIDIA 0x10de / 0x2520, LUID 0,69928. Dung lượng dedicated do DXGI báo riêng là 128 và 5994 MiB. Không dùng lượng này thay tổng VRAM của nvidia-smi. |
| Executable thực tế | `C:\Program Files\Google\Chrome\Application\chrome.exe` 159.0.8154.108, xác nhận bằng argv[0] của từng phiên. Node v24.13.0, playwright-core 1.66.1 ở benchmarks/visual-v2/node_modules, Three.js 160. |
| Bundled | Không có file tại `C:\Users\thien\AppData\Local\ms-playwright\chromium-1260\chrome-win64\chrome.exe` do chromium.executablePath() trả về. D = N/A. Không tải trình duyệt. |
| Môi trường shell | CPU_WEBGL, PLAYWRIGHT_BROWSERS_PATH, PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, CHROME_PATH, CHROME_BIN, ANGLE_DEFAULT_PLATFORM, CUDA_VISIBLE_DEVICES, WEB, HASH, RESUME và NODE_OPTIONS không có giá trị. Kit xử lý CPU_WEBGL=1 ở tools/render.mjs dòng 61–71. Runner preview không đọc biến đó. |

| Tập | Bằng chứng tại repo, dòng 1 | GPU xác nhận trong log |
|---|---|---|
| liechtenstein-81 | liechtenstein-81/work/render.log | NVIDIA GeForce RTX 3060 Laptop GPU |
| pig-war | pig-war/work/render.log | NVIDIA GeForce RTX 3060 Laptop GPU |
| sergeant-stubby | sergeant-stubby/work/render.log | NVIDIA GeForce RTX 3060 Laptop GPU |

Cả ba log ghi chuỗi NVIDIA dưới đây. Các file render.mjs riêng của ba tập ở dòng 56–69 truyền cả hai cờ ưu tiên hiệu năng. Không suy ra cờ nào chịu trách nhiệm chỉ từ log.

- NVIDIA, vendor `Google Inc. (NVIDIA)`, renderer `ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU (0x00002520) Direct3D11 vs_5_0 ps_5_0, D3D11)`.
- Intel, vendor `Google Inc. (Intel)`, renderer `ANGLE (Intel, Intel(R) UHD Graphics (0x00009A68) Direct3D11 vs_5_0 ps_5_0, D3D11)`.

[Manifest preview cũ](../../baseline/v1.1/manifest.json) ghi Intel. A trong lượt mới dùng cùng tham số đồ họa nhưng chạy ngoài sandbox công cụ để tạo được trang với sandbox Chrome bật. Có thêm --enable-automation để truy vấn command line và lọc một số mặc định Playwright. Vì vậy chưa xác định chính xác nguyên nhân lần trước chọn Intel. Không có bằng chứng B hoặc C bắt buộc để bật RTX trên máy này.

## 2. Điều kiện đo

Mỗi mode mở browser riêng. Thông số GPU chung `--ignore-gpu-blocklist --enable-webgl --enable-gpu-rasterization --use-angle=d3d11`. Danh sách thực tế từ Browser.getBrowserCommandLine có trong trường argv của mỗi JSON liên kết dưới bảng. Chrome sandbox bật. Không có --no-sandbox, --disable-web-security hay --disable-gpu-sandbox. Chỉ nạp module cục bộ bằng route Playwright. Không chỉnh Registry hoặc hệ thống.

- A dùng mặc định WebGL. B truyền powerPreference high-performance khi tạo WebGLRenderer trong bộ nhớ. C thêm --force_high_performance_gpu và --force-high-performance-gpu như các tập cũ. Hai chuỗi tồn tại trong chrome.dll, không chứng minh hiệu lực. L là phép thử bổ sung low-power với --force_low_power_gpu. L vẫn chọn RTX.
- Đối chứng ghép cặp dùng cùng powerPreference default, chỉ thay --use-adapter-luid theo [cách Chromium đọc phần cao và thấp của DXGI LUID](https://github.com/chromium/chromium/blob/main/ui/gl/gl_display.cc). Xác nhận bằng WEBGL_debug_renderer_info mỗi phiên. Truy vấn lại LUID sau mỗi lần khởi động, không cố định ID.
- Seed 20261221, cùng world, nhân vật, camera và 1080×1920. Warm-up 10 frame 0, 15, 360, 375, 420, 435, 540, 555, 30, 390. Sau đó đo 5 offset 0,15,30,45,59 lần lượt cho shot 01,07,08,10, tổng 20 frame mỗi mode. Kiểm tra đủ 30 card ở shot 07.
- Thời gian bên Node tính từ trước page.evaluate đến sau giải mã base64 JPEG. Gồm renderFrame, kiểm tra WebGL, đọc canvas, JPEG 0,96 và chuyển dữ liệu về Node. Không gồm warm-up, lưu PNG, ghi đĩa hoặc khởi động. FPS = 20000 / tổng ms của 20 frame. P95 dùng hạng 19 trên 20 mẫu. Đây không phải GPU execution time hoặc tốc độ phát video. Một lượt mỗi mode, không kết luận ưu thế thống kê khi chênh nhỏ.

## 3. Kết quả micro benchmark

| Phiên | GPU WebGL | Mean ms | Median ms | P95 ms | FPS | Lỗi context / shader |
|---|---|---:|---:|---:|---:|---:|
| [A](run-01/A.json) | RTX | 243,453 | 75,252 | 802,006 | 4,108 | 0 / 0 |
| [B](run-01/B.json) | RTX | 248,292 | 74,284 | 783,628 | 4,028 | 0 / 0 |
| [C](run-01/C.json) | RTX | 247,524 | 77,023 | 811,670 | 4,040 | 0 / 0 |
| D | N/A | — | — | — | — | — |
| [L](run-01/L.json) | RTX | 237,039 | 72,191 | 772,000 | 4,219 | 0 / 0 |
| [Intel DXGI](run-02/Intel.json) | Intel | 337,316 | 139,130 | 984,486 | 2,965 | 0 / 0 |
| [RTX DXGI](run-02/RTX.json) | RTX | 237,467 | 75,036 | 765,087 | 4,211 | 0 / 0 |

Cả hai GPU có cảnh báo trình biên dịch X3595 về phép tính gradient trong vòng lặp có số lần lặp biến đổi. Không ghi nhận mất context hoặc lỗi biên dịch/liên kết. Không chỉnh shader. Chưa kết luận cảnh báo là nguyên nhân chênh lệch ảnh.

| Mean ms mỗi shot | A | B | C | L | Intel DXGI | RTX DXGI | Tăng FPS theo cặp |
|---|---:|---:|---:|---:|---:|---:|---:|
| 01 Close-up | 47,47 | 48,82 | 46,53 | 47,63 | 98,45 | 51,85 | 89,87% |
| 07 Crowd | 775,33 | 795,81 | 787,96 | 757,50 | 972,48 | 753,66 | 29,03% |
| 08 Camera | 47,92 | 51,80 | 50,95 | 47,28 | 108,70 | 47,44 | 129,12% |
| 10 Environment | 103,09 | 96,74 | 104,65 | 95,75 | 169,63 | 96,92 | 75,03% |

Trung bình giảm 29,60% thời gian mỗi frame, tương ứng tăng 42,05% FPS. Shot 07 tốn nhiều thời gian nhất trên cả hai card. Chưa tách được chi phí CPU vẽ Canvas 2D, upload, GPU và JPEG. Không dùng số này dự báo thời gian render 600 frame.

### Telemetry đỉnh trong cửa sổ đo

| Phiên | Số mẫu Windows | 3D PID % | Dedicated PID MiB | Shared PID MiB | NVIDIA toàn GPU % | NVIDIA toàn GPU MiB |
|---|---:|---:|---:|---:|---:|---:|
| A | 45 | 13,76 | 1231,75 | 83,05 | 17 | 1496 |
| B | 46 | 14,09 | 1229,54 | 81,80 | 20 | 1524 |
| C | 46 | 15,22 | 1231,73 | 82,69 | 20 | 1610 |
| L | 44 | 14,51 | 1233,15 | 88,86 | 15 | 1549 |
| Intel | 62 | 94,09 | 0 | 1515,55 | 0 | 241 |
| RTX | 45 | 12,95 | 1231,75 | 82,57 | 11 | 1473 |

Windows Performance Counters theo PID GPU của Chrome và LUID, khoảng 100 ms. Lấy đỉnh từng cột riêng. run-01 tra lại LUID qua run-02 cùng phiên Windows. Shared là bộ nhớ chia sẻ, không phải VRAM riêng. nvidia-smi cách khoảng 150 ms, toàn card gồm cả ứng dụng khác. Cửa sổ telemetry có xen thao tác lưu bốn ảnh PNG, khác với bộ đếm ms. Không dùng telemetry để gán GPU cho WebGL.

## 4. Kiểm tra ảnh

[Ảnh tổng hợp](comparison.jpg) · [Dữ liệu chi tiết](run-02/summary.json). Mỗi ảnh gồm Intel, RTX, trị tuyệt đối hiệu RGB nhân 16. Độ lệch tính trên PNG gốc, không đo trên ảnh phóng đại.

| Ảnh | Pixel khác bất kỳ | Pixel có kênh lệch >8 | MAE RGB /255 | Max /255 |
|---|---:|---:|---:|---:|
| [F030](run-02/compare-30.png) | 37,3835% | 0,45650% | 0,271 | 134 |
| [F390](run-02/compare-390.png) | 60,1770% | 2,40548% | 0,833 | 121 |
| [F450](run-02/compare-450.png) | 53,4474% | 0,20428% | 0,432 | 81 |
| [F570](run-02/compare-570.png) | 38,5275% | 0,26644% | 0,310 | 109 |

- Bốn PNG Intel khớp SHA-256 với preview v1.1 ở cùng frame. Không yêu cầu hash chéo GPU trùng nhau.
- Độ dịch trung bình có dấu từng kênh dưới 0,12 mức màu trên 255. Quan sát ảnh không thấy đảo màu hoặc mất lớp cảnh. Sai khác tập trung ở viền tóc và mặt F030, rìa bóng đám đông và vân gỗ F390, bóng chân và hậu cảnh mờ F450, hàng rào F570.
- DOF vẫn tách chủ thể ở F030 và F450. Không thấy nền chữ nhật đục quanh nhân vật hoặc hạt bụi. Alpha cuối đều 255 nên chưa xác nhận độ chính xác của từng lớp trong suốt trước khi trộn.
- getShaderPrecisionFormat cho cả vertex và fragment trên hai GPU đều báo 23 bit, rangeMin và rangeMax 127 cho HIGH/MEDIUM/LOW_FLOAT. Thông số này không bảo đảm kết quả shader, lọc texture hoặc MSAA giống từng bit.

## 5. Determinism

Mỗi cấu hình lặp dùng một browser mới, giữ cùng context qua ba thứ tự. Tăng dần, giảm dần và xáo trộn seed 20261221 cho thứ tự 90, 510, 30, 270, 570, 390, 450, 210, 150, 325. So từng cặp PNG sau khi giải mã RGBA. JSON lưu cả SHA-256 file và SHA-256 pixel, diffs theo cặp 0–1, 0–2, 1–2. Hai cách đếm số frame khớp cả ba lần cho cùng kết quả.

| Frame | Intel DXGI, pixel khác tối đa | RTX DXGI, pixel khác tối đa | Tỷ lệ RTX | A mặc định trên RTX, pixel khác tối đa | Tỷ lệ A |
|---|---:|---:|---:|---:|---:|
| 30 | 0 | 0 | 0 | 95 | 0,0045814% |
| 90 | 0 | 9 | 0,0004340% | 9 | 0,0004340% |
| 150 | 0 | 0 | 0 | 0 | 0 |
| 210 | 0 | 8 | 0,0003858% | 6 | 0,0002894% |
| 270 | 0 | 1 | 0,0000482% | 1 | 0,0000482% |
| 325 | 0 | 1 | 0,0000482% | 0 | 0 |
| 390 | 0 | 1 | 0,0000482% | 1 | 0,0000482% |
| 450 | 0 | 0 | 0 | 2 | 0,0000965% |
| 510 | 0 | 15 | 0,0007234% | 6 | 0,0002894% |
| 570 | 0 | 0 | 0 | 0 | 0 |

**Intel 10/10 PASS. RTX chọn trực tiếp 4/10, A 3/10 FAIL theo tiêu chí tuyệt đối.** Mức lệch lớn nhất một kênh là 1 ở RTX chọn trực tiếp, 2 ở A. Không tự đặt ngưỡng để chuyển thành PASS. Xem [run-01](run-01/summary.json) và [run-02](run-02/summary.json).

### Khoanh vùng

- [run-03](run-03/summary.json) ghi hash ma trận camera, projection, toàn bộ transform hiển thị, key và pixel card. Hash trạng thái hình học và key khớp ở 10/10. Đọc ngược getImageData trên từng card tạo hiệu ứng quan sát lớn. F030 lệch tới 14,0655%, F090 12,6711%, F210 2,4569%, F270 1,3412%, F390 0,2731%, F570 0,3691%. Chính pixel card đã khác. Không dùng lượt này làm kết quả mặc định.
- [run-04](run-04/summary.json) bỏ đọc ngược card, chỉ băm trạng thái. Camera, transform và key tiếp tục khớp. RTX mặc định về Canvas 2D có sai lệch nhỏ ở F210 0,0002411%, F325 0,0020737%, F390 0,0000482%, F510 0,0001929%, F570 0,0000482%.
- Thử riêng --disable-accelerated-2d-canvas trong hai lượt khoanh vùng, WebGL vẫn xác nhận RTX. Đạt 9/10, riêng F390 lệch 27 pixel (0,0013021%), tối đa 5 mức màu, trong x=329–795 và y=896–1172. Với run-03 các card F390 có dữ liệu RGBA giống nhau. Có bằng chứng đường raster Canvas 2D ảnh hưởng tái lập. Chưa chứng minh nguyên nhân cuối của F390, có thể nằm sau bước tạo card. Không có bằng chứng tích lũy transform, trôi camera hoặc đổi pose. Chưa tách riêng cache GPU, khử răng cưa, shader và trạng thái texture. Không áp dụng cờ thử này vào production.

## 6. Đề xuất vận hành

1. Khi được duyệt, truy vấn lại DXGI, chọn RTX bằng --use-adapter-luid và giữ powerPreference mặc định như phiên RTX đo ở đây. Ghi chuỗi vendor/renderer trước và sau. Dừng nếu sai GPU, mất context hoặc xuất hiện SwiftShader. Không dùng A/B/C để khẳng định GPU nếu chưa đọc WebGL.
2. Tách kết quả RTX khỏi ảnh chuẩn Intel. Dùng cùng adapter và môi trường khi đối chiếu phiên bản. Yêu cầu khớp tuyệt đối trên RTX còn mở. Không đọc getImageData từng card trong lượt đo.
3. Chưa cần sửa Windows. Nếu Chrome không chọn được GPU sau khi truy vấn lại LUID, ngài có thể mở Settings → System → Display → Graphics, thêm Desktop app bằng Browse và chọn `C:\Program Files\Google\Chrome\Application\chrome.exe`. Chọn Options → High performance (NVIDIA GeForce RTX 3060 Laptop GPU) → Save, khởi động lại Chrome rồi xác nhận bằng renderer string. Không chọn node.exe thay cho Chrome. Tùy chọn này có thể ảnh hưởng các phiên Chrome khác.

## 7. File và cách kiểm tra lại

Trong benchmarks/visual-v2, đã tách logic dựng scene từ tools/run_benchmark.mjs sang tools/fixture.mjs để hai runner dùng chung. Vì vậy hash file runner hiện tại khác bản ghi lịch sử. Không cập nhật manifest cũ. 145/145 ảnh gốc khớp hash. Các đầu vào cũ còn lại khớp. Không thay đổi config, story, nguồn engine production, shader hay tập cũ.

File mới trong tools gồm gpu_diagnostics.mjs, gpu_counters.ps1, list_adapters.py và analyze_gpu.py cùng fixture.mjs. diagnostics/gpu chứa báo cáo này, comparison.jpg và run-01 đến run-04. Mỗi thư mục có settings, complete, summary và JSON theo phiên. PNG gốc dùng đối chiếu nằm trong run-01 và run-02. Các lần lặp để trong .cache riêng của mỗi lượt. .gitignore đã có thay đổi từ Phase 2.0, không sửa thêm ở 2.0A.

Chạy từ gốc kho trong PowerShell, dùng tên thư mục chưa có. Mỗi lệnh Node chỉ thực hiện chẩn đoán. Cần Chrome, playwright-core, NumPy và Pillow trong môi trường dự án.

```powershell
$tools = 'benchmarks/visual-v2/tools'
& .venv/Scripts/python.exe "$tools/list_adapters.py"
node "$tools/gpu_diagnostics.mjs" run-05
node "$tools/gpu_diagnostics.mjs" run-06 --pair
node "$tools/gpu_diagnostics.mjs" run-07 --isolate
node "$tools/gpu_diagnostics.mjs" run-08 --passive
& .venv/Scripts/python.exe "$tools/analyze_gpu.py"
```

Không commit, push hoặc triển khai Phase 2.1.
