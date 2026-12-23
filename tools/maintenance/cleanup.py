"""Manual cleanup of project bytecode and reviewed, completed frame sets."""
import argparse
import ctypes
import importlib.util
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import time
from storage_report import digest

LOG = Path('.cache/maintenance/fs261')
BENCH = 'benchmarks/visual-v2.5/'
LEGACY = {'episodes/'+s for s in ('emu-war','pig-war','wojtek-bear','napoleon-bunnies')}


def internal(path):
    if path.is_absolute() or '..' in path.parts or ':' in str(path):
        return False
    for part in (path, *path.parents):
        st = part.lstat()
        if stat.S_ISLNK(st.st_mode) or getattr(st,'st_file_attributes',0) & 1024:
            return False
        if part != Path('.') and (part/'.git').exists():
            return False
    return path.resolve().is_relative_to(Path.cwd())


def exclusive(path):
    if os.name != 'nt':
        return False
    api = ctypes.windll.kernel32
    api.CreateFileW.restype = ctypes.c_void_p
    handle = api.CreateFileW(str(path.resolve()), 0x80000000, 0, None, 3, 0, None)
    if handle in (None, ctypes.c_void_p(-1).value):
        return False
    api.CloseHandle(ctypes.c_void_p(handle))
    return True


def candidate(path, source, category, tracked, proof=''):
    if not internal(path) or not internal(source) or path.as_posix().casefold() in tracked:
        return
    s = path.lstat()
    if not stat.S_ISREG(s.st_mode) or s.st_nlink != 1 or not source.is_file():
        return
    return dict(path=path.as_posix(), category=category, size=s.st_size,
                reason='Python import' if category=='Cache' else 'Reviewed completed render',
                identity=[s.st_dev,s.st_ino,s.st_mtime_ns], sha=digest(path),
                source=source.as_posix(), sourceHash=digest(source), proof=proof,
                protected=False, referenced=False, status='planned', failure='')


def frames(folder, item, tracked):
    base = Path(folder)
    legacy = folder in LEGACY
    test = re.fullmatch(BENCH+r'runs/fs261(pre|post)/demo',folder)
    if not (legacy or test or re.fullmatch(BENCH+r'(runs/r01/(turn|actionsB|face|physics|lift|handoffB|sequenceB|camera|stress|directorLab|lightingLock|dispatch60|reference60|lights)|explainer/runs/e01/(A|B2|C2|D2|library2))',folder)):
        return
    video = Path(item['video'])
    src = base/'render.mjs' if legacy else Path(BENCH+'render.mjs')
    if not internal(base) or not internal(src) or not internal(video):
        return
    if digest(video)!=item['videoHash'] or digest(src)!=item['sourceHash']:
        return
    if any((base/name).exists() for name in ('resume','.resume','render.lock','.lock')):
        return
    n = item['count']
    if legacy:
        if video != base/'out'/(base.name+'.mp4') or not all((base/f).is_file() for f in ('web/story.js','web/lib/three.module.js','work/phrases.json')):
            return
        if json.loads((base/'work/phrases.json').read_text(encoding='utf-8-sig'))['frames30']!=n:
            return
    if test:
        if video!=base/'metrics.json' or json.loads(video.read_text())['errs']:
            return
    elif video.suffix!='.mp4' or video.stat().st_size < 1024:
        return
    hashes = item.get('hashes',[])
    if len(hashes)!=n:
        return
    keep = set(item['keep']) | {0,n-1}
    if legacy:
        keep.update(range(n//2,n))
    files = sorted((base/'frames').glob('f[0-9][0-9][0-9][0-9].jpg'))
    if len(files)!=n:
        return
    if not test:
        import imageio_ffmpeg
        probe = next(Path(BENCH).glob('node_modules/@ffprobe-installer/*/ffprobe.exe'),None)
        if not probe:
            return
        info = subprocess.run([probe,'-v','error','-select_streams','v:0',
                               '-show_entries','stream=nb_frames','-of','csv=p=0',video],
                              capture_output=True,text=True)
        if info.returncode or info.stdout.strip()!=str(n):
            return
        if subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-nostdin','-v','error',
                           '-xerror','-i',video,'-f','null','-']).returncode:
            return
    batch = []
    for index, expected in enumerate(hashes):
        path = base/'frames'/f'f{index:04}.jpg'
        if not path.is_file():
            return
        row = candidate(path,src,'Frames' if legacy else 'Benchmarks',tracked,item['videoHash'])
        if not row or row['sha']!=expected:
            return
        if index not in keep:
            batch.append(row)
    yield from batch


def discover(tracked):
    for parent in ('engine','pipeline','tools','scripts','tests'):
        for path in Path(parent).rglob('__pycache__/*.pyc'):
            if not internal(path) or not re.fullmatch(r'.+\.cpython-\d+\.pyc',path.name):
                continue
            source = path.parent.parent/(path.name.rsplit('.',2)[0]+'.py')
            if source.is_file() and path.read_bytes()[:4]==importlib.util.MAGIC_NUMBER:
                row = candidate(path,source,'Cache',tracked)
                if row:
                    yield row
    receipt = LOG/'qualified.json'
    if receipt.exists():
        for folder,item in json.loads(receipt.read_text()).items():
            yield from frames(folder,item,tracked)


def main(args):
    parser = argparse.ArgumentParser(allow_abbrev=False)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('-Apply',action='store_true')
    mode.add_argument('-DryRun',action='store_true')
    parser.add_argument('-Episode', type=int)
    groups = ('Safe','Cache','Frames','Benchmarks','Duplicates')
    for key in groups:
        parser.add_argument('-'+key,action='store_true')
    opts = parser.parse_args(args)
    selected = {k for k in groups if getattr(opts,k)}
    if opts.Apply and not selected:
        parser.error('Choose -Safe or a category')
    LOG.mkdir(exist_ok=True,parents=True)
    if not internal(LOG):
        raise SystemExit('Unsafe destination')
    tracked = set(subprocess.check_output(['git','ls-files','-z']).decode().casefold().split('\0'))
    rows = [] if opts.Episode is not None else list(discover(tracked))
    seen = set()
    for row in rows:
        row['duplicate'] = row['sha'] in seen
        seen.add(row['sha'])
    rows = [x for x in rows if not selected or 'Safe' in selected or x['category'] in selected
            or ('Duplicates' in selected and x['duplicate'])]
    plan = LOG/'plan-clean.json'
    if not opts.Apply:
        plan.write_text(json.dumps(rows))
        print('Dry run',len(rows),sum(x['size'] for x in rows),'bytes',plan)
        return
    old = {x['path']:x for x in json.loads(plan.read_text())}
    output = LOG/f'deleted-{time.time_ns()}.json'
    with output.open('x') as log:
        log.write('[')
        for i,row in enumerate(rows):
            p = Path(row['path'])
            try:
                fresh = candidate(p,Path(row['source']),row['category'],tracked,row['proof'])
                if old.get(row['path'])!=row or fresh!=dict_without_duplicate(row) or not exclusive(p):
                    raise ValueError('Changed, locked or not planned')
                p.unlink()
                row['status']='deleted'
            except (OSError,ValueError) as err:
                row.update(status='skipped',failure=str(err))
            log.write((',' if i else '')+json.dumps(row))
            log.flush()
        log.write(']')
    done = [x for x in rows if x['status']=='deleted']
    print('Deleted',len(done),sum(x['size'] for x in done),'bytes, skipped',len(rows)-len(done),output)


def dict_without_duplicate(row):
    return {k:v for k,v in row.items() if k!='duplicate'}
