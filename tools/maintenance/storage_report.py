"""Measure logical bytes once per file identity, without following reparse points."""
import argparse
from collections import Counter, defaultdict
import hashlib
import json
import os
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[2]


def digest(path):
    with open(path, 'rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def scan(folder):
    for entry in os.scandir(folder):
        st = entry.stat(follow_symlinks=False)
        if entry.is_symlink() or getattr(st, 'st_file_attributes', 0) & 1024:
            continue
        if entry.is_dir():
            yield from scan(entry.path)
        elif entry.is_file():
            yield Path(entry.path), os.stat(entry.path)


def report(full=False):
    seen, folders, extensions = set(), Counter(), Counter()
    hashes, names = defaultdict(list), defaultdict(set)
    sizes = {}
    for path, st in scan('.'):
        key = (st.st_dev, st.st_ino)
        if key in seen:
            continue
        seen.add(key)
        n = st.st_size
        sizes[path.as_posix()] = n
        extensions[path.suffix.lower()] += n
        for parent in path.parents:
            folders[parent.as_posix()] += n
        if full and path.parts[0] != '.git':
            h = digest(path)
            hashes[h].append(path.as_posix())
            names[path.name.casefold()].add(h)
    return dict(files=len(seen), bytes=folders['.'], free=shutil.disk_usage('.').free,
                folders=folders.most_common(31), extensions=extensions,
                largest=sorted(sizes.items(), key=lambda pair: -pair[1])[:100],
                duplicates=[group for group in hashes.values() if len(group)>1],
                nameConflicts=[k for k,v in names.items() if len(v)>1], sizes=sizes)


if __name__ == '__main__':
    os.chdir(ROOT)
    parser = argparse.ArgumentParser()
    parser.add_argument('-Full', action='store_true')
    result = report(parser.parse_args().Full)
    dest = Path('.cache/maintenance/storage.json')
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(result), encoding='utf8')
    print(result['files'], 'files, bytes', result['bytes'], 'free', result['free'], dest)
    for folder, size in result['folders'][1:21]:
        print(size, folder)
