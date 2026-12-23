# Windows x64
Cài Git Bash, Chrome, Node 24 và Python 3.11. Tại gốc repo chạy
```powershell
py -3.11 -m venv .venv
.venv/Scripts/python.exe -m pip install -r "Stickman Skill/kit/requirements-production.txt"
powershell -NoProfile -ExecutionPolicy RemoteSigned -File scripts/setup.ps1
powershell -NoProfile -ExecutionPolicy RemoteSigned -File scripts/doctor.ps1
```
Setup cài Blender portable đã khóa và npm cục bộ. Chrome sandbox và RTX 3060 Laptop cần cho benchmark V2.5 hiện tại. Nếu bị chặn ps1, dùng cách gọi RemoteSigned cho từng tiến trình như trên.
