"""Minute Twist CLI. Resolve paths from this file and keep legacy episodes read only."""
from pathlib import Path
import argparse
import json
import hashlib
import os
import re
import shutil
import subprocess
import sys

sys.stdout.reconfigure(encoding='utf-8')
root = Path(__file__).resolve().parents[2]
os.chdir(root)
sys.path.insert(0, str(root/'pipeline'))
bench = root/'benchmarks/visual-v2.5'
episodes = root/'episodes'
read = lambda f: json.loads(f.read_text(encoding='utf-8-sig'))
cfg = read(root/'config/project.json')
run = lambda *args, **kw: subprocess.run(args, check=True, **kw)
if sys.argv[1:2]==['cleanup']:
    sys.dont_write_bytecode = True
    from cleanup import main
    main(sys.argv[2:])
    sys.exit()
parser = argparse.ArgumentParser()
parser.add_argument('action', choices='doctor setup test list-episodes new-episode preview render qa export cleanup'.split())
parser.add_argument('-Number', '-Episode', type=int, default=0)
parser.add_argument('-Slug', default='')
parser.add_argument('-Platform', choices=['youtube','facebook'],default='youtube')
parser.add_argument('-DryRun',action='store_true')
a = parser.parse_args()
action = a.action
ps = ['powershell.exe','-NoProfile','-ExecutionPolicy','RemoteSigned','-File']
if action=='setup':
    run(*ps,'scripts/setup-blender.ps1')
    run('npm.cmd','install','--prefix',bench,'--ignore-scripts','--no-audit','--no-fund')
    sys.exit()
if action=='doctor':
    import imageio_ffmpeg
    import importlib.util
    for cmd in ['node','git',sys.executable]:
        run(cmd,'--version')
    print('Free GiB',shutil.disk_usage(root).free//2**30,'API env present',bool(os.getenv('ELEVENLABS_API_KEY')))
    print('Production',cfg['default'])
    run(imageio_ffmpeg.get_ffmpeg_exe(),'-version',stdout=subprocess.DEVNULL)
    run(next(bench.glob('node_modules/@ffprobe-installer/*/ffprobe.exe')),'-version',stdout=subprocess.DEVNULL)
    run('node','-e',"for(const p of ['playwright-core','three'])console.log(require.resolve(p))",cwd=bench)
    for dep in ['numpy','PIL','pycaps','playwright']:
        if not importlib.util.find_spec(dep):raise SystemExit('Missing '+dep)
    if not (Path(os.environ['ProgramFiles'])/'Google/Chrome/Application/chrome.exe').exists():raise SystemExit('Missing Chrome')
    run(*ps,'scripts/verify-blender.ps1')
    run(sys.executable,'engine/v25/runner/list_adapters.py')
elif action=='test':
    run('node','--test','test.mjs','../visual-v2/tests/*.test.mjs','explainer/tests.mjs',cwd=bench)
    run(sys.executable,'test_time.py',cwd=bench)
elif action=='list-episodes':
    for f in episodes.glob('*/episode.json'):
        m=read(f)
        folder=f.parent
        outputs=m['output'] if isinstance(m['output'],list) else [str(folder/m['output'])]
        print(m['id'],m['slug'],m['title'],m['status'],folder.relative_to(root),m['engine'],
              'script=',(folder/'script.txt').is_file(),'master=',any(Path(x).is_file() for x in outputs))
else:
    if not 1<=a.Number<=999:raise SystemExit('Specify -Episode or -Number 1..999')
    prefix=f'{a.Number:03}-'
    matches=list(episodes.glob(prefix+'*'))
    if action=='new-episode':
        if matches or (episodes/a.Slug).exists() or not re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*',a.Slug):raise SystemExit('Existing number or invalid slug')
        folder=episodes/(prefix+a.Slug)
        folder.mkdir()
        for sub in 'work scene assets audio preview output metadata research script'.split():(folder/sub).mkdir()
        meta=dict(id=folder.name,title=a.Slug.replace('-',' ').title(),slug=a.Slug,status='draft',language='en',
                  **cfg['default'],voice='approval-required',assets=[],output='output/master.mp4',sources=[],production_date=None,published_url=None)
        (folder/'episode.json').write_text(json.dumps(meta,indent=2))
        print(folder.relative_to(root))
        sys.exit()
    if len(matches)!=1:raise SystemExit('Unknown production episode')
    os.chdir(matches[0])
    meta=read(Path('episode.json'))
    def approval(name, paths):
        receipt=Path('metadata')/(name+'.json')
        if not receipt.exists():raise SystemExit('Approval required: '+name)
        data=read(receipt)
        if data.get('approved') is not True or any(data.get('sha256',{}).get(p)!=hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in paths):
            raise SystemExit('Approval stale: '+name)
    approval('gate1',['script.txt','work/FACT_CHECK.md'])
    approval('voice',['audio/voice.mp3'])
    if action!='preview':approval('gate2',['preview/contact.jpg','work/PLAN.md','work/phrases.json','scene/story.js','episode.json'])
    if action in ['preview','render']:
        entry=Path('scene')/(action+'.mjs')
        if not entry.exists():raise SystemExit('Prepare the episode-specific scene adapter first: '+str(entry))
        run('node',entry)
        if action=='render':print('Frame bytes for review:',sum(f.stat().st_size for f in Path('frames').glob('*') if f.is_file()))
    else:
        import video_qa as qa
        import imageio_ffmpeg
        video=Path('output/master.mp4')
        timing=read(Path('work/phrases.json'))
        Path('out').mkdir(exist_ok=True)
        qa.verify([imageio_ffmpeg.get_ffmpeg_exe(),'-nostdin','-y'],video,qa.timebase(timing)[1],timing)
        if action=='export':
            dest=root/'exports'/a.Platform
            dest.mkdir(parents=True,exist_ok=True)
            with video.open('rb') as src,(dest/(prefix+'master.mp4')).open('xb') as dst:shutil.copyfileobj(src,dst)
