"""Smoke projects must be created fresh, outside any existing episode."""
import subprocess
import shutil
import json
import os
from pathlib import Path
import sys

kit=Path('../../Stickman Skill/kit').resolve()
run=(Path('runs')/sys.argv[1]).resolve()
bash=Path(shutil.which('git')).parents[1]/'bin/bash.exe'
os.environ['YTS_PYTHON']=Path(sys.executable).as_posix()
for key in ('WEB','CPU_WEBGL','RESUME','HASH','NODE_PATH','PYTHONPATH'):
    os.environ.pop(key,None)
for project,args in [('install25',['v25','preview','cinematic','delivery']),('legacy',[]),('install2',['v2','balanced'])]:
    dest=run/project
    if dest.exists():raise FileExistsError(dest)
    with (run/(project+'.log')).open('w',encoding='utf8') as log:
        def call(cwd,*cmd):
            subprocess.run(cmd,cwd=cwd,stdout=log,stderr=subprocess.STDOUT,check=True)
        call(run,bash,(kit/'tools/setup.sh').as_posix(),project,*args)
        if project=='install25':
            call(dest,'node','render25.mjs','smoke','test','story','24','1','preview','cinematic','0','procedural')
            result=json.loads((dest/'runs/smoke/test/metrics.json').read_text())
            assert len(result['rows'])==24 and not result['errs']
        else:
            if project=='legacy':call(dest,'node','render.mjs','sample','0')
            call(dest,sys.executable,kit/'tests'/('smoke.py' if project=='legacy' else 'smoke_v2.py'))
        print(project,'PASS',flush=True)
