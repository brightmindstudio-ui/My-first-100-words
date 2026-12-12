"""Prototype of SCENE 1 (barbershop, barber cutting hair, phone starts ringing).
Usage:  python scene01_prototype.py -- <out_dir> [still|anim] [start end]
Saves blender/scenes/resrvus_main.blend."""
import bpy, sys, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.dirname(HERE)
for p in ['scripts', 'characters', 'environments']: sys.path.insert(0, os.path.join(B, p))
from ps2lib import *
import character as ch, barbershop as bs

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = args[0] if args else os.path.join(B, 'renders', 'scene01')
MODE = args[1] if len(args) > 1 else 'still'

reset(); S = bpy.context.scene
bs.build(); bs.lights('day')
S.frame_start, S.frame_end = 1, 150

# --- customer seated, facing the mirror (+Y), wearing a cape ---
cx, cy = -0.2, 2.75
cu = ch.build('customer', ch.CUSTOMER); cu.location = (cx, cy - 0.02, -0.35); cu.rotation_euler = (0, 0, math.pi)
ch.pose(cu, {'thigh.L': (-88, 0, 0), 'thigh.R': (-88, 0, 0), 'shin.L': (85, 0, 0), 'shin.R': (85, 0, 0),
             'upperarm.L': (-12, 0, 4), 'upperarm.R': (-12, 0, -4), 'forearm.L': (-62, 0, 0), 'forearm.R': (-62, 0, 0),
             'head': (6, 0, 0)}, frame=1)
cape = cyl('CustomerCape', 0.42, 0.62, (cx, cy + 0.02, 0.84), mat('cape', tex='cape'), coll('CHR_customer'), verts=10, r2=0.17)
cape.scale = (1, 0.85, 1)
collar = cyl('CapeCollar', 0.24, 0.06, (cx, cy + 0.02, 1.14), mat('cape', tex='cape'), coll('CHR_customer'), verts=10, r2=0.07)
collar.scale = (1, 0.85, 1)
for o in bpy.data.objects:  # arms are under the cape
    if o.name.startswith('customer_') and any(k in o.name for k in ('sleeve', 'uarm', 'farm', 'hand', 'thumb', 'torso')): o.hide_render = True

# --- barber standing at the customer's left-front, facing the head ---
ba = ch.build('barber', ch.BARBER)
bx, by = -0.74, 2.42
ba.location = (bx, by, 0)
face_dir = math.atan2(-(cy - by), -(cx - bx))  # we need (sin t, -cos t) = dir
d = (cx - bx, cy - by); n = math.hypot(*d); t = math.atan2(d[0] / n, -d[1] / n)
ba.rotation_euler = (0, 0, t)

def cut_pose(f, snip=0.0, sway=0.0):
    ch.pose(ba, {
        'spine': (9 + sway, 0, 0), 'chest': (4, 0, 0), 'head': (16, 0, 0), 'neck': (0, 0, 0),
        'upperarm.R': (-58, 0, 10), 'forearm.R': (-62, 0, 0), 'hand.R': (-10 - snip, 0, 0),
        'upperarm.L': (-52, 0, -10), 'forearm.L': (-58, 0, 0), 'hand.L': (10, 0, 0),
        'thigh.L': (0, 0, 0), 'thigh.R': (0, 0, 0)}, frame=f)

