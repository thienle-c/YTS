# Blender và GLB

[Blender 4.5.3 LTS portable - setup, CLI, test GLB, benchmark RTX 3060, press03](BLENDER_LOCAL.md)

## Baseline r01

Blender portable 4.5.3 LTS chính thức ở thư mục run. Kiểm SHA-256 zip với blender-4.5.3.sha256 từ download.blender.org, xác minh 6b657c8bdd3a7b65b07b9e1ae17eb4be7dd4aa23121da7f3d3354fc2551330a7. Đã chạy background với factory startup và kiểm tra bpy.ops.export_scene.gltf. Không cài vào Windows.

1. models.mjs định nghĩa 18 asset gốc bằng khối cơ bản, màu và kích thước theo mét. Bao gồm tàu hơi nước, ray, cầu, thùng, hộp thư, xe, máy phân loại, băng tải, bánh răng, cần gạt, con lắc, đồng hồ, sách, thư, nhà, cây, đá và đèn.
2. tools/blender/generate_assets.py ánh xạ xyz sang x,−z,y, đặt pivot tại origin nhóm, thêm node socket, bevel cạnh, đổi sRGB sang tuyến tính và tạo bảng vật liệu. Keyframe từng bước 60 Hz cho gear, lever và pendulum. Cùng file biên dịch xuất [blend](../runs/r01/delivery.blend), [GLB](../runs/r01/delivery.glb), [manifest](../runs/r01/assets.json) và proxy AABB. Source hình học dùng chung cho đường procedural.
3. art.mjs dùng GLTFLoader Three 0.160.0. Đã kiểm tra loader đọc ba clip, nhận đủ nhóm, socket, kích thước khớp trong 0,002 m, có thuộc tính normal. Không có texture ngoài, vật liệu trong suốt hoặc UV bắt buộc. Không kiểm mọi hướng pháp tuyến từng tam giác. Renderer gộp hình theo tên, dùng vertex color và toon, có bóng. Điều khiển máy theo giây bằng code ở runtime để seek tùy ý. Clip lưu trong GLB chưa được chứng thực round trip bằng mixer.
4. So sánh [procedural và GLB](../runs/r01/review/prop.mp4). Với vật nhỏ, phần cải thiện nhờ bevel khó thấy ở màn hình điện thoại. LOD mesh tự động và collision mesh chi tiết chưa hoàn thiện. Chưa kiểm bit-identical GLB qua nhiều phiên Blender.

Xem lệnh tái tạo trong [hướng dẫn](PRODUCTION_GUIDE_V25.md). Không phát hành Blender kèm engine. npm dùng three, playwright-core và ffprobe installer. Không dùng mô hình tải từ kho bên ngoài.
