"""Build an editable 60 Hz postal press in metres, with a two-bone stamp rig."""
import math
from math import pi, sin, cos
import bpy
from mathutils import Vector

scene = bpy.context.scene


def material(name: str, rgb: str, metal: float = .15) -> bpy.types.Material:
    """Build a linear PBR swatch from an sRGB paint sample."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = tuple((v / 255)**2.2 for v in bytes.fromhex(rgb)) + (1,)
    m.metallic, m.roughness = metal, .34
    shader = m.node_tree.nodes.get("Principled BSDF")
    for key, val in [('Base Color', m.diffuse_color), ('Metallic', metal), ('Roughness', .34)]:
        shader.inputs[key].default_value = val
    return m


def part(name: str, pos: tuple, size: tuple, mat: bpy.types.Material,
         parent=None, round_face=False, bevel=.014) -> bpy.types.Object:
    """Create a UV primitive with applied dimensions and editable bevel."""
    if round_face:
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, rotation=(pi/2,0,0), calc_uvs=True)
    else:
        bpy.ops.mesh.primitive_cube_add(calc_uvs=True)
    obj = bpy.context.object
    obj.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    obj.parent = parent
    obj.location = pos
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new('Soft rim','BEVEL')
        mod.width, mod.segments = bevel, 2
    return obj


def rig(head: bpy.types.Object) -> bpy.types.Object:
    """Bind the sliding carriage to the vertical ram bone."""
    bpy.ops.object.armature_add(enter_editmode=True)
    arm = bpy.context.object
    arm.name = 'PressRig'
    base = arm.data.edit_bones[0]
    base.name = 'Base'
    ram = arm.data.edit_bones.new('Ram')
    ram.head, ram.tail, ram.parent = (0,0,1), (0,0,1.5), base
    bpy.ops.object.mode_set(mode='OBJECT')
    matrix = head.matrix_world.copy()
    head.parent, head.parent_type, head.parent_bone = arm, 'BONE', 'Ram'
    head.matrix_world = matrix
    return arm


def build() -> None:
    """Bake analytical gear, belt and armature transforms at each native frame."""
    scene.render.fps = 60
    scene.frame_start, scene.frame_end = 1, 241
    navy = material('Midnight','15263d')
    teal = material('Enamel','138881',.4)
    gold = material('Brass','ffb13d',.58)
    steel = material('Steel','7796a9',.65)
    paper = material('Paper','fff1c2',0)
    red = material('Vermilion','e53b28')
    part('Housing',(0,1,0),(5,.15,9),navy)
    for x in (-1.84,1.84):
        part('Upright',(x,.5,0),(.21,.22,8.6),teal)
        for z in range(-3,5):
            part('Rivet',(x,.34,z),(.1,.08,.1),gold,round_face=True)
    for z in (3.2,-1.05,-2.2):
        part('Rail',(0,.46,z),(4.4,.16,.09),steel)
    gears = []
    for j,x in enumerate((-.67,.67)):
        wheel = part('Drive' if j==0 else 'Follower',(x,0,2.17),(1.23,.21,1.23),gold,round_face=True)
        assert abs(wheel.dimensions.x-wheel.dimensions.z)<1e-5
        gears.append(wheel)
        for i in range(16):
            a = i*pi/8
            tooth = part('Tooth',(.656*sin(a),0,.656*cos(a)),(.109,.185,.139),gold,wheel)
            tooth.rotation_euler.y = a
        part('Recess',(0,-.116,0),(.998,.03,.998),navy,wheel,True)
        for i in range(4):
            part('Spoke',(0,-.145,0),(.081,.045,1.06),gold,wheel).rotation_euler.y = i*pi/4
        part('Hub',(0,-.19,0),(.32,.12,.32),steel,wheel,True)
        part('Bolt',(0,-.26,0),(.15,.08,.15),red,wheel,True)
    part('Belt',(0,0,-.18),(4.38,.8,.44),teal)
    rollers = []
    for i in range(11):
        roll = part('Roller',((i-5)*.387,-.41,-.18),(.34,.12,.34),navy,round_face=True)
        part('Pin',(.06,-.08,0),(.104,.05,.104),gold,roll,True)
        rollers.append(roll)
    letter = part('Envelope',(0,-.2,.37),(1.04,.069,.63),paper)
    for s in (-1,1):
        part('Fold',(s*.25,-.04,.153),(.577,.016,.025),gold,letter,bevel=.004).rotation_euler.y=-s*.52
    seal = part('Seal',(0,-.068,0),(.178,.06,.178),red,letter,True)
    # The envelope arrives already sealed. A brass impression expands at contact.
    impression = part('Impression',(0,-.041,0),(.093,.025,.093),gold,seal,True,bevel=.005)
    part('Guide',(0,.09,1.15),(.64,.32,.49),teal)
    head = part('Stamp',(0,-.24,1.11),(.86,.36,.158),red)
    part('Piston',(0,0,.27),(.2,.16,.42),steel,head)
    part('Die',(0,0,-.093),(.7,.26,.042),gold,head)
    bpy.context.view_layer.update()
    arm = rig(head)
    for f in range(1,242):
        t = (f-1)/60
        theta = pi*t
        for j,obj in enumerate(gears):
            obj.rotation_euler.y = pi/16-theta if j else theta
            obj.keyframe_insert('rotation_euler',index=1,frame=f)
        for obj in rollers:
            obj.rotation_euler.y = 4.4*t
            obj.keyframe_insert('rotation_euler',index=1,frame=f)
        letter.location.x = .70*(t-2)
        letter.keyframe_insert('location',frame=f)
        compression = max(0,1-abs(t-2)*6)
        seal.scale = (1+.14*compression,1-.23*compression,1+.14*compression)
        impression.scale = (max(.001,min(1,(t-1.97)*12)),)*3
        impression.keyframe_insert('scale',frame=f)
        seal.keyframe_insert('scale',frame=f)
        ram = arm.pose.bones['Ram']
        ram.location.y = -.31*max(0,cos(min(pi/2,abs(t-2)*4)))**2
        ram.keyframe_insert('location',frame=f)
    bpy.ops.object.camera_add(location=(0,-10,.55),rotation=(pi/2,0,0))
    scene.camera = bpy.context.object
    scene.camera.data.type = 'ORTHO'
    scene.camera.data.ortho_scale = 8
    scene.world = bpy.data.worlds.new('Studio')
    scene.world.color = (.24,.28,.38)
    for loc,power,color in [((-3,-4,5),700,(1,.8,.55)),((3,-4,1),430,(.55,.76,1))]:
        bpy.ops.object.light_add(type='AREA',location=loc)
        lamp = bpy.context.object
        lamp.rotation_euler = (-Vector(loc)).to_track_quat('-Z','Y').to_euler()
        lamp.data.energy, lamp.data.size, lamp.data.color = power,4,color
    scene.frame_set(1)
    bpy.context.view_layer.update()
