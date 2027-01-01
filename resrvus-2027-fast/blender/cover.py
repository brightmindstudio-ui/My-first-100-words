# Cover still: 2027 in 3D logo tiles, with the eye of the opening as the 0. Reuses the meshes, lights and settings of eyes.py
# python blender/cover.py OUT_DIR [--tall] [--scale 50] [--samples 128]
import os, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'eyes.py')).read()
exec(src[:src.index('SP = 2.5')]); exec(src[src.index('def area('):src.index('os.makedirs(out')])
white, green = mat('tile', lin('#ffffff'), .28, .5), mat('tileG', lin('#62d391'), .28, .5)
T, P, D = .47, .495, .5
def tile(x, z, corner, m):
    pts = []
    for k, (sx, sz) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):  # top left, top right, bottom right, bottom left
        r = T * (.77 if k == corner else .2); cx, cz = sx * (T / 2 - r), sz * (T / 2 - r); a0 = {0: math.pi, 1: math.pi / 2, 2: 0, 3: -math.pi / 2}[k]
        pts += [(cx + r * math.cos(a0 - math.pi / 2 * i / 10), cz + r * math.sin(a0 - math.pi / 2 * i / 10)) for i in range(11)]
    n = len(pts); v = [(px, -D / 2, pz) for px, pz in pts] + [(px, D / 2, pz) for px, pz in pts]
    me = mesh('tile', v, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, False)
    o = ob('tile', me); o.location = (x, 0, z); b = o.modifiers.new('b', 'BEVEL'); b.width = .035; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50); b2 = bmesh.new(); b2.from_mesh(me); bmesh.ops.recalc_face_normals(b2, faces=b2.faces); b2.to_mesh(me); b2.free()
G = {'2': (['111', '001', '111', '100', '111'], {(0, 2): 1, (2, 0): 0, (2, 2): 2}), '7': (['111', '001', '001', '001', '001'], {(0, 2): 1})}
def digit(ch, cx, cz):
    rows, rounds = G[ch]
    for r, row in enumerate(rows):
        for c, on in enumerate(row):
            if on == '1': tile(cx + (c - 1) * P, cz + (2 - r) * P, rounds.get((r, c)), green if ch == '7' and (r, c) == (0, 2) else white)
UP = .36; ROW = 1.4
digit('2', -1.27, UP + ROW); digit('2', -1.27, UP - ROW); digit('7', .99, UP - ROW)
root = ob('eye', None); root.location = (.99, 0, UP + ROW); root.scale = (1.04,) * 3; ball = ob('ball', None, root)
for me in (ME_S, ME_I, ME_P, ME_C): ob('p', me, ball)
up = ob('up', ME_L[1], root); lo = ob('lo', ME_L[1], root); up.rotation_euler = (-math.radians(44), 0, 0); lo.rotation_euler = (math.radians(43), 0, 0); lo.scale = (1, 1, -1)
ME_I.shape_keys.key_blocks['narrow'].value = .45
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); S.camera = cam; cam.data.lens = 70; cam.location = (-2.6, -13.6, 1.6); cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
to = cam.location - root.location; ball.rotation_euler = (-math.atan2(to.z, math.hypot(to.x, to.y)), 0, math.atan2(to.x, -to.y))
wall.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = lin('#0a55c8')
for l in bpy.data.lights: l.energy *= .74
area((-3, -12, -5), 7, 620, (1, .98, .96), aim=(0, 0, -1.2)); col.objects[-1].visible_glossy = False
TALL = '--tall' in A; S.render.resolution_x, S.render.resolution_y = 1080, 1920 if TALL else 1080; cam.data.sensor_fit = 'HORIZONTAL'
if TALL: cam.location *= .8
S.render.use_motion_blur = False; S.cycles.samples = int(opt('--samples', 128)); S.cycles.max_bounces = 5; S.cycles.diffuse_bounces = 3; S.render.image_settings.file_format = 'PNG'
os.makedirs(out, exist_ok=True); S.render.filepath = os.path.join(os.path.abspath(out), 'cover-3d-tall.png' if TALL else 'cover-3d.png'); bpy.ops.render.render(write_still=True)
