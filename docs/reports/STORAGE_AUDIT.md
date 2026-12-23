# Kiểm kê trước di chuyển

178.971 tệp, 47.924.832.113 byte ở lần kiểm kê ban đầu. Kiểm kê theo định danh tệp và SHA-256 ngoài metadata Git chính. So sánh trước và sau phải tính riêng tài liệu mới, biên bản, kiểm thử và Git.

Kiểm tra trùng theo kích thước, SHA-256 và vai trò. Không xóa source, media gốc, model, dependency hay asset vì trùng nội dung. Nhóm chưa xác minh gồm các bộ frame phụ thuộc chẩn đoán, baseline V2, dữ liệu F419, bộ thiếu metrics, cache ứng dụng, audio, installer và Blender. Giữ lại các nhóm này. Danh sách riêng theo đường dẫn, kích thước, extension và hash nằm trong hồ sơ kiểm kê cục bộ.

---

## Archive 2.6

# Storage audit 2026-12-23
171,562 files, 46,950,187,333 bytes. Counts use logical bytes before migration, excluding the audit scratch directory. First matching category wins. Git internals and credential candidates have sizes only.

21,796 equal SHA-256 groups, 56,701 extra copies including empty files. 10,463 basenames with distinct hashes. No automatic deduplication.
5 nested repositories, 0 links, 0 traversal errors.
Local detail in .cache/maintenance/storage-inventory.json. Rows are path, bytes, SHA-256, category, status. Duplicate and basename groups index those rows from zero.

| Category | Files | Bytes |
|---|---:|---:|
| A Engine | 6170 | 698,573,371 |
| B Pipeline | 40 | 187,965 |
| C Episodes | 1012 | 249,905,818 |
| D Blender | 13 | 12,993,984 |
| E Generated | 2453 | 1,222,830,947 |
| F Shared | 4262 | 3,465,257,601 |
| G Video | 108 | 834,425,827 |
| H Benchmark video | 232 | 1,575,694,195 |
| I Frames | 61820 | 18,297,152,331 |
| J Audio | 1245 | 768,414,385 |
| K Models | 24 | 477,834,066 |
| L Dependencies | 62038 | 12,708,754,281 |
| M Caches and Git | 31954 | 6,625,954,993 |
| N Logs | 93 | 11,764,942 |
| O Docs | 93 | 431,015 |
| Q Unknown | 5 | 11,612 |

| Root entry | Files | Bytes |
|---|---:|---:|
| (root files) | 10 | 16,632,881 |
| .git | 1504 | 281,174,878 |
| .tools | 5984 | 938,614,447 |
| .venv | 8974 | 904,985,036 |
| .venv-tts | 50774 | 8,042,608,118 |
| Stickman Skill | 89 | 3,336,057 |
| animation-engine | 6257 | 970,115,144 |
| assets | 141 | 39,086,644 |
| benchmarks | 81394 | 26,878,497,430 |
| bucket-war | 1676 | 644,596,925 |
| emu-war | 1730 | 424,008,156 |
| liechtenstein-81 | 1665 | 447,658,333 |
| motion-skills | 154 | 4,150,224 |
| napoleon-bunnies | 1358 | 399,537,223 |
| out | 15 | 20,738,975 |
| pig-war | 1571 | 483,270,573 |
| pig-war-modeB | 77 | 64,722,079 |
| scripts | 5 | 5,027 |
| sergeant-stubby | 2093 | 536,911,178 |
| stickman-video-director | 3384 | 3,490,327,582 |
| tools | 9 | 32,915 |
| tts-local | 1006 | 1,414,181,143 |
| tts-models | 14 | 476,587,104 |
| wojtek-bear | 1678 | 468,409,261 |

