"""Original low-poly PS2-style human built from simple primitives, rigidly
skinned to a real armature (each body part follows one bone, the way many
early-2000s game characters were built). One master builder; looks differ only
by palette/face, so the barber stays identical in every scene."""
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'scripts'))
from ps2lib import *

BONES = {  # name: (head, tail, parent)   rest pose = standing, facing -Y, feet at z=0
    'hips':   ((0, 0, 0.93), (0, 0, 1.05), None),
    'spine':  ((0, 0, 1.05), (0, 0, 1.25), 'hips'),
    'chest':  ((0, 0, 1.25), (0, 0, 1.46), 'spine'),
    'neck':   ((0, 0, 1.46), (0, 0, 1.54), 'chest'),
    'head':   ((0, 0, 1.54), (0, 0, 1.78), 'neck'),
}
for s, x in (('L', 1), ('R', -1)):
    BONES.update({
        f'shoulder.{s}': ((0.05 * x, 0, 1.42), (0.17 * x, 0, 1.42), 'chest'),
        f'upperarm.{s}': ((0.19 * x, 0, 1.42), (0.21 * x, 0, 1.15), f'shoulder.{s}'),
        f'forearm.{s}':  ((0.21 * x, 0, 1.15), (0.22 * x, -0.01, 0.9), f'upperarm.{s}'),
        f'hand.{s}':     ((0.22 * x, -0.01, 0.9), (0.22 * x, -0.01, 0.8), f'forearm.{s}'),
        f'thigh.{s}':    ((0.09 * x, 0, 0.93), (0.095 * x, 0, 0.52), 'hips'),
        f'shin.{s}':     ((0.095 * x, 0, 0.52), (0.1 * x, 0.01, 0.1), f'thigh.{s}'),
        f'foot.{s}':     ((0.1 * x, 0.01, 0.1), (0.1 * x, -0.13, 0.03), f'shin.{s}'),
    })

def head_material(name, skin, face_tex, hair):
    """Skin + projected face texture (front only) + painted hair fade."""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links.new
    b = N['Principled BSDF']; b.inputs['Roughness'].default_value = 0.7
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = 0.2
    tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], sep.inputs[0])
    comb = N.new('ShaderNodeCombineXYZ'); L(sep.outputs['X'], comb.inputs['X']); L(sep.outputs['Z'], comb.inputs['Y'])
    t = N.new('ShaderNodeTexImage'); t.image = img(face_tex); t.interpolation = 'Closest'; t.extension = 'CLIP'
    L(comb.outputs[0], t.inputs['Vector'])
    nsep = N.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Normal'], nsep.inputs[0])
    front = N.new('ShaderNodeMath'); front.operation = 'LESS_THAN'; front.inputs[1].default_value = -0.25
    L(nsep.outputs['Y'], front.inputs[0])
    fa = N.new('ShaderNodeMath'); fa.operation = 'MULTIPLY'; L(t.outputs['Alpha'], fa.inputs[0]); L(front.outputs[0], fa.inputs[1])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    mix.inputs['A'].default_value = (*skin, 1); L(fa.outputs[0], mix.inputs['Factor']); L(t.outputs['Color'], mix.inputs['B'])
    # hair fade: top of head + back/sides above ear line
    top = N.new('ShaderNodeMath'); top.operation = 'GREATER_THAN'; top.inputs[1].default_value = 0.74; L(sep.outputs['Z'], top.inputs[0])
    back = N.new('ShaderNodeMath'); back.operation = 'GREATER_THAN'; back.inputs[1].default_value = -0.1; L(nsep.outputs['Y'], back.inputs[0])
    mid = N.new('ShaderNodeMath'); mid.operation = 'GREATER_THAN'; mid.inputs[1].default_value = 0.52; L(sep.outputs['Z'], mid.inputs[0])
    bm_ = N.new('ShaderNodeMath'); bm_.operation = 'MULTIPLY'; L(back.outputs[0], bm_.inputs[0]); L(mid.outputs[0], bm_.inputs[1])
    hm = N.new('ShaderNodeMath'); hm.operation = 'MAXIMUM'; L(top.outputs[0], hm.inputs[0]); L(bm_.outputs[0], hm.inputs[1])
    hf = N.new('ShaderNodeMath'); hf.operation = 'MULTIPLY'; hf.inputs[1].default_value = 0.85; L(hm.outputs[0], hf.inputs[0])
    mix2 = N.new('ShaderNodeMix'); mix2.data_type = 'RGBA'; L(hf.outputs[0], mix2.inputs['Factor'])
    L(mix.outputs['Result'], mix2.inputs['A']); mix2.inputs['B'].default_value = (*hair, 1)
    L(mix2.outputs['Result'], b.inputs['Base Color'])
    return m

def _cut_below(obj, z):
    bm = bmesh.new(); bm.from_mesh(obj.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < z], context='VERTS')
    bm.to_mesh(obj.data); bm.free()

