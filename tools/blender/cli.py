"""CLI inside Blender. Use run-blender.ps1 with --python and a fresh output folder."""
from pathlib import Path
import argparse
import json
import time
import sys
import bpy

sys.path.insert(0, str(Path(__file__).parent))
parser = argparse.ArgumentParser()
parser.add_argument('task', choices=['build','EEVEE','CPU','CUDA','OPTIX','thumb'])
parser.add_argument('out', type=Path)
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
out = args.out.resolve()
if args.task == 'build':
    out.mkdir(parents=True, exist_ok=False)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    from generators.press import build
    from exporters.publish import publish
    build()
    publish(out)
else:
    task = args.task
    image = out/(task+'.png')
    if image.exists():
        raise FileExistsError(image)
    bpy.ops.wm.open_mainfile(filepath=str(out/'press.blend'),load_ui=False)
    scene = bpy.context.scene
    scene.frame_set(121)
    scene.render.resolution_x,scene.render.resolution_y = (270,480) if task=='thumb' else (540,960)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = str(image)
    devices = []
    if task in ('EEVEE','thumb'):
        scene.render.engine = 'BLENDER_EEVEE_NEXT'
        scene.eevee.taa_render_samples = 8
    else:
        scene.render.engine = 'CYCLES'
        scene.cycles.samples = 8
        scene.cycles.use_denoising = False
        scene.cycles.use_adaptive_sampling = False
        scene.cycles.device = 'CPU'
        if task != 'CPU':
            prefs = bpy.context.preferences.addons['cycles'].preferences
            prefs.compute_device_type = task
            prefs.get_devices_for_type(task)
            for d in prefs.devices:
                d.use = d.type == task and 'RTX 3060' in d.name
                if d.use:
                    devices.append([d.name,d.type])
            if not devices:
                raise RuntimeError('Unavailable '+task)
            scene.cycles.device = 'GPU'
    start = time.perf_counter()
    bpy.ops.render.render(write_still=True)
    elapsed = time.perf_counter()-start
    assert image.stat().st_size>1000
    stats = dict(engine=scene.render.engine,devices=devices,seconds=elapsed,samples=8)
    if task in ('EEVEE','thumb'):
        try:
            import gpu
            stats['platform'] = gpu.platform.renderer_get()
        except (RuntimeError, SystemError) as exc:
            stats['platform'] = str(exc)
    (out/(task+'.json')).write_text(json.dumps(stats,indent=2))
    print(stats)