## Top 50
| Relative path | Bytes | Git |
|---|---:|---|
| .venv-tts/Lib/site-packages/torch/lib/dnnl.lib | 2,325,850,314 | ignored |
| stickman-video-director/.git/objects/pack/pack-1fe40545d49b2e570dbb5933924747ba32b99aaf.pack | 1,008,555,251 | ignored |
| stickman-video-director/.git/objects/pack/pack-8ad03a08520ec67921ff115e909208246bf483af.pack | 1,008,546,265 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/torch_cuda.dll | 762,439,168 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/cublasLt64_12.dll | 531,812,352 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/cudnn_engines_precompiled64_9.dll | 513,926,688 | ignored |
| benchmarks/visual-v2.5/runs/r01/blender.zip | 400,100,678 | ignored |
| tts-models/kokoro/kokoro-v1_0.pth | 327,212,226 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/cusparse64_12.dll | 287,642,112 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/cudnn_adv64_9.dll | 282,445,872 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/cufft64_11.dll | 277,351,424 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/torch_cpu.dll | 256,087,552 | ignored |
| benchmarks/visual-v2.5/explainer/research/upstream/.git/objects/pack/pack-1ec384012cce7e6d6610a283b5eb6f06a24ad941.pack | 204,426,969 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/libprotoc.lib | 156,733,490 | ignored |
| tts-models/asr/model.bin | 145,216,508 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/cusolver64_11.dll | 138,290,688 | ignored |
| animation-engine/.git/objects/pack/pack-a8c19aeabb153d4791075e6e83a6c97a5ea45e69.pack | 136,144,638 | ignored |
| animation-engine/.git/objects/pack/pack-c2586699f477c3b3ec8d48310ecd76ba8c72aea1.pack | 135,829,094 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/cudnn_ops64_9.dll | 126,508,576 | ignored |
| .venv/Lib/site-packages/llvmlite/binding/llvmlite.dll | 120,369,664 | ignored |
| .venv-tts/Lib/site-packages/llvmlite/binding/llvmlite.dll | 120,369,664 | ignored |
| benchmarks/visual-v2/versions/pilot/runtime/clean/env/Lib/site-packages/llvmlite/binding/llvmlite.dll | 120,369,664 | ignored |
| .tools/blender/4.5.3/blender.pdb | 119,721,984 | ignored |
| benchmarks/visual-v2.5/runs/r01/blender-4.5.3-windows-x64/blender.pdb | 119,721,984 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/libprotobuf.lib | 114,971,092 | ignored |
| .venv/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe | 105,423,872 | ignored |
| .venv/Scripts/ffmpeg.exe | 105,423,872 | ignored |
| .venv-tts/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe | 105,423,872 | ignored |
| animation-engine/.venv/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe | 105,423,872 | ignored |
| benchmarks/visual-v2/versions/pilot/runtime/clean/env/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe | 105,423,872 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/cublas64_12.dll | 104,883,712 | ignored |
| .venv/Lib/site-packages/playwright/driver/node.exe | 100,523,336 | ignored |
| benchmarks/visual-v2/versions/pilot/runtime/clean/env/Lib/site-packages/playwright/driver/node.exe | 100,523,336 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/kineto.lib | 99,073,480 | ignored |
| .tools/blender/4.5.3/blender.exe | 96,020,624 | ignored |
| benchmarks/visual-v2.5/runs/r01/blender-4.5.3-windows-x64/blender.exe | 96,020,624 | ignored |
| .venv/Lib/site-packages/cv2/cv2.pyd | 90,479,616 | ignored |
| animation-engine/.venv/Lib/site-packages/cv2/cv2.pyd | 90,479,616 | ignored |
| benchmarks/visual-v2/versions/pilot/runtime/clean/env/Lib/site-packages/cv2/cv2.pyd | 90,479,616 | ignored |
| stickman-video-director/.git/objects/pack/pack-1a06bc86dabadeca1a6d0900d77072696eeb3204.pack | 89,876,167 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/cusolverMg64_11.dll | 84,664,320 | ignored |
| benchmarks/visual-v2/versions/v2.9-integrated/rc4/runtime/probe/node_modules/@ffprobe-installer/win32-x64/ffprobe.exe | 80,995,328 | ignored |
| benchmarks/visual-v2.5/node_modules/@ffprobe-installer/win32-x64/ffprobe.exe | 80,995,328 | ignored |
| .venv-tts/Lib/site-packages/ctranslate2/ctranslate2.dll | 66,382,336 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/curand64_10.dll | 63,279,104 | ignored |
| .venv-tts/Lib/site-packages/torch/lib/cudnn_heuristic64_9.dll | 56,823,328 | ignored |
| .tools/blender/4.5.3/blender.shared/avcodec-61.dll | 50,497,024 | ignored |
| benchmarks/visual-v2.5/runs/r01/blender-4.5.3-windows-x64/blender.shared/avcodec-61.dll | 50,497,024 | ignored |
| animation-engine/.git/objects/pack/pack-ff5beca7b69bac938ca63c85116780d5ca51e3bd.pack | 49,593,600 | ignored |
| animation-engine/.git/objects/pack/pack-c3acbbc8872cd6043177012237adad9e23f7164b.pack | 49,593,574 | ignored |

## Episode copies
Preserve all historical scripts and engine variants. Different hashes indicate drift, not permission to replace. Older per-episode setup and render copies are not the canonical entry points.
| Folder | local web files | different from matching kit engine/tool basename |
|---|---:|---:|
| bucket-war | 10 | 6 |
| emu-war | 9 | 4 |
| liechtenstein-81 | 10 | 10 |
| napoleon-bunnies | 9 | 4 |
| pig-war | 10 | 9 |
| pig-war-modeB | 0 | 1 |
| sergeant-stubby | 10 | 9 |
| wojtek-bear | 10 | 6 |

Generated press GLBs and smoke frames can be rebuilt from scripts. Preserve reference outputs, hand-edited art, archive ZIPs, narration, models and unknown inputs. No claim of byte-identical regeneration. Dependencies and cloned research trees are isolated. No credentials or local inventory in Git.
