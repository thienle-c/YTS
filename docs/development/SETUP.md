# Windows x64
Cài Git Bash, Chrome, Node 24 và Python 3.11. Tại gốc repo chạy
```powershell
py -3.11 -m venv .venv
.venv/Scripts/python.exe -m pip install -r "engine/legacy/kit/requirements-production.txt"
powershell -NoProfile -ExecutionPolicy RemoteSigned -File scripts/setup.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File scripts/doctor.ps1
```
Setup cài Blender portable đã khóa và npm cục bộ. Chrome sandbox và RTX 3060 Laptop cần cho benchmark V2.5 hiện tại. Nếu bị chặn ps1, dùng cách gọi RemoteSigned cho từng tiến trình như trên.

Khôi phục .tools/tts-local, .tools/tts-models và vendor từ bản sao riêng. Dùng .venv-tts/Scripts/python.exe cho Kokoro offline. Kiểm tra scripts/list-episodes.ps1. Không tạo lại secret từ Git.