def build(prefix, look, collection_name=None):
    c = coll(collection_name or f'CHR_{prefix}')
    skin = mat(f'{prefix}_skin', color=look['skin'], rough=0.7)
    top = mat(f'{prefix}_top', tex=look['top'])
    legs = mat(f'{prefix}_legs', tex=look['legs'])
    shoe = mat(f'{prefix}_shoe', color=look['shoe'], rough=0.6)
    hairm = mat(f'{prefix}_hair', color=look['hair'], rough=1.0, spec=0.0)
    headm = head_material(f'{prefix}_head', look['skin'], look['face'], look['hair'])
    # armature
    ad = bpy.data.armatures.new(f'{prefix}_rig'); arm = bpy.data.objects.new(f'{prefix}_RIG', ad); c.objects.link(arm)
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
    for n, (h, t, p) in BONES.items():
        eb = ad.edit_bones.new(n); eb.head = h; eb.tail = t; eb.roll = 0
        if p: eb.parent = ad.edit_bones[p]; eb.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    parts = []
    def part(o, bone): parts.append((o, bone)); link(o, c); return o
    # torso / pelvis
    part(box(f'{prefix}_pelvis', (0.32, 0.2, 0.17), (0, 0, 0.98), legs), 'hips')
    t = part(cyl(f'{prefix}_torso', 0.165, 0.44, (0, 0, 1.26), top, verts=8, r2=0.2), 'chest'); t.scale = (1, 0.62, 1)
    if look.get('apron'):
        ap = mat(f'{prefix}_apron', tex='apron')
        part(box(f'{prefix}_apron', (0.3, 0.014, 0.58), (0, -0.128, 1.0), ap), 'spine')
        part(box(f'{prefix}_pocket', (0.16, 0.012, 0.08), (0, -0.138, 0.9), mat(f'{prefix}_pocketm', color=(0.1, 0.1, 0.12))), 'spine')
    part(cyl(f'{prefix}_neck', 0.052, 0.12, (0, 0, 1.5), skin, verts=6), 'neck')
    h = part(sphere(f'{prefix}_head', 0.118, (0, 0, 1.655), headm, seg=10, rings=8, scale=(0.9, 1.0, 1.12)), 'head')
    smooth(h)
    hc = sphere(f'{prefix}_haircap', 0.125, (0, 0.008, 1.668), hairm, seg=10, rings=8, scale=(0.93, 1.03, 1.1))
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    _cut_below(hc, 0.045); part(hc, 'head')
    if look.get('quiff', True):  # short textured top, slightly forward
        q = sphere(f'{prefix}_quiff', 0.1, (0, -0.03, 1.765), hairm, seg=8, rings=5, scale=(0.95, 0.9, 0.42))
        part(q, 'head')
    part(box(f'{prefix}_nose', (0.03, 0.04, 0.05), (0, -0.112, 1.64), skin, rot=(0.25, 0, 0)), 'head')
    for s in (-1, 1):
        part(box(f'{prefix}_ear{s}', (0.025, 0.04, 0.06), (0.108 * s, 0.0, 1.65), skin), 'head')
    for s, x in (('L', 1), ('R', -1)):
        part(cyl(f'{prefix}_sleeve.{s}', 0.062, 0.16, (0.195 * x, 0, 1.36), top, verts=7), f'upperarm.{s}')
        part(cyl(f'{prefix}_uarm.{s}', 0.046, 0.14, (0.205 * x, 0, 1.22), skin, verts=6), f'upperarm.{s}')
        part(cyl(f'{prefix}_farm.{s}', 0.043, 0.26, (0.215 * x, -0.005, 1.025), skin, verts=6, r2=0.035), f'forearm.{s}')
        part(box(f'{prefix}_hand.{s}', (0.05, 0.085, 0.1), (0.222 * x, -0.012, 0.85), skin), f'hand.{s}')
        part(box(f'{prefix}_thumb.{s}', (0.025, 0.03, 0.05), (0.222 * x, -0.06, 0.88), skin), f'hand.{s}')
        part(cyl(f'{prefix}_thigh.{s}', 0.08, 0.43, (0.092 * x, 0, 0.72), legs, verts=7, r2=0.065), f'thigh.{s}')
        part(cyl(f'{prefix}_shin.{s}', 0.063, 0.43, (0.097 * x, 0.005, 0.31), legs, verts=7, r2=0.052), f'shin.{s}')
        part(box(f'{prefix}_shoe.{s}', (0.1, 0.26, 0.09), (0.1 * x, -0.05, 0.045), shoe), f'foot.{s}')
        part(box(f'{prefix}_sole.{s}', (0.105, 0.27, 0.02), (0.1 * x, -0.05, 0.01), mat('sole', color=(0.9, 0.9, 0.9))), f'foot.{s}')
    bpy.context.view_layer.update()
    for o, bone in parts:
        flat(o) if 'head' != o.name.split('_')[-1] else None
        mw = o.matrix_world.copy()
        o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = bone
        bpy.context.view_layer.update()
        o.matrix_world = mw
    for pb in arm.pose.bones: pb.rotation_mode = 'XYZ'
    arm['parts'] = [o.name for o, _ in parts]
    return arm

def pose(arm, rots, frame=None):
    """rots: {bone: (x,y,z) degrees}. Keyframes if frame given."""
    for b, r in rots.items():
        pb = arm.pose.bones[b]; pb.rotation_euler = [math.radians(v) for v in r]
        if frame is not None: pb.keyframe_insert('rotation_euler', frame=frame)

BARBER = dict(skin=(0.27, 0.12, 0.06), top='shirt_black', legs='jeans', shoe=(0.08, 0.08, 0.09),
              hair=(0.03, 0.022, 0.016), face='face_barber', apron=True)
CUSTOMER = dict(skin=(0.45, 0.22, 0.12), top='tshirt_olive', legs='jeans', shoe=(0.85, 0.85, 0.85),
                hair=(0.08, 0.055, 0.035), face='face_customer', apron=False)
