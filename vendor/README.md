# Kho Git độc lập

Xem config/vendor-manifest.json để lấy URL, SHA và giấy phép. Với hai kho MIT, trên máy mới dùng git clone <url> vendor/<name> rồi git -C vendor/<name> switch --detach <sha>. Kiểm tra git status và git fsck trước khi dùng.

animation-engine có origin trỏ về chính YTS, giấy phép chưa xác minh và thay đổi riêng. Khôi phục từ bản sao riêng đầy đủ .git và working tree. Không giả định clone YTS sẽ lấy được kho này. Giữ môi trường cũ. Nếu launcher bị lỗi sau khi chuyển, tạo venv mới ở vị trí khác, cài từ .cache/maintenance/fs261/vendor-deps.txt bằng python -m pip install -r và kiểm tra import numpy, moderngl, cv2. Không đưa vendor hay môi trường lên Git YTS.
