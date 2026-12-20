#!/usr/bin/env bash
# Encode the approved frames with karaoke, then check the entire timeline.
set -euo pipefail
T="${1:-short}"
F="out/${T// /-}.mp4"
mkdir -p out
test -s work/captions.ass
python - <<'PY'
from pathlib import Path
import json
from PIL import Image
n=json.loads(Path('work/phrases.json').read_text())['frames30']
for i in range(n):
    with Image.open(f'frames/f{i:04d}.jpg') as frame:
        assert frame.size==(1080,1920)
        frame.verify()
assert len(list(Path('frames').glob('f*.jpg')))==n
print('Verified frames:',n)
PY
# Measure stereo before applying a single gain and oversampled peak limiter.
ffmpeg -hide_banner -nostats -i mix_raw.wav -af "pan=stereo|c0=c0|c1=c0,ebur128=peak=true" -f null - 2>work/premaster.log
gain=$(awk '/ I: .* LUFS$/ {i=$2} END {if (i=="") exit 1; print -14-i}' work/premaster.log)
echo "Master gain $gain dB"
ffmpeg -v error -y -i mix_raw.wav -af "pan=stereo|c0=c0|c1=c0,volume=${gain}dB,aresample=192000,alimiter=limit=0.8414:level=false:latency=true,aresample=48000" -c:a pcm_s24le mix.wav
ffmpeg -v error -xerror -y -framerate 30 -i frames/f%04d.jpg -i mix.wav -vf "ass=work/captions.ass" -map 0:v:0 -map 1:a:0 -c:v libx264 -threads 8 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$F"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,nb_frames,width,height,r_frame_rate,sample_rate,channels,duration -of json "$F" | tee out/probe.json
ffmpeg -hide_banner -nostats -xerror -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -af ebur128=peak=true -f null - 2>work/qa.log
tail -16 work/qa.log
ffmpeg -v error -y -i "$F" -vf "fps=1,scale=180:320,tile=7x7" -q:v 2 -frames:v 1 -update 1 out/qa_sheet.jpg
if grep -E 'freeze_start|black_start' work/qa.log; then exit 1; fi
echo "QA: no black or frozen spans. $F"
