"""Create a code-only review kit in a fresh directory under versions/runtime."""
from pathlib import Path
from compare_versions import digest
import json
import shutil
import sys

base=Path(__file__).resolve().parents[1]


def main(name: str) -> None:
    """Copy pure runtime modules, excluding fixture choreography and generated media."""
    parent=(base/"versions/runtime").resolve()
    dest=(parent/name).resolve()
    if dest.parent!=parent or not parent.is_relative_to(base):
        raise ValueError("Invalid package path")
    dest.mkdir(parents=True)
    files={}
    for src in sorted((base/"engine-v2").rglob("*.mjs")):
        if "debug" in src.parts:
            continue
        rel=src.relative_to(base)
        target=dest/rel
        target.parent.mkdir(exist_ok=True,parents=True)
        shutil.copyfile(src,target)
        if digest(target)!=digest(src):
            raise ValueError(rel)
        files[rel.as_posix()]=digest(src)
    (dest/"checksums.json").write_text(json.dumps(files,indent=2)+"\n")
    print(dest,len(files))


if __name__=="__main__":
    main(sys.argv[1])