# cutting loop (snips every 6 frames), slight body sway
for f in range(1, 92, 3):
    cut_pose(f, snip=(14 if (f // 3) % 2 else -6), sway=math.sin(f * 0.08) * 2)
# phone rings at f80: barber stops, turns head + torso toward the phone (behind him, to his right)
ch.pose(ba, {'spine': (4, 12, 0), 'chest': (0, 10, 0), 'head': (12, 34, 0),
             'upperarm.R': (-30, 0, 8), 'forearm.R': (-40, 0, 0), 'hand.R': (0, 0, 0),
             'upperarm.L': (-20, 0, -4), 'forearm.L': (-35, 0, 0), 'hand.L': (0, 0, 0)}, frame=104)
ch.pose(ba, {'spine': (4, 14, 0), 'chest': (0, 12, 0), 'head': (14, 38, 0)}, frame=150)
# small "Bro... again?" head shake
for f, y in [(118, 32), (124, 42), (130, 34)]:
    ch.pose(ba, {'head': (14, y, 0)}, frame=f)
# customer glances
ch.pose(cu, {'head': (6, 0, 0)}, frame=88); ch.pose(cu, {'head': (4, -18, 0)}, frame=108)

# --- phone: screen lights up + vibrates ---
phone = bpy.data.objects['Phone']; scr = bpy.data.objects['PhoneScreen']
pm = mat('phone_screen', tex='phone_call', emit=(1, 1, 1), emit_strength=0.0); setmat(scr, pm)
bsdf = pm.node_tree.nodes['Principled BSDF']; es = bsdf.inputs['Emission Strength']
for f, v in [(1, 0), (79, 0), (80, 4.0), (150, 4.0)]:
    es.default_value = v; es.keyframe_insert('default_value', frame=f)
base = phone.location.copy()
for f in range(1, 151):
    on = f >= 80 and ((f - 80) // 12) % 2 == 0
    phone.location = base + (Vector(((0.004 if f % 2 else -0.004), 0, 0)) if on else Vector((0, 0, 0)))
    phone.keyframe_insert('location', frame=f)
for fc in fcurves(phone):
    for k in fc.keyframe_points: k.interpolation = 'CONSTANT'

# --- camera: establishing 3/4 shot, then slow push toward the phone ---
cam = bpy.data.objects.new('Camera', bpy.data.cameras.new('Camera')); S.collection.objects.link(cam); S.camera = cam
cam.data.lens = 24; cam.data.clip_start = 0.05
tgt = bpy.data.objects.new('CamTarget', None); S.collection.objects.link(tgt)
con = cam.constraints.new('TRACK_TO'); con.target = tgt; con.track_axis = 'TRACK_NEGATIVE_Z'; con.up_axis = 'UP_Y'
SHOTS = [  # (frame, cam loc, target) ; a jump in position between consecutive keys = hard cut
    (1, (1.9, 0.4, 2.05), (-0.35, 2.75, 1.0)), (44, (1.65, 0.85, 1.9), (-0.35, 2.75, 1.05)),
    (45, (0.85, 3.45, 1.38), (-0.5, 2.55, 1.32)), (96, (0.75, 3.4, 1.36), (-0.5, 2.6, 1.3)),
    (97, (0.3, 2.95, 1.38), (-0.45, 3.62, 1.0)), (150, (-0.33, 3.4, 1.13), (-0.45, 3.62, 1.0))]
for i, (f, loc, tl) in enumerate(SHOTS):
    cam.location = loc; cam.keyframe_insert('location', frame=f); tgt.location = tl; tgt.keyframe_insert('location', frame=f)
for ob in (cam, tgt):  # constant across cuts, smooth within a shot
    for fc in fcurves(ob):
        for i, k in enumerate(fc.keyframe_points):
            k.interpolation = 'BEZIER' if i % 2 == 0 else 'CONSTANT'

render_settings(S, 360, 640, samples=8)
# --- PS2-style mirror: a pre-rendered, flipped and softened view of the room ---
def bake_mirror():
    rc = bpy.data.objects.new('MirrorCam', bpy.data.cameras.new('MirrorCam')); S.collection.objects.link(rc)
    rc.location = (-0.2, 3.3, 1.7); rc.rotation_euler = (math.radians(90), 0, math.radians(180)); rc.data.lens = 18
    for n in ['Mirror0', 'Mirror1', 'MirrorFrame0', 'MirrorFrame1']: bpy.data.objects[n].hide_render = True
    old = S.camera; S.camera = rc; S.frame_set(1)
    S.render.resolution_x, S.render.resolution_y = 192, 168
    p = os.path.join(ROOT, 'assets', 'textures', 'mirror_reflection.png'); S.render.filepath = p
    bpy.ops.render.render(write_still=True)
    S.camera = old; S.render.resolution_x, S.render.resolution_y = 360, 640
    for n in ['Mirror0', 'Mirror1', 'MirrorFrame0', 'MirrorFrame1']: bpy.data.objects[n].hide_render = False
    im = bpy.data.images.load(p, check_existing=False)
    for n in ['Mirror0', 'Mirror1']:
        m = bpy.data.materials.new('mirror_fake_' + n); m.use_nodes = True; nt = m.node_tree; bs_ = nt.nodes['Principled BSDF']
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Closest'
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (-1, 1, 1); mp.inputs['Location'].default_value = (1, 0, 0)
        nt.links.new(tc.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector'])
        nt.links.new(t.outputs['Color'], bs_.inputs['Emission Color']); bs_.inputs['Emission Strength'].default_value = 0.9
        bs_.inputs['Base Color'].default_value = (0.02, 0.025, 0.03, 1); bs_.inputs['Roughness'].default_value = 0.5
        if 'Specular IOR Level' in bs_.inputs: bs_.inputs['Specular IOR Level'].default_value = 0.0
        setmat(bpy.data.objects[n], m)
bake_mirror()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(B, 'scenes', 'resrvus_main.blend'))
os.makedirs(OUT, exist_ok=True)
if MODE == 'still':
    for f in [int(x) for x in (args[2:] or [20, 85, 110, 150])]:
        S.frame_set(f); S.render.filepath = os.path.join(OUT, f'still_{f:04d}.png'); bpy.ops.render.render(write_still=True)
else:
    a, b = (int(args[2]), int(args[3])) if len(args) > 3 else (1, 150)
    S.frame_start, S.frame_end = a, b
    S.render.filepath = os.path.join(OUT, 'f_'); bpy.ops.render.render(animation=True)
