"""Exercise cleanup in isolated worktrees with disposable synthetic data."""
import contextlib
import json
import os
from pathlib import Path
import py_compile
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools/maintenance'))
import cleanup as c


class Cleanup(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.enterContext(contextlib.chdir(tmp.name))
        subprocess.run(['git','init','-q'],check=True)
        source = Path('engine/tên file.py')
        source.parent.mkdir()
        source.write_text('x=1')
        self.file = Path(py_compile.compile(str(source)))
        self.enterContext(patch.object(c,'exclusive',return_value=True))

    def test_unicode_default_and_repeat(self):
        c.main([])
        self.assertTrue(self.file.exists())
        c.main(['-Apply','-Safe'])
        self.assertFalse(self.file.exists())
        c.main(['-Apply','-Safe'])

    def test_change(self):
        c.main([])
        with self.file.open('ab') as f:
            f.write(b'changed')
        c.main(['-Apply','-Cache'])
        self.assertTrue(self.file.exists())

    def test_tracked(self):
        subprocess.run(['git','add','-f',self.file],check=True)
        c.main([])
        c.main(['-Apply','-Safe'])
        self.assertTrue(self.file.exists())

    def test_protected(self):
        files = [self.file.parent/(str(i)+name) for i in (1,2)
                 for name in ('voice.mp3','model.pth','story.js','master.mp4')]
        for path in files:
            path.write_bytes(b'identical')
        c.main([])
        c.main(['-Apply','-Safe'])
        self.assertTrue(all(p.exists() for p in files))

    def test_link(self):
        link = self.file.parent/'link.pyc'
        try:
            link.symlink_to(Path(sys.executable))
        except OSError:
            with patch.object(Path,'lstat',return_value=os.stat_result((0o120777,)*10)):
                self.assertFalse(c.internal(link))
            return
        self.assertFalse(c.internal(link))

    def test_corrupt_or_incomplete(self):
        base = Path('episodes/emu-war')
        for name in ('render.mjs','out/emu-war.mp4','web/story.js','web/lib/three.module.js','work/phrases.json'):
            p = base/name
            p.parent.mkdir(parents=True,exist_ok=True)
            p.write_text('{"frames30":3}')
        video = base/'out/emu-war.mp4'
        item = dict(video=str(video),sourceHash=c.digest(base/'render.mjs'),count=3,
                    videoHash=c.digest(video),keep=[],hashes=['x']*3)
        video.write_bytes(b'corrupted')
        self.assertFalse(list(c.frames(base.as_posix(),item,set())))
        video.write_bytes(b'x'*2048)
        item.update(videoHash=c.digest(video))
        self.assertFalse(list(c.frames(base.as_posix(),item,set())))
