"""Write SHA-256 receipts for deliverables and their sources, not local toolchains."""
from pathlib import Path
import hashlib
import json
import sys
import subprocess

base=Path.cwd()
kit=(base/'../../Stickman Skill/kit').resolve()
repo=kit.parents[1]
run=base/'runs'/sys.argv[1]
if run.resolve().parent!=base/'runs':
    raise ValueError('invalid run')
files=[p for p in base.iterdir() if p.is_file() and p.suffix in {'.md','.py','.mjs','.json','.ps1'}]
files.extend((base/'docs').glob('*.md'))
files.extend((base/'tools/blender').glob('*.py'))
files.extend(p for p in (repo/'engine/v25').rglob('*') if p.is_file() and p.suffix in {'.mjs','.py','.ps1'})
files.extend((kit/'tools' if n=='setup.sh' else repo/'pipeline')/n for n in ['setup.sh','finish_video.py','pycaps_frames.py','video_qa.py'])
files.extend(run.glob('*.json'))
files.extend(run/n for n in ['delivery.glb','delivery.blend','delivery/words.json','delivery/work/PLAN.md','profile/gpu.json'])
files.extend((run/'f419').glob('*'))
files.extend((run/'delivery/work').glob('*.json'))
files.extend((run/'review').glob('*.webp'))
files.extend((run/'delivery/out').glob('*.jpg'))
files.extend(run.glob('*/metrics.json'))
files.extend([kit/'v2/engine-v2/rig/grasp.mjs',base/'.gitignore'])
videos=json.loads((run/'videos.json').read_text())


def sha(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


for path in [*(run/'review').glob('*.mp4'),*(run/'delivery/out').glob('*.mp4')]:
    assert sha(path)==videos[path.name]['sha256'],path
    files.append(path)
for name,cmd in [('status.txt',['status','-sb','-uall']),('diff-stat.txt',['diff','--stat'])]:
    dst=run/name
    dst.write_bytes(subprocess.check_output(['git',*cmd],cwd=repo))
    files.append(dst)
receipt=run/'manifest.sha256'
receipt.write_text(''.join(f'{sha(p)}  {p.relative_to(repo).as_posix()}\n' for p in sorted(set(files))),encoding='utf8')
for line in receipt.read_text(encoding='utf8').splitlines():
    checksum,name=line.split('  ',1)
    assert sha(repo/name)==checksum
print(len(files),'files checked',len(videos),'videos')
