"""Blender background compiler. Input geometry expressed in Three.js axes."""
import bpy
import json
import math
import sys
import hashlib
from pathlib import Path
from mathutils import Vector

out = Path(sys.argv[-1]).resolve()
parts = json.loads((out/'models.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 60
scene.frame_start, scene.frame_end = 1, 121
materials = {}
manifest = {}


def empty(name, parent=None):
    obj = bpy.data.objects.new(name, None)
    scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def material(hexcode):
    if hexcode not in materials:
        mat = bpy.data.materials.new("MT_"+hexcode[1:])
        rgb = [int(hexcode[i:i+2],16)/255 for i in (1,3,5)]
        mat.diffuse_color = [((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in rgb]+[1]
        mat.roughness = .65
        materials[hexcode] = mat
    return materials[hexcode]


for name, items in parts.items():
    parent = empty(name)
    socket = empty(name+"_socket",parent)
    vertices = []
    for i, part in enumerate(items):
        kind = part['k']
        x,y,z = part['p']
        w,h,d = part['s']
        if kind == 'box':
            bpy.ops.mesh.primitive_cube_add(size=1)
        elif kind == 'orb':
            bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,radius=.5)
        else:
            bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.5,depth=1)
        obj = bpy.context.object
        obj.name = f"{name}_{i:03}"
        obj.parent = parent
        obj.location = x,-z,y
        obj.rotation_euler = (math.pi/2 if kind=='disc' else 0,-part['r'],0)
        obj.scale = (w,h,d) if kind=='disc' else (w,d,h)
        obj.data.materials.append(material(part['c']))
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        if kind == 'box':
            bevel = obj.modifiers.new('rolled_edges','BEVEL')
            bevel.width = min(.022,min(w,h,d)*.14)
            bevel.segments = 2
            bpy.ops.object.modifier_apply(modifier=bevel.name)
        for v in obj.data.vertices:
            a,b,c = obj.matrix_world @ v.co
            vertices.append([a,c,-b])
    bounds = [[fn(row) for row in zip(*vertices)] for fn in (min,max)]
    socket.location = 0,-bounds[1][2],(bounds[0][1]+bounds[1][1])/2
    manifest[name] = dict(nodes=len(items),bounds=bounds,collision="AABB",socket=socket.name)
    if name in ('gear','pendulum','lever'):
        for f in range(121):
            a = math.pi*f/60
            parent.rotation_euler.y = -a if name=='gear' else .52*math.sin(a)
            parent.keyframe_insert(data_path="rotation_euler",frame=f+1)
        parent.animation_data.action.name = name+"_cycle"
scene.frame_set(1)
assert len(manifest)==18
bpy.ops.wm.save_as_mainfile(filepath=str(out/'delivery.blend'))
file = out/'delivery.glb'
bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_yup=True,
                           export_animations=True,export_force_sampling=True,export_extras=True)
(out/'assets.json').write_text(json.dumps(dict(assets=manifest,sha256=hashlib.sha256(file.read_bytes()).hexdigest(),unit="metre"),indent=2))
print(file,file.stat().st_size)
