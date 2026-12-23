"""Probe the current background process without saving preferences."""
import json
import sys
import bpy

assert '.'.join(map(str, bpy.app.version)) == sys.argv[-1]
assert bpy.app.background and bpy.ops.export_scene.gltf.get_rna_type()
prefs = bpy.context.preferences.addons['cycles'].preferences
devices = {}
for api in ('CUDA', 'OPTIX'):
    try:
        devices[api] = [(d.name, d.type) for d in prefs.get_devices_for_type(api)]
    except (RuntimeError, TypeError) as exc:
        devices[api] = str(exc)
# Static RNA enum_items may omit dynamically registered Cycles.
render = bpy.context.scene.render
original = render.engine
engines = []
try:
    for engine in ('BLENDER_EEVEE_NEXT', 'CYCLES'):
        render.engine = engine
        engines.append(render.engine)
finally:
    render.engine = original
print(json.dumps(dict(blender=bpy.app.version_string, python=sys.version, exe=bpy.app.binary_path,
                      devices=devices, engines=engines)))
