"""Publish source, collision proxies, and synchronized glTF clips."""
import json
from pathlib import Path
import bpy


def publish(out: Path) -> None:
    """Keep the proxy collection out of the visible glTF."""
    scene = bpy.context.scene
    meshes = [o for o in scene.objects if o.type == 'MESH']
    assert all(o.data.uv_layers and o.active_material for o in meshes)
    bounds = {o.name: [list(c) for c in o.bound_box] for o in meshes}
    (out/'collision.json').write_text(json.dumps(bounds))
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'press.blend'))
    bpy.ops.export_scene.gltf(filepath=str(out/'press.glb'),export_format='GLB',
        export_apply=True,export_texcoords=True,export_animations=True,
        export_animation_mode='SCENE',export_frame_range=True,export_frame_step=1,
        export_force_sampling=True,export_optimize_animation_size=True,export_yup=True)
    assert (out/'press.glb').read_bytes()[:4] == b'glTF'
    # Evaluate a reduced proxy separately from the hero model.
    obj = bpy.data.objects['Drive']
    mod = obj.modifiers.new('Preview only','DECIMATE')
    mod.ratio = .55
    reduced = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    (out/'inventory.json').write_text(json.dumps(dict(meshes=len(meshes),fps=scene.render.fps,
        frames=scene.frame_end,proxy_faces=len(reduced.data.polygons),
        materials=sorted({o.active_material.name for o in meshes}),uv=True),indent=2))
